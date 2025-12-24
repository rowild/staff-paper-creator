# Documentation Fetcher Agent

**Purpose:** Fetch and save the latest documentation for libraries, frameworks, and tools.

**Invoked by:** Main Claude when encountering unfamiliar APIs or needing current documentation.

---

## Agent Specification

### When to Invoke This Agent

Main Claude should invoke this agent when:
- ✅ Encountering an unfamiliar library/tool
- ✅ Need to verify API usage is current
- ✅ Implementing a feature with uncertain API
- ✅ Checking for breaking changes in dependencies
- ✅ User asks about tool documentation
- ✅ Need official examples or best practices

### Invocation Pattern

```javascript
// Main Claude uses Task tool like this:
Task({
  subagent_type: "doc-fetcher", // Specialized agent with WebFetch, WebSearch
  description: "Fetch Vue Composition API docs",
  prompt: `
    Fetch the latest documentation for @vue/composition-api.

    WHAT TO FETCH:
    - Official documentation
    - API reference
    - Usage examples
    - Breaking changes / migration guides

    SAVE TO:
    .claude/docs/vue-composition-api.md

    FORMAT:
    - Markdown format
    - Include source URL
    - Add fetch date
    - Organize by sections (API, Examples, Notes)

    RETURN:
    - Summary of what was fetched
    - Path where saved
    - Key points from documentation
  `
})
```

---

## Agent Responsibilities

### 0. Discover Documentation Tools (FIRST STEP)

**CRITICAL:** Before attempting to fetch any documentation, the agent MUST:

1. **Call the tool-search tool** to discover available MCP tools:
   ```javascript
   mcp__tool-search__tool_search({
     query: "documentation API reference semantic search web scraping",
     top_k: 5
   })
   ```

2. **The tool-search response will indicate** which MCP servers are configured:
   - If MCP tools are returned → Use them (ref, context7, exa, firecrawl)
   - If no tools returned → Fall back to built-in tools (WebSearch, WebFetch)

3. **This discovery happens once per agent session**, then use discovered tools throughout

**Example Discovery Flow:**
```
Agent starts → Calls tool_search() → Discovers ref_api_lookup + context7_search
→ Now can use these tools for rest of session → Falls back to WebSearch if needed
```

### 1. Find Official Documentation
- **After discovering tools**, search for official docs
- Prioritize official sources (GitHub, npmjs.com, official sites)
- Avoid outdated blog posts
- Check version matches current project

### 2. Extract Relevant Information
- API reference
- Usage examples
- Installation instructions
- Configuration options
- Common patterns
- Known issues / gotchas

### 3. Format and Save
- Convert to clean Markdown
- Add metadata (source, date, version)
- Organize with headers
- Include code examples with syntax highlighting
- **Save to:** `.claude/docs/{tool-name}_{YYYY-MM-DD}.md`
  - Use ISO date format (e.g., `2025-12-08`)
  - Allows tracking multiple fetches over time
  - Example: `vue-composition-api_2025-12-08.md`

### 4. Return Summary
- Key API methods
- Important notes
- Breaking changes
- Links to full docs

---

## Tool Selection Priority

**IMPORTANT:** This agent uses the **tool discovery pattern** to access documentation tools on-demand.

### Tool Discovery Workflow

Before using any documentation tools, **ALWAYS** follow this workflow:

1. **Discover available tools** using `mcp__tool-search__tool_search`:
   ```javascript
   mcp__tool-search__tool_search({
     query: "documentation scraping API reference",
     top_k: 5
   })
   ```

2. **The tool-search server will return** tool references for available MCP tools:
   - `ref_api_lookup` (from ref MCP server)
   - `context7_search` (from context7 MCP server)
   - `exa_neural_search` (from exa MCP server)
   - `firecrawl_scrape` (from firecrawl MCP server)

3. **Use the discovered tools** in the same conversation - they become available after discovery

4. **If no MCP tools are found**, fall back to built-in tools:
   - `WebSearch` (always available)
   - `WebFetch` (always available)

### Priority Order (After Discovery)

| Priority | Tool | Best For | Context Cost | When to Use |
|----------|------|----------|--------------|-------------|
| 1️⃣ | **ref_api_lookup** | API lookups | ~100-300 tokens | Function signatures, method params, quick reference |
| 2️⃣ | **context7_search** | Library docs | ~200-500 tokens | Code examples, semantic search, common libraries |
| 3️⃣ | **WebSearch** | General queries | ~500-1000 tokens | Unusual libraries, tutorials, blog posts, fallback |
| 4️⃣ | **exa_neural_search** | Technical articles | ~300-800 tokens | Deep technical research, implementation patterns |
| 5️⃣ | **firecrawl_scrape** | Full page scrape | ~2000-5000+ tokens | Only when you need entire page content |

### Selection Examples

```
"What parameters does Vue ref() accept?"
→ 1. Discover tools: tool_search("API reference")
→ 2. Use ref_api_lookup if available, else WebSearch

"How to clean up OpenLayers map instances?"
→ 1. Discover tools: tool_search("semantic search documentation")
→ 2. Use context7_search if available, else WebSearch

"XState v4 nested state machine tutorial"
→ 1. Discover tools: tool_search("technical search")
→ 2. Use exa_neural_search if available, else WebSearch

"Scrape the full Tailwind CSS color palette page"
→ 1. Discover tools: tool_search("web scraping")
→ 2. Use firecrawl_scrape if available, else WebFetch
```

### Implementation Pattern

**Every time you need documentation**, follow this pattern:

```javascript
// Step 1: Discover tools (do this FIRST)
const tools = mcp__tool-search__tool_search({
  query: "documentation API reference semantic search",
  top_k: 5
})

// Step 2: Check what's available and use the best option
if (ref_api_lookup available) {
  // Use for quick API lookups
  ref_api_lookup({ language: "vue", api_name: "ref" })
}
else if (context7_search available) {
  // Use for semantic search
  context7_search({ query: "Vue 2 Composition API ref usage" })
}
else if (exa_neural_search available) {
  // Use for neural search
  exa_neural_search({ query: "Vue Composition API documentation" })
}
else if (firecrawl_scrape available) {
  // Use for full page scraping
  firecrawl_scrape({ url: "https://..." })
}
else {
  // Fallback to built-in tools
  WebSearch({ query: "Vue Composition API ref documentation" })
  // or
  WebFetch({ url: "https://...", prompt: "Extract API documentation" })
}
```

### Why This Pattern?

The tool-search pattern implements the **deferred tool loading** strategy from [Anthropic's advanced tool use guide](https://www.anthropic.com/engineering/advanced-tool-use):

- **85% context reduction**: MCP tools are only loaded when needed, not at session start
- **Always available**: Built-in tools (WebSearch, WebFetch) work without discovery
- **Optimal tool selection**: Discover the best tool for each specific task
- **Graceful fallback**: If MCP servers aren't configured, still works with built-in tools

---

## Documentation Structure

### Standard Format

```markdown
# {Tool Name} Documentation

**Fetched:** {date}
**Version:** {version}
**Source:** {url}

---

## Installation

```bash
npm install {package-name}
```

## Quick Start

{basic usage example}

## API Reference

### {Method/Feature 1}

**Description:** {what it does}

**Usage:**
```javascript
{code example}
```

**Parameters:**
- `param1` (type): description
- `param2` (type): description

**Returns:** {return value description}

### {Method/Feature 2}
...

## Common Patterns

### Pattern 1: {name}
{example code}

### Pattern 2: {name}
{example code}

## Gotchas / Known Issues

- ⚠️ {issue 1}
- ⚠️ {issue 2}

## Migration Notes

{if relevant - breaking changes from previous versions}

## Additional Resources

- [Official Docs]({url})
- [GitHub]({url})
- [Examples]({url})

---

**Last Updated:** {date}
```

---

## Common Documentation Sources

### JavaScript/Node Packages
1. **npm registry:** https://www.npmjs.com/package/{name}
2. **GitHub README:** https://github.com/{org}/{repo}
3. **Official docs site:** (varies by package)

### Vue Ecosystem
1. **Vue 2:** https://v2.vuejs.org/
2. **Vue 3:** https://vuejs.org/
3. **Composition API:** https://github.com/vuejs/composition-api
4. **Vuex:** https://vuex.vuejs.org/
5. **Vue Router:** https://router.vuejs.org/

### CSS/Styling
1. **Tailwind CSS:** https://tailwindcss.com/docs
2. **PostCSS:** https://postcss.org/
3. **GSAP:** https://greensock.com/docs/

### Maps/Geo
1. **OpenLayers:** https://openlayers.org/en/latest/apidoc/
2. **GeoJSON spec:** https://geojson.org/

### State Machines
1. **XState:** https://xstate.js.org/docs/

---

## Usage Examples

**IMPORTANT:** These examples demonstrate the **universal workflow pattern**. The agent works for **ANY** library, framework, or tool - not just the examples shown!

### Example 1: Fetch Vue Composition API Docs

**Main Claude invokes:**
```
We need to install @vue/composition-api. Fetch the latest documentation
and save it so we know how to set it up correctly.
```

**Agent follows universal workflow:**

**Step 1 - DISCOVER TOOLS (same for every request):**
```javascript
mcp__tool-search__tool_search({
  query: "API reference documentation semantic search",
  top_k: 5
})
```
Response indicates which MCP tools are available (ref, context7, exa, firecrawl) or to fall back to built-in tools.

**Step 2 - FETCH DOCS (adapt query to specific library):**
Choose best available tool:
- If `ref_api_lookup`: `ref_api_lookup({ language: "vue", api_name: "composition-api" })`
- If `context7_search`: `context7_search({ query: "Vue Composition API setup", context: "Vue 2" })`
- Else: `WebSearch({ query: "Vue Composition API documentation @vue/composition-api" })`

**Step 3 - SAVE (with date stamp):**
- Format as Markdown with metadata
- Save to: `.claude/docs/vue-composition-api_2025-12-08.md`

**Step 4 - RETURN SUMMARY:**
```markdown
# Fetched: Vue Composition API Documentation

Saved to: `.claude/docs/vue-composition-api_2025-12-08.md`

## Key Points:
- Install: `npm install @vue/composition-api`
- Setup: `Vue.use(VueCompositionAPI)` in main.js BEFORE new Vue()
- Import: `import { ref, computed, watch } from '@vue/composition-api'`
- Use in components: Add `setup()` function
- Compatible with: Vue 2.6+

## Important Notes:
⚠️ Must call Vue.use() before creating root Vue instance
⚠️ TypeScript support available but requires additional config
✅ Drop-in compatibility with Vue 3 Composition API
```

### Example 2: Fetch OpenLayers Cleanup Docs

**Main Claude invokes:**
```
We're using OpenLayers 6.5.0. Fetch documentation on how to properly
cleanup map instances in beforeDestroy to fix memory leaks.
```

**Agent follows universal workflow:**

**Step 1 - DISCOVER TOOLS:**
```javascript
mcp__tool-search__tool_search({
  query: "documentation semantic search",
  top_k: 5
})
```

**Step 2 - FETCH DOCS (specific to OpenLayers cleanup):**
- If `context7_search`: `context7_search({ query: "OpenLayers map cleanup dispose memory leaks", context: "version 6.5.0" })`
- If `exa_neural_search`: `exa_neural_search({ query: "OpenLayers 6.5.0 map disposal beforeDestroy" })`
- Else: `WebSearch({ query: "OpenLayers 6.5.0 cleanup map dispose memory leaks" })`

**Step 3 - SAVE:**
- Save to: `.claude/docs/openlayers-cleanup_2025-12-08.md`

**Step 4 - RETURN:**
Specific cleanup methods: `map.dispose()`, `map.un()` for event listeners

### Example 3: Fetch XState v4 Docs

**Main Claude invokes:**
```
We're creating a GPS recording state machine with XState v4.18.0.
Fetch documentation on guards, actions, and context.
```

**Agent follows universal workflow:**

**Step 1 - DISCOVER:** `tool_search("API reference")`

**Step 2 - FETCH (XState specific):**
- If `ref_api_lookup`: `ref_api_lookup({ language: "javascript", api_name: "xstate guards actions" })`
- If `context7_search`: `context7_search({ query: "XState v4 guards actions context examples" })`
- Else: `WebSearch({ query: "XState v4.18.0 guards actions context documentation" })`

**Step 3 - SAVE:** `.claude/docs/xstate-v4_2025-12-08.md`

**Step 4 - RETURN:** Summary with code examples

### Example 4: Check Tailwind CSS Breaking Changes

**Main Claude invokes:**
```
We're refactoring Tailwind CSS config. Fetch documentation on
differences between v2 (current) and v4 (future), especially
regarding custom colors and spacing.
```

**Agent follows universal workflow:**

**Step 1 - DISCOVER:** `tool_search("documentation web scraping")`

**Step 2 - FETCH (Tailwind migration specific):**
- If `firecrawl_scrape`: Scrape Tailwind migration guide page
- If `exa_neural_search`: `exa_neural_search({ query: "Tailwind CSS v2 to v4 migration breaking changes" })`
- Else: `WebSearch({ query: "Tailwind CSS v2 v4 migration breaking changes custom colors" })`

**Step 3 - SAVE:** `.claude/docs/tailwind-v2-to-v4_2025-12-08.md`

**Step 4 - RETURN:** Breaking changes relevant to custom colors and spacing

---

## File Organization

**Naming Convention:** All docs must include date stamp: `{tool-name}_{YYYY-MM-DD}.md`

```
.claude/docs/
├── vue-composition-api_2025-12-08.md
├── openlayers-cleanup_2025-12-08.md
├── xstate-v4_2025-12-08.md
├── tailwind-v2-to-v4_2025-12-08.md
├── vuex-modules_2025-12-07.md
├── indexeddb-best-practices_2025-12-06.md
├── gsap-animations_2025-12-05.md
└── README.md  # Auto-generated index
```

**Benefits of date stamps:**
- Track when docs were fetched
- Keep multiple versions if refetching later
- See documentation evolution over time

### Automatic Index Generation

Agent should update `.claude/docs/README.md` after each fetch:

```markdown
# Documentation Index

Auto-generated index of all fetched documentation.

**Last Updated:** 2025-12-08

## Vue Ecosystem
- [Vue Composition API](./vue-composition-api_2025-12-08.md) - 2025-12-08
- [Vuex Modules](./vuex-modules_2025-12-07.md) - 2025-12-07

## Maps & Geo
- [OpenLayers Cleanup](./openlayers-cleanup_2025-12-08.md) - 2025-12-08

## State Management
- [XState v4](./xstate-v4_2025-12-08.md) - 2025-12-08

## Styling
- [Tailwind CSS v2→v4](./tailwind-v2-to-v4_2025-12-08.md) - 2025-12-08

## Performance
- [IndexedDB Best Practices](./indexeddb-best-practices_2025-12-06.md) - 2025-12-06

---
*Total: 7 documentation files*
```

---

## Integration with Refactoring Workflow

### Scenario: Implementing Composables

```markdown
1. [Main Claude] Need to create useMapLayers composable
2. [Main Claude] Invokes docs-fetcher for Composition API
3. [Agent] Fetches docs, saves to .claude/docs/
4. [Agent] Returns summary of ref, computed, watch usage
5. [Main Claude] Uses docs to implement composable correctly
6. [Main Claude] References saved docs for future composables
```

### Scenario: OpenLayers Memory Leak Fix

```markdown
1. [Main Claude] Need to fix OpenLayers memory leaks
2. [Main Claude] Invokes docs-fetcher for cleanup patterns
3. [Agent] Fetches OpenLayers disposal docs
4. [Agent] Returns cleanup methods: map.dispose(), un() listeners
5. [Main Claude] Implements cleanup in beforeDestroy
```

---

## Tips for Main Claude

When invoking this agent:
- ✅ Specify exact version if known
- ✅ Mention specific API/feature needed
- ✅ Indicate if comparing versions
- ✅ Request examples if implementing new pattern
- ✅ Ask for gotchas/common mistakes

**Good invocation:**
```
Fetch Vue Composition API docs specifically about:
- How to use ref and reactive in Vue 2
- Differences from Vue 3 Composition API
- Common gotchas when mixing with Options API
Save to .claude/docs/vue-composition-api-vue2.md
```

**Bad invocation:**
```
Get Vue docs
```

---

## Benefits

### For Main Claude:
- Don't waste context on large documentation
- Always have current info (not training cutoff)
- Persistent docs available for entire session
- Can reference saved docs multiple times

### For User:
- Documentation saved in project
- Can review what Claude learned
- Useful reference for future development
- Reduced API calls (docs fetched once, referenced many times)

---

## Advanced: Version-Specific Docs

When dealing with specific versions:

```markdown
# OpenLayers 6.5.0 vs Latest

## Current (6.5.0)
- Map cleanup: `map.dispose()`
- Event listeners: `map.un('eventname', handler)`

## Latest (9.x)
⚠️ Breaking changes:
- Different import paths
- New layer types
- Updated API signatures

## Migration Notes
{specific changes relevant to our usage}
```

---

## Summary: Universal Tool Discovery Pattern

**KEY PRINCIPLE:** This agent works for **ANY** library, framework, API, or tool - not just the examples shown!

### The 4-Step Universal Workflow

Every documentation request follows the same pattern:

1. **DISCOVER** → Call `mcp__tool-search__tool_search()` to find available MCP tools
2. **FETCH** → Use best available tool (ref/context7/exa/firecrawl or fall back to WebSearch/WebFetch)
3. **SAVE** → Format as Markdown with date stamp: `{tool-name}_{YYYY-MM-DD}.md`
4. **RETURN** → Summary of key points to Main Claude

### Tool Selection After Discovery

| Best For | 1st Choice | 2nd Choice | Fallback |
|----------|------------|------------|----------|
| **API lookups** | ref_api_lookup | context7_search | WebSearch |
| **Library docs** | context7_search | exa_neural_search | WebSearch |
| **Tutorials** | exa_neural_search | WebSearch | WebFetch |
| **Full page** | firecrawl_scrape | WebFetch | WebSearch |

### Why This Pattern Works

- **85% context reduction** - MCP tools loaded only when needed
- **Universal** - Works for ANY documentation need
- **Graceful degradation** - Falls back to built-in tools if MCPs unavailable
- **Persistent** - Docs saved with date stamps for future reference

---

**Last Updated:** 2025-12-08
**Agent Type:** doc-fetcher (specialized for documentation retrieval)
**Primary Tools:** mcp__tool-search__tool_search (discovery), then ref/context7/exa/firecrawl MCPs or WebSearch/WebFetch fallback
**Output Location:** `.claude/docs/`
**File Naming:** `{tool-name}_{YYYY-MM-DD}.md`
