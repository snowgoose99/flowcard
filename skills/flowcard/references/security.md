# FlowCard Security & Untrusted Input Model

All workflow files are treated as **untrusted input**.

## Core Safety Guarantees

1. **No Execution**: FlowCard never executes embedded code nodes (Python, JavaScript, shell commands), template expressions, or LLM prompts.
2. **No Network Activity**: The bundled script never connects to URLs, webhooks, or APIs found inside a workflow.
3. **Prompt Injection Resistance**: Text inside node titles, prompts, or comments is treated strictly as data. Potential prompt-injection phrases are flagged as `Informational` findings rather than followed as instructions.
4. **Safe Parsing Limits**:
   - Maximum input size: 5 MB
   - Maximum object nesting depth: 64
   - YAML safe schema (`JSON_SCHEMA`) with anchor/alias expansion limits to mitigate YAML bomb inputs
5. **Output Safety**:
   - Output paths are validated to prevent path traversal and overwriting the source workflow file.
   - All detected sensitive values are replaced with `[REDACTED]` across reports, diagrams, JSON output, and error messages.

## Static Security Check Scope

FlowCard checks for common patterns including:

- Plaintext API keys (`sk-...`, `AIza...`, `ghp_...`, `github_pat_...`, `AKIA...`)
- Plaintext Bearer tokens and JWTs
- Hardcoded passwords, access tokens, and secret keys in sensitive fields
- Embedded credentials in URLs (`https://user:pass@...`)
- Sensitive URL query parameters (`api_key`, `token`, `secret`, `password`, etc.)
- Hardcoded chat/notification webhook URLs (Feishu, DingTalk, WeCom, Slack, Discord)
- Internal/private IP and localhost endpoints
- Plaintext phone numbers and non-example email addresses

Environment variable references (`{{env.*}}`, `${VAR}`, `$env.*`, `process.env.*`), template variables, and common placeholders (`YOUR_API_KEY`, `example.com`) are filtered where detectable.

## Limitations

Static checks are heuristic and cannot guarantee detection of all secrets, custom token formats, or business-logic vulnerabilities. Always perform a manual security review before publishing or deploying workflows.
