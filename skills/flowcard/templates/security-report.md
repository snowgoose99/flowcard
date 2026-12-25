# Workflow Static Security Report

- **Workflow Name**: `<workflow-name>`
- **Platform**: `<Dify | n8n>`
- **Source File**: `<file-name>`
- **Scan Mode**: Local static analysis (all sensitive values replaced with `[REDACTED]`)

## Findings Summary and Details

- **High**: 0 | **Medium**: 0 | **Low**: 0 | **Informational**: 0

### 1. `[Severity]` `<Finding Title>`
- **Node**: `<node-title>` (`<node-id>`)
- **Field**: `<field-path>`
- **Redacted Value**: `[REDACTED]`
- **Description**: `<description>`
- **Remediation**: `<remediation>`

## Recommended Environment Variables

```env
EXAMPLE_API_KEY=<SET_IN_RUNTIME_ENV>
```

## Limitations

Static security checks cannot guarantee detection of all vulnerabilities or secret formats and do not validate live credentials.
