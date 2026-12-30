# HR Intelligence — Unified AI HR Platform

> **Current Status:** Stage 2 (`Application Shell & Role-based Navigation`) — shared Header, collapsible Sidebar, Demo Role Switcher, Notification Center, Breadcrumb, Global AI Assistant Drawer, and 30 preview routes across `/employee/*`, `/hr/*`, and `/executive/*` (plus `/design-system`).

## Product Overview

**HR Intelligence** is a desktop-first, responsive enterprise HR platform demo built with a frontend-first, mock-backed, backend-ready architecture:

- **Three Role-Based Workspaces** (planned across Milestones 1–5):
  - **Employee Portal** (`/employee/*`): employee self-service, leave, payroll summaries, requests, and company knowledge.
  - **HR Workspace** (`/hr/*`): employee management (L1), recruitment 6-page flow (L2), HR operations (L3), talent management (L4), HR analytics (L5), Task Center, and Knowledge Base.
  - **Executive Dashboard** (`/executive/*`): aggregate-first workforce, recruitment, talent, culture, labor cost, and strategic planning views.
- **Global AI Assistant Drawer** (planned in Milestone 1 & 6): contextual, role-aware, and optional support on top of deterministic workflows.

For full specifications, see [HR_Agent_Antigravity_Development_Brief_V1.0.md](./HR_Agent_Antigravity_Development_Brief_V1.0.md) and the [docs/](./docs/) directory.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript (`strict: true`)
- **UI & Styling:** React 19, Tailwind CSS v4, `shadcn/ui`, Lucide React
- **Fonts:** `Inter` & `Noto Sans SC` (`next/font/google`)
- **Testing & Quality:** Vitest, React Testing Library, ESLint, Prettier

## Prerequisites

- **Node.js:** `>= 22.17.0`
- **Package Manager:** `pnpm` (`12.x`, declared in `package.json`; install into `~/.local/bin` or globally if not already on `PATH`)

If `pnpm` is not on your `PATH`, verify `which pnpm` or ensure `~/.local/bin` is included:

```bash
export PATH="$HOME/.local/bin:$PATH"
pnpm --version
```

## Getting Started (Clean Install)

```bash
# 1. Install dependencies
pnpm install

# 2. Start local development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Script              | Description                                   |
| ------------------- | --------------------------------------------- |
| `pnpm dev`          | Start Next.js development server              |
| `pnpm build`        | Create production Next.js build               |
| `pnpm start`        | Start production server (after `pnpm build`)  |
| `pnpm lint`         | Run ESLint checks                             |
| `pnpm typecheck`    | Run TypeScript type checking (`tsc --noEmit`) |
| `pnpm format`       | Format files with Prettier                    |
| `pnpm format:check` | Check formatting without modifying files      |
| `pnpm test`         | Run unit tests with Vitest                    |
| `pnpm test:watch`   | Run Vitest in watch mode                      |

## Project Structure

```text
HR-Agent/
├── docs/                                         # Product, architecture, API, data & milestone docs
├── public/                                       # Static assets
├── src/
│   ├── app/                                      # Next.js App Router pages, layout & HIDS globals.css
│   ├── components/
│   │   ├── ui/                                   # shadcn/ui base primitives
│   │   ├── layout/                               # Shared shell (Sidebar, Header, Role Switcher) [M1]
│   │   ├── dashboard/                            # KPI, chart & insight cards [M1+]
│   │   ├── tables/                               # Reusable data table wrappers [M1+]
│   │   ├── forms/                                # Form wrappers & field primitives [M1+]
│   │   └── assistant/                            # Global AI Assistant Drawer [M1 & M6]
│   ├── modules/                                  # Domain modules (L1–L5)
│   ├── services/                                 # Typed service abstractions
│   ├── mocks/                                    # Centralized synthetic demo data [M2]
│   ├── types/                                    # Domain TypeScript types [M2]
│   ├── config/                                   # Role navigation & app configuration
│   └── lib/                                      # Utilities, calculators & formatters
├── tests/                                        # Unit & component tests
├── .agents/rules/                                # Workspace engineering guardrails
└── HR_Agent_Antigravity_Development_Brief_V1.0.md
```

## Milestone Status

- **Milestone 0:** Repository Inspection & Project Initialization (current)
- **Milestone 1–7:** Planned sequentially per [docs/13_PRODUCT_ROADMAP.md](./docs/13_PRODUCT_ROADMAP.md)
