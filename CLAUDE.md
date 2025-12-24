# Claude AI Assistant - Project Guide

> **Read this file at the start of every session.**

---

## 🔄 Working Status

**Last Updated:** 2025-12-24

### Current Branch

`feature/groups`

### Last Completed Task

**Phase 0.2: Mode-Based Sidebar with Button Ribbon**

- Created `src/components/BaseSidebar.vue` (button ribbon at top)
- Created `src/components/BracketsSidebar.vue` with header
- Integrated mode switching via ribbon
- 44 tests passing

### Next Task

**Phase 0.3: Hit Detection System**

- Register staves during canvas render
- Implement `findElementAt()` for click detection
- Create element registry for interactive objects

### Implementation Plan Reference

- Primary: `.claude/plans/processes/02a canvas-interaction-framework.md`
- Feature overview: `.claude/plans/02 advanced-staff-features-plan.md`

---

## Project Overview

This application generates printable staff paper with empty staves, allowing musicians to configure page layout parameters before printing.

### Core Features

- Multiple paper sizes (A4, A3, A5, Letter, etc.)
- Staves-per-page selector (4-24 in increments of 3, plus custom values)
- Print action for browser/system print dialog
- Instrument names with typography controls
- **In Progress:** Staff grouping with brackets and braces

### Technology Stack

- [Vue 3](https://vuejs.org/) (Composition API) - UI framework
- [Vite](https://vitejs.dev/) - Build tool (dev server at `http://localhost:5173`)
- [VexFlow 5.0](https://www.vexflow.com/) - Musical notation rendering
- [Tailwind CSS v4](https://tailwindcss.com/) - Styling
- [XState v5](https://stately.ai/docs/xstate) - State management for canvas interactions
- [Vitest](https://vitest.dev/) - Unit testing

### Project Structure

```text
paper-formats-vexflow/
├── .claude/
│   ├── agents/              # Agent configurations
│   ├── plans/               # Feature plans and specifications
│   │   └── processes/       # Detailed implementation processes
│   ├── test-results/        # Screenshots, console logs, reports
│   └── docs/                # Fetched documentation
├── src/
│   ├── composables/         # Vue composables (useAppMode.js)
│   ├── machines/            # XState machines (interactionMachine.js)
│   ├── utils/               # Utility functions (geometry.js)
│   ├── css/app.css          # Tailwind imports and custom styles
│   ├── js/paperUtils.js     # Paper size calculations
│   ├── App.vue              # Main Vue component
│   └── main.js              # Vue app initialization
├── vitest.config.js         # Test configuration
├── package.json             # Dependencies and scripts
└── CLAUDE.md                # This file
```

### Key Commands

```bash
npm run dev        # Start dev server (http://localhost:5173)
npm run build      # Build for production
npm run test       # Run vitest tests
npm run test:watch # Run tests in watch mode
```

---

## Code Style

- Vue 3 Composition API with `<script setup>`
- Plain JavaScript (no TypeScript)
- `const` and `ref`/`computed` for reactive state
- ES6+ features (arrow functions, destructuring)

---

## MCP Servers

**Available servers** (configured in `.mcp.json`):

1. **Ref** - Documentation lookup (`ref_search_documentation`, `ref_read_url`)
2. **Playwright** - Browser automation and testing
3. **BrowserMCP** - Browser interaction and console monitoring

---

## Testing Guidelines

- **Dev server:** Always use `http://localhost:5173`
- **Unit tests:** `npm test` (44 tests currently passing)
- **Visual testing:** Use Playwright/BrowserMCP for screenshot capture
- **Print testing:** Staff paper must print correctly - this is the critical test
- **VexFlow debugging:** Check console for VexFlow-specific errors

### Test Results Location

- Screenshots: `.claude/test-results/screenshots/`
- Console logs: `.claude/test-results/console/`
- Reports: `.claude/test-results/reports/`

---

## Specialized Agents

### Browser Testing Agent

**File:** `.claude/agents/browser-testing-agent.md`

**When to use:**

- After VexFlow rendering changes
- Before marking todos complete
- When visual verification is needed

### Documentation Fetcher Agent

**File:** `.claude/agents/docs-fetcher-agent.md`

**When to use:**

- Unfamiliar VexFlow/Vue/Vite APIs
- Checking for breaking changes
- Implementing features with uncertain API usage

**Saved to:** `.claude/docs/{tool-name}_{YYYY-MM-DD}.md`

---

## Quick Reference

| What              | Where                                                      |
| ----------------- | ---------------------------------------------------------- |
| Main component    | `src/App.vue`                                              |
| Paper calculations| `src/js/paperUtils.js`                                     |
| State machine     | `src/machines/interactionMachine.js`                       |
| Geometry utils    | `src/utils/geometry.js`                                    |
| Current plan      | `.claude/plans/processes/02a canvas-interaction-framework.md` |
| Feature roadmap   | `.claude/plans/02 advanced-staff-features-plan.md`         |