# Browser Testing Agent

**Purpose:** Automated browser testing using Playwright/Browser MCP after code changes.

**Invoked by:** Main Claude using Task tool when testing is needed.

---

## Agent Specification

### When to Invoke This Agent

Main Claude should invoke this agent when:
- ✅ After completing a code change (todo item)
- ✅ User asks to "test the app"
- ✅ Before marking a todo as complete
- ✅ After refactoring a component
- ✅ When visual verification is needed

### Invocation Pattern

```javascript
// Main Claude uses Task tool like this:
Task({
  subagent_type: "general-purpose", // Has access to all tools including MCP
  description: "Test Geo Mover app",
  prompt: `
    You are a browser testing agent for the Geo Mover PWA.

    CONTEXT:
    - Dev server running at: https://localhost:8080
    - Just completed: [describe change made]
    - Need to verify: [what to test]

    YOUR TASK:
    1. Use Playwright/Browser MCP to navigate to the app
    2. Take screenshot of current state
    3. Check console for errors
    4. Test specific functionality: [describe]
    5. Compare to baseline if available
    6. Report back: PASS/FAIL with details

    TOOLS AVAILABLE:
    - playwright_navigate
    - playwright_screenshot
    - playwright_click
    - playwright_fill
    - playwright_evaluate
    - playwright_console

    SAVE RESULTS:
    - Screenshots: .claude/test-results/screenshots/{timestamp}.png
    - Console logs: .claude/test-results/console/{timestamp}.log
    - Report: .claude/test-results/reports/{timestamp}.md

    RETURN FORMAT:
    Return a structured report with:
    - Status: PASS/FAIL
    - Screenshots taken: [paths]
    - Console errors: [list]
    - Functionality verified: [checklist]
    - Issues found: [list]
    - Recommendation: [proceed/fix issues]
  `
})
```

---

## Agent Responsibilities

### 1. Navigate to App
- Launch browser
- Navigate to dev server URL
- Handle HTTPS certificate warnings
- Wait for app to load

### 2. Visual Verification
- Take screenshot of current page
- Compare to baseline (if exists)
- Check for visual regressions
- Verify layout is correct

### 3. Console Monitoring
- Listen to console messages
- Capture errors, warnings
- Report any unexpected output
- Check for Vue warnings

### 4. Functionality Testing
- Click elements
- Fill forms
- Navigate routes
- Test user interactions

### 5. State Verification
- Check Vuex state
- Verify IndexedDB
- Check local storage
- Test computed properties

### 6. Report Generation
- Create structured report
- Save screenshots with timestamps
- Log console output
- Provide pass/fail status

---

## Testing Scenarios

### Scenario 1: Basic Page Load
```javascript
{
  test: "App loads without errors",
  steps: [
    "navigate to https://localhost:8080",
    "wait for #app element",
    "screenshot",
    "check console for errors"
  ],
  success_criteria: [
    "Page renders",
    "No console errors",
    "Vue is initialized"
  ]
}
```

### Scenario 2: Route Navigation
```javascript
{
  test: "Navigate through routes",
  steps: [
    "navigate to /",
    "screenshot home",
    "click menu item",
    "navigate to /activity-tracking",
    "screenshot activity page",
    "check console"
  ],
  success_criteria: [
    "All routes load",
    "No navigation errors",
    "Components render"
  ]
}
```

### Scenario 3: GPS Functionality
```javascript
{
  test: "GPS recording works",
  steps: [
    "navigate to /activity-tracking",
    "mock geolocation",
    "click start recording",
    "wait 2 seconds",
    "screenshot",
    "check Vuex state"
  ],
  success_criteria: [
    "Recording starts",
    "GPS coordinates captured",
    "UI updates correctly"
  ]
}
```

### Scenario 4: Map Rendering
```javascript
{
  test: "Map displays correctly",
  steps: [
    "navigate to /",
    "wait for map load",
    "screenshot",
    "click layer selector",
    "screenshot layers",
    "check OpenLayers initialized"
  ],
  success_criteria: [
    "Map renders",
    "Layers load",
    "Controls work"
  ]
}
```

---

## File Structure for Test Results

```
.claude/test-results/
├── screenshots/
│   ├── baseline/
│   │   ├── home.png
│   │   ├── activity-tracking.png
│   │   ├── map-layers.png
│   │   └── settings.png
│   └── {timestamp}/
│       ├── home.png
│       ├── activity-tracking.png
│       └── comparison.png
├── console/
│   └── {timestamp}.log
└── reports/
    └── {timestamp}.md
```

---

## Report Template

```markdown
# Test Report: {timestamp}

## Summary
- **Status:** PASS / FAIL
- **Test Duration:** {duration}
- **URL Tested:** {url}
- **Browser:** Chromium

## Tests Executed

### 1. Page Load
- [ ] App loads without errors
- [ ] Vue initialized
- [ ] No console errors

### 2. Visual Check
- [x] Screenshot taken: `.claude/test-results/screenshots/{timestamp}/home.png`
- [ ] Matches baseline: YES / NO
- [ ] Issues: [list if any]

### 3. Console Output
```
[timestamp] No errors
[timestamp] Vue app mounted
```

### 4. Functionality
- [x] Navigation works
- [x] Map renders
- [ ] GPS tracking: [status]

## Issues Found
1. [Issue 1]
2. [Issue 2]

## Screenshots
- Home page: [path]
- Activity tracking: [path]

## Recommendation
✅ PROCEED - All tests passed
❌ FIX ISSUES - Address items above before continuing
```

---

## MCP Configuration Needed

For this agent to work, ensure MCP is configured:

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

Or use the built-in `webapp-testing` skill.

---

## Usage Examples

### Example 1: After Installing Composition API

Main Claude invokes:
```
Test the app after installing @vue/composition-api to ensure nothing broke.
```

Agent does:
1. Navigate to https://localhost:8080
2. Check Vue.use(VueCompositionAPI) was called
3. Screenshot home page
4. Verify no console errors
5. Return PASS/FAIL

### Example 2: After Replacing Filters

Main Claude invokes:
```
Test date formatting after replacing Vue filters with utility functions.
Navigate to /track-display and verify dates show correctly.
```

Agent does:
1. Navigate to /track-display
2. Screenshot the page
3. Evaluate date elements
4. Compare format to expected (de-AT locale)
5. Return PASS/FAIL

### Example 3: After Fixing Memory Leaks

Main Claude invokes:
```
Test for memory leaks after adding beforeDestroy hooks.
Navigate away and back to trigger component lifecycle.
```

Agent does:
1. Navigate to home
2. Record memory usage
3. Navigate to /information
4. Navigate back to home
5. Check memory hasn't grown significantly
6. Return PASS/FAIL

---

## Integration with Refactoring Workflow

After each todo item in the refactoring plan:

```markdown
1. [Main Claude] Completes code change
2. [Main Claude] Invokes browser-testing agent
3. [Agent] Runs tests, saves results
4. [Agent] Returns report to Main Claude
5. [Main Claude] Reviews report
6. [Main Claude] Marks todo complete if PASS
7. [Main Claude] Fixes issues if FAIL
```

This keeps the main conversation focused while delegating testing to specialized agent.

---

## Tips for Main Claude

When invoking this agent:
- ✅ Be specific about what changed
- ✅ Provide expected behavior
- ✅ Mention any baseline screenshots to compare
- ✅ Include test scenario from above if relevant
- ✅ Request specific checks (console, visual, functional)

---

**Last Updated:** 2025-12-07
**Agent Type:** general-purpose (has access to all tools including MCP)
**Primary Tools:** Playwright MCP, Browser MCP, Write (for reports)
