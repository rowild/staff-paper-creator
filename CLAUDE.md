# Instructions for Claude AI Assistant

**Please read [AGENT.md](AGENT.md) for complete project documentation.**

---

## For Claude Code Sessions

### MCP Servers Configuration

This project uses MCP (Model Context Protocol) servers to extend Claude's capabilities with specialized tools.

**Configuration:** All MCP servers are loaded at session start via `.mcp.json` and `.claude/settings.local.json`.

**Available MCP Servers:**

1. **Ref** (HTTP-based, always loaded)
   - Type: Documentation lookup service
   - When to use: When you need API documentation, library references, or usage examples
   - Tools provided: `ref_search_documentation`, `ref_read_url`
   - Best for: Quick API lookups, checking method signatures, finding official docs

2. **Playwright** (always loaded)
   - Type: Browser automation
   - When to use: When you need to automate browser interactions or test web functionality
   - Tools provided: playwright navigation, screenshots, interaction tools
   - Best for: Automated testing, screenshot capture, DOM manipulation

3. **BrowserMCP** (always loaded)
   - Type: Browser testing capabilities
   - When to use: When you need to verify frontend behavior or debug UI issues
   - Tools provided: browser interaction, console monitoring, state inspection
   - Best for: Visual verification, console error checking, testing user flows

**Usage Notes:**
- Use `ref_search_documentation` when encountering unfamiliar APIs or needing current library documentation
- Use `ref_read_url` to read full documentation pages after finding them via search
- Playwright/BrowserMCP are essential for the browser-testing agent (see below)

### Specialized Agents

This project uses specialized agents to reduce context usage and handle complex tasks autonomously.

**1. Browser Testing Agent** (`.claude/agents/browser-testing-agent.md`)

**When to invoke:**
- After completing code changes to VexFlow rendering
- When user asks to "test the app"
- Before marking todos complete
- After refactoring UI components
- When visual verification is needed for staff paper output

**Purpose:**
- Test app at http://localhost:5173 (Vite dev server)
- Capture screenshots of rendered staff paper
- Check console for VexFlow errors
- Verify print functionality works correctly

**Saves results to:**
- Screenshots: `.claude/test-results/screenshots/`
- Console logs: `.claude/test-results/console/`
- Test reports: `.claude/test-results/reports/`

**How to invoke:**
```
Use the Task tool with subagent_type="general-purpose" and include:
- Context about what changed (e.g., "Added double bar lines")
- What to verify (e.g., "Check if bar lines render correctly in print preview")
- Request screenshot and console error checks
- Ask agent to save results to .claude/test-results/
```

**2. Documentation Fetcher Agent** (`.claude/agents/docs-fetcher-agent.md`)

**When to invoke:**
- Encountering unfamiliar VexFlow APIs
- Need current documentation for Vue 3, Vite, or Tailwind CSS
- Checking for breaking changes in dependencies
- User asks about library/tool documentation
- Implementing new features with uncertain API usage

**Purpose:**
- Fetch latest documentation using Ref MCP or web search
- Format as markdown with examples
- Save to project for future reference
- Extract key points and gotchas

**Saves results to:**
- Documentation: `.claude/docs/{tool-name}_{YYYY-MM-DD}.md`
- Auto-generated index: `.claude/docs/README.md`

**How to invoke:**
```
Use the Task tool with subagent_type="doc-fetcher" and include:
- Tool/library name and version (e.g., "VexFlow 5.x")
- Specific API/features needed (e.g., "bar line types and formatting")
- Request examples and common patterns
- Specify save path: .claude/docs/
```

**Example:**
```
Main Claude: "We need to implement double bar lines. Fetch VexFlow documentation
             on bar line types and how to customize them."

Agent:
1. Uses ref_search_documentation to find VexFlow bar line docs
2. Uses ref_read_url to read full documentation
3. Formats as markdown with code examples
4. Saves to .claude/docs/vexflow-barlines_2025-12-11.md
5. Returns summary of bar line types and usage patterns
```

**Why use agents?**

Agents run independently with their own context budget, saving tokens in the main conversation. A 30K token agent task returns only a 500 token summary to main Claude, allowing you to work on larger features without hitting context limits.

**Read `.claude/agents/README-AGENTS.md` for complete guide on the agent system.**

---

## Project-Specific Context

**Tech Stack:**
- Vue 3 (Composition API)
- Vite dev server (runs on http://localhost:5173)
- VexFlow (music notation rendering)
- Tailwind CSS v4

**Key Files:**
- `src/App.vue` - Main application component
- `src/js/paperUtils.js` - Paper size calculations and staff rendering logic
- `public/index.html` - Entry point

**When testing:**
- Always use http://localhost:5173 (not port 8080)
- Print preview is the critical test - staff paper must print correctly
- VexFlow renders to canvas elements - check console for VexFlow-specific errors
- Test with multiple paper sizes (A4, Letter, A3) and orientations