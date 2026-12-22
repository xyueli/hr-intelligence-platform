# 07 — AI Capability Specification

## Type A / B / C Classification (Mandatory)

| Type                              | Definition                                                         | Platform Examples                                                                                                |
| --------------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| **Type A — Traditional Software** | Deterministic code, calculations, state machines, forms, tables    | KPIs, recruitment funnel counts, job/candidate CRUD, calendar conflict checks, approval workflows, task lists    |
| **Type B — AI-Assisted**          | Focused model task with defined input/output & human editability   | JD drafting, resume extraction, requirement-evidence mapping, interview question suggestions, optional summaries |
| **Type C — Agentic Workflow**     | Multi-step orchestration with tools, state, and exception handling | Cross-department onboarding orchestration, multi-calendar coordination                                           |

## Guardrails & Boundaries

- **Deterministic Integrity:** Metrics and funnel calculations are computed in deterministic TypeScript utilities, never invented by an LLM.
- **Modular & Removable:** AI capabilities sit behind service interfaces (`src/services/assistantService.ts`, etc.) so core workflows continue working if AI is disabled.
- **No Autonomous Consequential Actions:** No autonomous candidate rejection, ranking-based hiring decisions, promotions, salary changes, performance ratings, or terminations.
- **Evidence & Uncertainty:** Resume matching must cite source snippets and must not infer skill absence from missing resume text.
- **Demo Transparency:** When no real LLM API is configured, deterministic mock responses are used and clearly labelled as demo/simulated. No client-side API keys are ever permitted.
