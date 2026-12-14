# TokoKita Chat – Playwright UI Tests (with Playwright Test Agents)

## About the framework
UI test automation for the **TokoKita support chatbot** web page (repo: [ai-support-bot-evals](https://github.com/suciista09/ai-support-bot-evals)), written in **TypeScript** with **Playwright Test**.

The test plan and the tests were created with the **Playwright Test Agents** running in Claude Code, then reviewed and edited by hand:

| Agent | What it did here |
|---|---|
| 🎭 Planner | Explored the live chat page and wrote the test plan `specs/tokokita-chat.md` (11 scenarios) |
| 🎭 Generator | Turned the reviewed plan into tests under `tests/`, checking every locator in a real browser |
| 🎭 Healer | Fixes failing tests after UI changes (for example a renamed button or id) |

```
specs/tokokita-chat.md     Test plan (written by the planner, reviewed by a human)
tests/seed.spec.ts         Starting point for every agent: opens an empty chat
tests/*.spec.ts            Generated tests (live and mocked)
.claude/agents/            The 3 agent definitions (prompt + allowed tools)
.mcp.json                  Playwright MCP server the agents use to drive the browser
playwright.config.ts       baseURL from .env, reporters, trace / screenshot / video
.env                       BASE_URL of the chatbot (git-ignored)
```

## Capabilities
- **Covers the chat page end to end:** sending in Bahasa and English, typing indicator, Enter vs Shift+Enter, empty message, 2000-character limit, no double send while waiting, multi-turn history, handoff banner, HTML shown as text, error handling.
- **AI-safe assertions:** the bot's reply text changes every run, so tests check structure (a reply appears, is not empty, the typing indicator is gone), never the exact words.
- **Two kinds of tests:**
  - **Live** tests use the real bot (Claude Haiku) for true end-to-end checks.
  - **Mocked** tests (`error-mocked.spec.ts`, `handoff-mocked.spec.ts`) use `page.route` to fake `POST /chat`, so error and handoff behaviour is tested deterministically and at no cost.
- **Request checks:** the multi-turn test verifies the page sends earlier turns in `history`.
- **AI-assisted maintenance:** the healer agent can repair broken locators; every heal is reviewed as a code change.
- **Debugging evidence:** screenshot, video and trace for every failed test.
- **Reports:** HTML report (plus console output).

### Known flaky tests
`handoff-id.spec.ts` and `handoff-en.spec.ts` use the real bot and pass only when the AI decides to hand over to a human. An occasional failure is a **bot quality** signal (check the handoff rate in the evals), not a UI bug. `handoff-mocked.spec.ts` always covers the banner itself.

## Set up
**Prerequisites:** Node.js 20.6 or newer, the chatbot repo with `uv` and an `ANTHROPIC_API_KEY`, and (for the agents) Claude Code.

1. Start the chatbot (keep this terminal open):
```bash
cd ../ai-support-bot-evals
uv sync
uv run uvicorn app.api:app        # http://localhost:8000
```
2. Install this project:
```bash
cd tokokita-playwright-ai
npm ci
npx playwright install chromium
echo "BASE_URL=http://localhost:8000" > .env
```
3. Check the setup:
```bash
npx playwright test tests/seed.spec.ts
```

## How to run
| What | Command |
|---|---|
| All tests | `npx playwright test` |
| One file | `npx playwright test tests/handoff-mocked.spec.ts` |
| Only mocked tests (no API cost) | `npx playwright test mocked` |
| By test name | `npx playwright test -g "handoff"` |
| See the browser | `npx playwright test --headed` |
| Interactive UI mode | `npx playwright test --ui` |
| More workers | `npx playwright test --workers=4` |

### Using the agents (Claude Code)
Start `claude` in this folder, check `/mcp` shows `playwright-test` connected, then:
```
Use the playwright-test-planner agent to ... Save it as specs/<name>.md
Use the playwright-test-generator agent to generate tests for all scenarios in specs/<name>.md
Use the playwright-test-healer agent to fix the failing tests.
```
Always review the plan before generating, and review the diff after healing.

## How to generate the report
After a run, the HTML report is in `playwright-report/`:
```bash
npx playwright show-report
```
For a failed test, open it in the report and click **Trace** to see every step, the DOM, network calls and console, or run:
```bash
npx playwright show-trace test-results/<test-folder>/trace.zip
```
