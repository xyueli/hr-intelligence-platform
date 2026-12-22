# HR Intelligence Platform — Workspace Rules

Source of truth: `HR_Agent_Antigravity_Development_Brief_V1.0.md` and `docs/`.

## Non-Negotiable Rules

1. **Work in Milestones:** Complete and verify one milestone before starting the next.
2. **Design Tokens Only:** Use HIDS V1.0 CSS custom properties in `src/app/globals.css` rather than scattering raw hex colors across components.
3. **Service Abstraction:** UI pages and components must never import raw mock arrays directly from `src/mocks/`. Always go through typed methods in `src/services/`.
4. **AI vs Traditional Software (Type A/B/C):**
   - Deterministic KPIs, funnels, forms, tables, and state transitions belong in ordinary TypeScript code (Type A).
   - AI-assisted features (Type B) and multi-step agentic workflows (Type C) must live behind modular service interfaces and remain clearly labelled as demo/simulated when using mock responses.
5. **No Real PII or Secrets:** Use synthetic demo data only (`example.com`, fictional names). Never commit API keys, secrets, or real personal data.
6. **Executive Aggregate-First Policy:** Executive views must aggregate workforce data and must not expose individual salary, bank, medical, detailed performance, or candidate PII.
7. **Documentation Sync:** Record material technical or scope decisions in `docs/DECISIONS.md`.
