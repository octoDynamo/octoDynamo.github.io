import type { ReactNode } from "react";
import type { Lang } from "@/lib/i18n";
import { Chain, Chat, Expenses, FactCheck, FileCheck, RiskMatrix, Scheduler } from "./demos";

/** Small working pieces of the projects, by project. */
export const demos: Record<string, (p: { lang: Lang }) => ReactNode> = {
  "grc-ai-analyzer": RiskMatrix,
  mailwriter: FactCheck,
  flouss: Expenses,
  "scheduling-simulator": Scheduler,
  "antivirus-firewall": FileCheck,
  "blockchain-in-c": Chain,
  "chat-server": Chat,
};
