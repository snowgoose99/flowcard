# n8n Workflow Reference

This reference summarizes how FlowCard statically parses n8n workflow JSON exports (`.json`).

## Expected Structure

n8n workflow exports typically contain:

- `name`: Workflow title
- `nodes`: Array of node objects (`id`, `name`, `type`, `parameters`, `credentials`, optional `onError` / `continueOnFail` / `retryOnFail`)
- `connections`: Adjacency map keyed by source node `name`, organized by port (`main`, `ai_*`) and output branch index
- `settings`: Optional workflow-level settings (e.g., `errorWorkflow`)

Sticky note nodes (`*stickyNote*`) are excluded from the execution graph.

## Recognized Node Categories

- **Entry / Trigger**: `*trigger*`, `webhook`, `cron`, `start`, `*poller*`
- **LLM / AI**: `*openAi*`, `*lmChat*`, `*llm*`, `*anthropic*`, `*gemini*`, `*ollama*`, `*agent*`, `*chain*`
- **Branching / Loops**: `if`, `switch`, `filter`, `merge`, `splitInBatches`
- **Code / Scripts**: `code`, `function`, `functionItem`, `executeCommand` (never executed by FlowCard)
- **Knowledge / Retrieval**: `*vectorStore*`, `*retriever*`, `*embeddings*`, `*document*`
- **Output**: `respondToWebhook`, `noOp`, `set`, `*output*`
- **HTTP & Integrations**: `httpRequest`, Slack, Feishu/Lark, DingTalk, Discord, Telegram, Email/Gmail, Notion, Postgres, MySQL, and custom actions

## Error Handling Inspection

FlowCard checks node-level `onError`, `continueOnFail`, `retryOnFail`, and workflow-level `settings.errorWorkflow`. Missing settings are reported as advisory items for manual verification.

## Unknown Fields

n8n exports do not include stored credential secrets, runtime environment variables, or execution history. These are never fabricated and are marked as requiring manual verification.
