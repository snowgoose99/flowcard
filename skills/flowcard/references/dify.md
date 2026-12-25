# Dify Workflow Reference

This reference summarizes how FlowCard statically parses Dify DSL workflow exports (`.yml` / `.yaml`).

## Expected Structure

Dify workflow exports typically contain:

- `app.name`, `app.description`, `app.mode`
- `version`: DSL schema version
- `workflow.graph.nodes`: Array of node definitions (`id`, `type`, `data.type`, `data.title`, and node-specific fields)
- `workflow.graph.edges`: Array of directed edges (`id`, `source`, `target`, `sourceHandle`)

Pure annotation nodes (`custom-note`, `note`) are excluded from the execution graph.

## Recognized Node Types

- **Entry / Trigger**: `start`, `trigger` (extracts declared `variables`)
- **LLM / AI**: `llm`, `parameter-extractor`, `agent` (extracts `model.provider`, `model.name`, prompt metadata)
- **Branching / Routing**: `if-else`, `question-classifier` (extracts branch handles such as `true`, `false`, or class handles)
- **Loops / Iteration**: `iteration`, `loop`
- **External Calls / Tools**: `http-request`, `tool` (extracts HTTP method, redacted URL, auth mode, tool provider)
- **Code & Transforms**: `code`, `template-transform`, `variable-aggregator`, `variable-assigner` (extracts language and output keys; code is never executed)
- **Knowledge / RAG**: `knowledge-retrieval`, `document-extractor` (extracts dataset IDs and retrieval mode)
- **Output / Exit**: `end`, `answer` (extracts declared output variables)

## Error Handling Inspection

FlowCard inspects `data.error_strategy` and `data.retry_config` where present. If absent, the report flags error handling for manual verification.

## Unknown Fields

Any runtime details not present in the YAML export (e.g., workspace environment variable values, live model quotas, dataset contents, or deployment topology) are marked as `Unknown` or listed under items requiring manual verification.
