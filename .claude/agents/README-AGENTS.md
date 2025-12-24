# Agent System Guide for Geo Mover Project

**For:** Project maintainer (you!)
**Purpose:** Understand how specialized agents work in Claude Code

---

## What Are Agents?

Agents are **specialized sub-instances of Claude** that Main Claude spawns to handle specific tasks. Think of them as focused workers that:

1. ✅ **Run independently** - Have their own context, don't pollute main conversation
2. ✅ **Use specific tools** - Can access MCPs, file system, web search
3. ✅ **Return results** - Report back to Main Claude with findings
4. ✅ **Save context** - Create persistent artifacts (files, reports)

---

## Why Use Agents?

### Problem Without Agents
```
Main Claude has 200K token limit.
Every test, doc fetch, research uses tokens.
Context fills up quickly.
Have to start new conversation frequently.
```

### Solution With Agents
```
Main Claude: Coordinates work (uses 20K tokens)
├── Browser-testing agent: Tests app (uses 30K tokens, returns summary)
├── Docs-fetcher agent: Gets docs (uses 40K tokens, saves to file)
└── Results saved as files, not in main context

Main Claude can reference files without re-loading full content.
Total token usage: Way less!
```

---

## Our Agents

### 1. Browser Testing Agent
**File:** `.claude/agents/browser-testing-agent.md`

**What it does:**
- Tests app after code changes
- Takes screenshots
- Checks console for errors
- Verifies functionality
- Saves test results

**When Main Claude uses it:**
- After completing a todo item
- User asks to "test the app"
- Before marking refactoring step complete

**What it returns:**
- PASS/FAIL status
- Screenshot paths
- Console errors (if any)
- Issues found (if any)

**Where it saves results:**
```
.claude/test-results/
├── screenshots/{timestamp}/
├── console/{timestamp}.log
└── reports/{timestamp}.md
```

### 2. Documentation Fetcher Agent
**File:** `.claude/agents/docs-fetcher-agent.md`

**What it does:**
- Fetches latest docs for libraries/tools
- Saves formatted markdown
- Extracts relevant examples
- Notes breaking changes

**When Main Claude uses it:**
- Need to verify API usage
- Implementing unfamiliar feature
- Checking for breaking changes
- User asks about tool documentation

**What it returns:**
- Summary of key points
- Path to saved docs
- Important gotchas/notes

**Where it saves results:**
```
.claude/docs/
├── vue-composition-api.md
├── openlayers-6.5.0.md
├── xstate-v4.md
└── README.md (auto-generated index)
```

---

## How Main Claude Invokes Agents

### Method: Task Tool

Main Claude uses the `Task` tool to spawn agents:

```javascript
Task({
  subagent_type: "general-purpose",  // or "doc-fetcher"
  description: "Short description",
  prompt: `
    Detailed instructions for the agent.
    What to do, how to do it, what to return.
  `
})
```

### Example: Browser Testing

```
You (User): "Install Composition API and test the app"

Main Claude:
1. Runs: pnpm add @vue/composition-api
2. Modifies: src/main.js to add Vue.use()
3. Invokes browser-testing agent:

   Task({
     subagent_type: "general-purpose",
     prompt: "Test app at https://localhost:8080 after
              installing Composition API. Check console,
              screenshot, verify no errors."
   })

4. Agent runs tests, saves results
5. Agent returns: "PASS - App loads, no errors, screenshot saved"
6. Main Claude: Marks todo complete ✅
```

### Example: Documentation Fetching

```
You (User): "We need to use XState guards"

Main Claude:
1. Invokes docs-fetcher agent:

   Task({
     subagent_type: "doc-fetcher",
     prompt: "Fetch XState v4 documentation on guards.
              Save to .claude/docs/xstate-guards.md"
   })

2. Agent fetches docs from xstate.js.org
3. Agent saves formatted markdown
4. Agent returns: "Saved to .claude/docs/xstate-guards.md
                   Guards are conditions that control transitions..."
5. Main Claude: Uses info to implement guards correctly
```

---

## How to Monitor Agent Activity

### 1. Watch for Task Tool Invocations

In Claude Code conversation, you'll see:
```
[Using Task tool...]
```

This means an agent is being spawned.

### 2. Check Saved Artifacts

Agents save their work:
```bash
# Browser test results
ls .claude/test-results/screenshots/
ls .claude/test-results/reports/

# Documentation
ls .claude/docs/

# Plans
ls .claude/plans/
```

### 3. Read Agent Reports

```bash
# Latest test report
cat .claude/test-results/reports/$(ls -t .claude/test-results/reports/ | head -1)

# Check what docs were fetched
cat .claude/docs/README.md
```

---

## How to Trigger Agents Manually

### Ask Main Claude Explicitly

**For browser testing:**
```
"Test the app now"
"Run browser tests after this change"
"Check if the map still works"
```

**For documentation:**
```
"Fetch the latest Vuex 3 documentation"
"Get OpenLayers cleanup documentation"
"Find XState examples for guards and actions"
```

### Main Claude Decides When

You don't HAVE to manually trigger - Main Claude knows when to use agents based on:
- Agent specifications (when to invoke section)
- Current task context
- Best practices

---

## Understanding Agent Communication

### Flow Diagram

```
┌─────────────────┐
│   You (User)    │
│  "Test the app" │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│    Main Claude          │
│ Coordinates everything  │
│ (20K tokens used)       │
└────────┬────────────────┘
         │
         │ spawns
         ▼
┌──────────────────────────────┐
│  Browser Testing Agent       │
│  - Navigate to localhost     │
│  - Take screenshots          │
│  - Check console             │
│  - Save results to files     │
│  (30K tokens used)           │
└────────┬─────────────────────┘
         │
         │ returns summary
         ▼
┌─────────────────────────┐
│    Main Claude          │
│ Reads summary (500 tokens)│
│ NOT full 30K!           │
└────────┬────────────────┘
         │
         ▼
┌─────────────────┐
│   You (User)    │
│  Gets report    │
└─────────────────┘
```

**Key Point:** Agent's full work (30K tokens) doesn't enter main conversation. Only summary (500 tokens) comes back!

---

## Agent Files You'll See

### Agent Specifications
```
.claude/agents/
├── browser-testing-agent.md    # How to test
├── docs-fetcher-agent.md       # How to fetch docs
└── README-AGENTS.md            # This file
```

### Agent Outputs
```
.claude/test-results/
├── screenshots/
│   ├── baseline/
│   └── 2025-12-07-14-30-00/
├── console/
│   └── 2025-12-07-14-30-00.log
└── reports/
    └── 2025-12-07-14-30-00.md

.claude/docs/
├── vue-composition-api.md
├── openlayers-6.5.0.md
└── README.md
```

---

## Customizing Agents

### To Modify Agent Behavior

Edit the agent specification files:

**Example:** Add more tests to browser-testing agent

Edit `.claude/agents/browser-testing-agent.md`:
```markdown
## Testing Scenarios

### Scenario 5: IndexedDB Check  // <-- Add new scenario
```javascript
{
  test: "IndexedDB operations",
  steps: [
    "open DevTools",
    "check IndexedDB",
    "verify stores exist"
  ]
}
```

Main Claude will read this file and instruct agents accordingly.

---

## MCP Setup for Agents

### Required MCPs

**For browser-testing agent:**
```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-playwright"]
    }
  }
}
```

OR use built-in `webapp-testing` skill.

**For docs-fetcher agent:**
Built-in tools (WebFetch, WebSearch) - no MCP needed!

### Where to Configure

```bash
# Project-level (RECOMMENDED)
.claude/mcp_config.json

# Or global
~/.config/claude-code/mcp_config.json
```

---

## Troubleshooting Agents

### Agent Doesn't Run

**Symptoms:** Main Claude says "I'll test..." but nothing happens

**Solutions:**
1. Check MCP is configured (for browser-testing)
2. Ensure dev server is running
3. Check agent specification file exists
4. Try explicit request: "Use the browser-testing agent to test X"

### Agent Returns Error

**Symptoms:** Agent reports failure

**Solutions:**
1. Read error message in agent's return
2. Check saved logs in `.claude/test-results/`
3. Verify prerequisites (dev server, MCP, etc.)
4. Ask Main Claude to retry with adjustments

### Agent Results Not Saved

**Symptoms:** No files in `.claude/test-results/` or `.claude/docs/`

**Solutions:**
1. Check agent has Write tool access
2. Verify directory exists: `mkdir -p .claude/test-results/screenshots`
3. Check file permissions
4. Ask Main Claude to re-run agent with explicit save paths

---

## Best Practices

### 1. Let Agents Do Heavy Lifting
```
❌ "Show me all the Composition API documentation"
    (Uses tons of context)

✅ "Fetch Composition API docs and summarize key points"
    (Agent fetches, saves, returns summary only)
```

### 2. Reference Saved Artifacts
```
❌ Main Claude: Re-explains same documentation every time

✅ Main Claude: "See .claude/docs/vue-composition-api.md"
    (User reads file, Claude doesn't waste context)
```

### 3. Test After Each Change
```
✅ Code change → Test immediately
    Small iterations, catch issues early
```

### 4. Accumulate Documentation
```
✅ Build library of docs in .claude/docs/
    Reference throughout project
    Useful even outside Claude Code sessions
```

---

## When to Create New Agents

Consider creating a new specialized agent when:

✅ **Task is repetitive** - Will do it many times
✅ **High context cost** - Uses lots of tokens
✅ **Specific toolset needed** - Requires certain MCPs/tools
✅ **Results should persist** - Need to save artifacts
✅ **Parallel execution** - Can run alongside main work

**Example ideas:**
- **Performance testing agent** - Lighthouse, bundle analysis
- **Code review agent** - Linting, security checks
- **Migration agent** - Vue 2 → Vue 3 patterns
- **API testing agent** - Backend endpoint testing

---

## Summary

### What You Need to Know

1. **Agents are autonomous** - Run independently, report back
2. **Agents save context** - Files instead of conversation tokens
3. **Two agents created:**
   - Browser testing (verify code works)
   - Documentation fetching (get latest docs)
4. **Main Claude decides when** - Based on agent specifications
5. **You can trigger manually** - Just ask!
6. **Check saved outputs** - `.claude/test-results/`, `.claude/docs/`

### Quick Reference

```bash
# See what agents exist
ls .claude/agents/

# See test results
ls .claude/test-results/reports/

# See fetched docs
ls .claude/docs/

# Read latest test report
cat .claude/test-results/reports/$(ls -t .claude/test-results/reports/ | head -1)

# Check docs index
cat .claude/docs/README.md
```

---

**Last Updated:** 2025-12-07
**For:** Geo Mover refactoring project
**Agents:** 2 (browser-testing, docs-fetcher)
