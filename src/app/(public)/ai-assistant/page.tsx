import { HarvestAssistant } from "@/components/ai/harvest-assistant";

export const metadata = {
  title: "AI Harvest Assistant",
  description:
    "Ask Haat Mitra, KrishiHaat's Gemini-powered Harvest Assistant, which open harvest batches fit your budget, district and table. Grounded in live stock, prices and harvest dates.",
};

export default function AiAssistantPage() {
  return <HarvestAssistant />;
}
