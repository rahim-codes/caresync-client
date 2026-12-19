import type { Metadata } from "next"
import AssistantChat from "./AssistantChat"

export const metadata: Metadata = {
  title: "AI Health Assistant",
  description: "Describe your symptoms and get a suggested department and specialists on CareSync.",
}

export default function AiAssistantPage() {
  return <AssistantChat />
}
