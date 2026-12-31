// Invoked by the server readiness test with temporary demo passwords.
import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";

const baseURL = "http://localhost:3000";
const site = spawn(process.execPath, ["node_modules/next/dist/bin/next","start","-p","3176","-H","127.0.0.1"],
  {windowsHide:true,stdio:"ignore"});
let browser;
try {
  for(let i=0;i<60;i++){
    await sleep(500);
    assert.equal(site.exitCode,null);
    if(await fetch("http://127.0.0.1:3176/login").then(r=>r.ok).catch(()=>false)) break;
  }
  browser = await chromium.launch({channel:process.env.TEST_BROWSER || "msedge",headless:true,
    args:["--host-resolver-rules=MAP localhost:3000 127.0.0.1:3176, MAP localhost:5000 127.0.0.1:5000"]});
  const capture = async (page, name) => {
    if (!process.env.KH_SCREENSHOTS) return;
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1000);
    await page.screenshot({ path: process.env.KH_SCREENSHOTS + "/" + name + ".png" });
  };
  for (const width of [1440,390]) {
    const desktop = width > 1000;
    const page = await browser.newPage({
      baseURL, viewport: {width, height: desktop ? 940 : 844},
      reducedMotion: desktop ? "no-preference" : "reduce",
      hasTouch: !desktop,
    });
    const errors = [];
    page.on("pageerror", error => errors.push(error.name));
    const check = async name => {
      await page.waitForTimeout(650);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),name);
      await capture(page,name+"-"+width);
    };
    await page.goto("/");
    await page.getByTestId("latest-batches-grid").waitFor();
    await page.locator(".basket").evaluate(img => img.decode());
    await check("home");
    assert.equal(await page.locator("nextjs-portal").count(),0,"Expected production server");
    assert.equal(await page.getByTestId("batch-card").count(),6);
    assert.equal(await page.getByTestId("crop-category-tile").count(),6);
    if (desktop) {
      await page.mouse.move(1200,320);
      await page.waitForTimeout(550);
      assert(await page.locator("#top").evaluate(el => !!el.style.getPropertyValue("--px")));
    } else {
      assert.equal(await page.locator(".leaf img").evaluate(el => getComputedStyle(el).animationName),"none");
    }
    if (desktop) {
      await page.locator("#crops-in-season").scrollIntoViewIfNeeded();
      await check("categories");
    }
    await page.goto("/batches");
    const card = page.getByTestId("batch-card").first();
    await card.waitFor();
    await check("market");
    assert.equal(await page.evaluate(()=>window.scrollY),0);
    if (desktop) {
      await card.hover({position:{x:60,y:100}});
      await page.waitForTimeout(400);
      assert(await card.evaluate(el => !!el.style.getPropertyValue("--px")));
    }
    const link = await page.getByTestId("batch-card").nth(1).locator("a").first().getAttribute("href");
    await page.goto(link);
    await page.locator(".detail-photo img").evaluate(img => img.decode());
    await check("batch");
    await page.goto("/register");
    await page.locator("#email").waitFor();
    await check("register");
    assert.deepEqual(errors,[]);
    console.log("Public layout and motion checks passed at",width);
    await page.context().close();
  }
  for(const [alias,role,key,paths] of [
    ["buyer","user","BUYER",["orders","payments"]],
    ["north","operator","OPERATOR",["my-batches","add-batch"]],
    ["admin","admin","ADMIN",["users","crops","batches","transactions"]],
    ["south","operator","OPERATOR_2",[]],
  ]) {
    const page = await browser.newPage({baseURL,viewport:{width:1440,height:940}});
    page.setDefaultTimeout(30000);
    const errors=[];
    page.on("pageerror",e=>errors.push(e.name));
    page.on("response",r=>{if(r.status()>=500) errors.push(String(r.status())+" "+new URL(r.url()).pathname)});
    const goto = path => page.goto(path,{waitUntil:"domcontentloaded"});
    const checkWidth = async () => {
      await page.waitForTimeout(350);
      assert(await page.evaluate(()=> document.documentElement.scrollWidth<=innerWidth),
        "Horizontal overflow "+new URL(page.url()).pathname);
    };
    await goto("/login");
    await page.locator("#email").fill(alias+"@demo.krishihaat.test");
    await page.locator("#password").fill(process.env["DEMO_"+key+"_PASSWORD"]);
    await page.locator('button[type="submit"]').click();
    const root = "/dashboard/"+role;
    await page.waitForURL("**"+root);
    const stats = page.getByTestId((role==="user"?"buyer":role)+"-stats");
    await stats.waitFor();
    await checkWidth();
    if (process.env.KH_SCREENSHOTS) await page.locator("[data-sonner-toast]").first().waitFor({state:"hidden"});
    await capture(page,alias+"-dashboard");
    await page.getByRole("button",{name:"Switch to dark mode"}).click();
    await page.waitForSelector("html.dark",{state:"attached"});
    await page.reload();
    await stats.waitFor();
    assert.equal(new URL(page.url()).pathname,root);
    assert.equal(await page.locator("html.dark").count(),1);
    if (role==="admin") await capture(page,"admin-dark");
    await page.setViewportSize({width:768,height:1024});
    await checkWidth();
    await page.setViewportSize({width:390,height:844});
    await checkWidth();
    for (const path of [...paths,"profile"]) {
      const route = path==="profile"?"/dashboard/profile":root+"/"+path;
      console.log(alias,route);
      await goto(route);
      await page.locator("main h1").first().waitFor();
      await checkWidth();
      if(path==="orders"){
        const download = page.waitForEvent("download");
        await page.locator('button[aria-label^="Download PDF"]:visible').first().click();
        const file = await download;
        assert.match(file.suggestedFilename(),/\.pdf$/);
        assert.equal(await file.failure(),null);
      }
      if(path==="transactions" || path==="payments") await page.getByText(/DEMO-KH-/).filter({visible:true}).first().waitFor();
    }
    await goto(role==="admin"?"/dashboard/user":"/dashboard/admin");
    await page.waitForURL("**"+root);
    await stats.waitFor();
    if (role==="user"){
      const url="/batches?sort=price-asc&page=2";
      await goto(url);
      await page.getByTestId("results-summary").waitFor();
      await page.reload();
      await page.getByTestId("results-summary").waitFor();
      assert.equal(new URL(page.url()).searchParams.get("page"),"2");
      assert.equal(new URL(page.url()).searchParams.get("sort"),"price-asc");
      await checkWidth();
      await page.getByRole("button",{name:"Switch to light mode"}).click();
      await page.waitForSelector("html.light",{state:"attached"});
    }
    assert.deepEqual(errors,[]);
    console.log(alias+" login, responsive dashboard, routes, role guard and dark reload passed");
    await page.context().close();
  }
} finally {
  await browser?.close();
  site.kill();
}
