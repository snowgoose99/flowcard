import { WorkflowPreset } from '../types/workflow'
import { parseDifyWorkflow } from './difyParser'
import { parseN8nWorkflow } from './n8nParser'

export type ParseWorkflowResult =
  | { ok: true; workflow: WorkflowPreset }
  | { ok: false; error: string }

const SUPPORTED_EXT_RE = /\.(ya?ml|json)$/i

/**
 * 统一工作流文件解析入口（纯本地离线，带完整防呆异常兜底）
 */
export function parseWorkflowFile(
  fileName: string,
  rawContent: string,
): ParseWorkflowResult {
  if (!SUPPORTED_EXT_RE.test(fileName)) {
    return {
      ok: false,
      error: `不支持的文件格式（${fileName}），请上传 Dify (.yml/.yaml) 或 n8n (.json) 配置文件`,
    }
  }

  if (!rawContent || !rawContent.trim()) {
    return {
      ok: false,
      error: `文件内容为空（${fileName}），无法解析工作流结构`,
    }
  }

  const isJsonExt = /\.json$/i.test(fileName)

  try {
    if (isJsonExt) {
      return {
        ok: true,
        workflow: parseN8nWorkflow(fileName, rawContent),
      }
    }
    return {
      ok: true,
      workflow: parseDifyWorkflow(fileName, rawContent),
    }
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : '未识别到有效的 Dify 或 n8n 节点结构'
    return {
      ok: false,
      error: message,
    }
  }
}
