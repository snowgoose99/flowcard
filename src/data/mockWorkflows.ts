import { WorkflowPreset } from '../types/workflow'

export const MOCK_WORKFLOWS: WorkflowPreset[] = [
  {
    id: 'dify-ticket-triage',
    platform: 'Dify',
    shortTitle: 'Dify · 跨境客诉分流流',
    fullTitle: '跨境电商客诉智能识别与分级告警流',
    subtitle: 'Shopify / Zendesk 工单自动情绪研判、高优告警与多语言安抚归档',
    fileName: 'dify-crossborder-ticket-triage.yml',
    version: 'DSL v0.1.5',
    canvasWidth: 888,
    canvasHeight: 376,
    nodeWidth: 248,
    nodeHeight: 144,
    nodes: [
      {
        id: 'dify-trigger',
        category: 'trigger',
        categoryLabel: '触发器',
        title: '工单入口 · Webhook',
        metaBadge: 'POST',
        x: 0,
        y: 8,
        summaryLines: [
          { prefix: '监听端点', value: '/v1/hooks/zendesk-ticket' },
          { prefix: '入参字段', value: 'order_id, locale, message' },
        ],
      },
      {
        id: 'dify-llm',
        category: 'llm',
        categoryLabel: 'LLM',
        title: '意图与情绪识别',
        metaBadge: 'gpt-4o-mini',
        x: 320,
        y: 8,
        summaryLines: [
          { prefix: '模型配置', value: 'gpt-4o-mini · JSON Mode' },
          {
            prefix: 'API Key',
            value: 'sk-proj-8f92aK3mX9qL2vR7nB4pW1cZ',
            sensitive: {
              riskId: 'risk-dify-llm-key',
              rawValue: 'sk-proj-8f92...W1cZ',
              sanitizedValue: '{{OPENAI_API_KEY}}',
              label: 'OpenAI 密钥',
            },
          },
        ],
      },
      {
        id: 'dify-cond',
        category: 'condition',
        categoryLabel: '条件分支',
        title: '优先级路由判断',
        metaBadge: 'IF / ELSE',
        x: 640,
        y: 8,
        summaryLines: [
          { prefix: '高优规则', value: 'sentiment == "angry"' },
          { prefix: '金额阈值', value: 'order_amount >= $200' },
        ],
      },
      {
        id: 'dify-http',
        category: 'http',
        categoryLabel: 'HTTP',
        title: '高优告警推送',
        metaBadge: 'Webhook',
        x: 320,
        y: 224,
        summaryLines: [
          {
            prefix: '目标地址',
            value: 'https://10.24.8.15:8443/internal/feishu/alert',
            sensitive: {
              riskId: 'risk-dify-internal-url',
              rawValue: '10.24.8.15:8443/internal/...',
              sanitizedValue: '{{INTERNAL_WEBHOOK_URL}}',
              label: '内网地址',
            },
          },
          { prefix: '超时策略', value: 'timeout 3000ms · retry 2' },
        ],
      },
      {
        id: 'dify-output',
        category: 'output',
        categoryLabel: '输出',
        title: '多语言回复与归档',
        metaBadge: 'Reply',
        x: 640,
        y: 224,
        summaryLines: [
          { prefix: '输出格式', value: 'Zendesk Macro + 标签回写' },
          { prefix: '支持语种', value: 'EN / DE / JP / ES 自动对齐' },
        ],
      },
    ],
    edges: [
      {
        id: 'e-dify-1',
        from: 'dify-trigger',
        to: 'dify-llm',
        fromAnchor: 'right',
        toAnchor: 'left',
      },
      {
        id: 'e-dify-2',
        from: 'dify-llm',
        to: 'dify-cond',
        fromAnchor: 'right',
        toAnchor: 'left',
      },
      {
        id: 'e-dify-3',
        from: 'dify-cond',
        to: 'dify-http',
        fromAnchor: 'bottom',
        toAnchor: 'top',
        label: '高优投诉',
        tone: 'alert',
      },
      {
        id: 'e-dify-4',
        from: 'dify-cond',
        to: 'dify-output',
        fromAnchor: 'bottom',
        toAnchor: 'top',
        label: '常规工单',
        dashed: true,
      },
      {
        id: 'e-dify-5',
        from: 'dify-http',
        to: 'dify-output',
        fromAnchor: 'right',
        toAnchor: 'left',
        label: '已告警',
      },
    ],
    risks: [
      {
        id: 'risk-dify-llm-key',
        nodeId: 'dify-llm',
        nodeLabel: 'LLM',
        category: 'api_key',
        severity: 'high',
        title: '硬编码 API Key',
        detail: '节点凭证字段中直接明文写入了 OpenAI Project API Key，外发分享将导致额度盗刷。',
        rawPreview: 'sk-proj-8f92aK3mX9qL2vR7nB4pW1cZ',
        rawValue: 'sk-proj-8f92aK3mX9qL2vR7nB4pW1cZ',
        sanitizedPlaceholder: '{{REDACTED_API_KEY}}',
        envVarName: 'OPENAI_API_KEY',
        suggestion: '迁移至 Dify 环境变量或密钥托管服务，通过 {{OPENAI_API_KEY}} 引用。',
      },
      {
        id: 'risk-dify-internal-url',
        nodeId: 'dify-http',
        nodeLabel: 'HTTP',
        category: 'internal_url',
        severity: 'medium',
        title: '内网 Webhook',
        detail: '暴露了私有网段 IP（10.24.8.15:8443）与内部路径，存在内网拓扑泄露风险。',
        rawPreview: 'https://10.24.8.15:8443/internal/feishu/alert',
        rawValue: 'https://10.24.8.15:8443/internal/feishu/alert',
        sanitizedPlaceholder: '{{REDACTED_INTERNAL_URL}}',
        envVarName: 'INTERNAL_WEBHOOK_URL',
        suggestion: '对外交付文档与架构海报时隐藏内网 IP 与端口，改用环境变量占位。',
      },
    ],
    rawContent: `app:
  name: 跨境电商客诉智能识别与分级告警流
  description: Shopify / Zendesk 工单自动情绪研判、高优告警与多语言安抚归档
  mode: workflow
version: 0.1.5
workflow:
  graph:
    nodes:
      - id: dify-trigger
        data:
          type: start
          title: 工单入口 · Webhook
          variables:
            - variable: order_id
            - variable: locale
            - variable: message
      - id: dify-llm
        data:
          type: llm
          title: 意图与情绪识别
          model:
            provider: openai
            name: gpt-4o-mini
          api_key: "sk-proj-8f92aK3mX9qL2vR7nB4pW1cZ"
      - id: dify-cond
        data:
          type: if-else
          title: 优先级路由判断
      - id: dify-http
        data:
          type: http-request
          title: 高优告警推送
          method: POST
          url: "https://10.24.8.15:8443/internal/feishu/alert"
      - id: dify-output
        data:
          type: end
          title: 多语言回复与归档
    edges:
      - id: e-dify-1
        source: dify-trigger
        target: dify-llm
      - id: e-dify-2
        source: dify-llm
        target: dify-cond
      - id: e-dify-3
        source: dify-cond
        target: dify-http
      - id: e-dify-4
        source: dify-cond
        target: dify-output
      - id: e-dify-5
        source: dify-http
        target: dify-output
`,
  },
  {
    id: 'n8n-competitor-watch',
    platform: 'n8n',
    shortTitle: 'n8n · 每日竞品监控流',
    fullTitle: '每日竞品定价与权益变动自动巡检流',
    subtitle: '定时抓取核心竞品定价页，利用大模型提取结构化 Diff 并投递飞书日报',
    fileName: 'n8n-daily-competitor-watch.json',
    version: 'n8n v1.74',
    canvasWidth: 800,
    canvasHeight: 376,
    nodeWidth: 252,
    nodeHeight: 144,
    nodes: [
      {
        id: 'n8n-trigger',
        category: 'trigger',
        categoryLabel: '触发器',
        title: '定时调度 · Cron',
        metaBadge: '08:30',
        x: 0,
        y: 8,
        summaryLines: [
          { prefix: '调度周期', value: '30 8 * * 1-5 (Asia/Shanghai)' },
          { prefix: '监控清单', value: '4 个核心 SaaS 竞品定价页' },
        ],
      },
      {
        id: 'n8n-http',
        category: 'http',
        categoryLabel: 'HTTP',
        title: '抓取竞品定价页',
        metaBadge: 'GET',
        x: 336,
        y: 8,
        summaryLines: [
          { prefix: '代理采集', value: 'GET /v2/render?wait=networkidle' },
          {
            prefix: '鉴权头',
            value: 'Bearer n8n_live_token_94c8e1a7f3b2',
            sensitive: {
              riskId: 'risk-n8n-bearer-token',
              rawValue: 'Bearer n8n_live_94c8...',
              sanitizedValue: 'Bearer {{SCRAPER_TOKEN}}',
              label: 'Bearer Token',
            },
          },
        ],
      },
      {
        id: 'n8n-llm',
        category: 'llm',
        categoryLabel: 'LLM',
        title: '变更对比与摘要',
        metaBadge: 'claude-3.5',
        x: 212,
        y: 224,
        summaryLines: [
          { prefix: '模型引擎', value: 'claude-3-5-sonnet · 4K ctx' },
          { prefix: '分析目标', value: '价格梯度 / 套餐权益 / 促销标语' },
        ],
      },
      {
        id: 'n8n-output',
        category: 'output',
        categoryLabel: '输出',
        title: '飞书群日报推送',
        metaBadge: 'Card',
        x: 548,
        y: 224,
        summaryLines: [
          { prefix: '投递频道', value: '#product-intel · 交互卡片' },
          { prefix: '静默策略', value: '无变动时仅记录日志不打扰' },
        ],
      },
    ],
    edges: [
      {
        id: 'e-n8n-1',
        from: 'n8n-trigger',
        to: 'n8n-http',
        fromAnchor: 'right',
        toAnchor: 'left',
        label: '定时触发',
      },
      {
        id: 'e-n8n-2',
        from: 'n8n-http',
        to: 'n8n-llm',
        fromAnchor: 'bottom',
        toAnchor: 'top',
        label: '清洗后快照',
      },
      {
        id: 'e-n8n-3',
        from: 'n8n-llm',
        to: 'n8n-output',
        fromAnchor: 'right',
        toAnchor: 'left',
        label: '结构化 Diff',
      },
    ],
    risks: [
      {
        id: 'risk-n8n-bearer-token',
        nodeId: 'n8n-http',
        nodeLabel: 'HTTP',
        category: 'api_key',
        severity: 'high',
        title: '明文 Bearer Token',
        detail: 'HTTP Request 节点 Header 中硬编码了采集服务生产令牌 n8n_live_token_94c8...。',
        rawPreview: 'Bearer n8n_live_token_94c8e1a7f3b2',
        rawValue: 'Bearer n8n_live_token_94c8e1a7f3b2',
        sanitizedPlaceholder: 'Bearer {{REDACTED_API_KEY}}',
        envVarName: 'SCRAPER_TOKEN',
        suggestion: '在 n8n Credentials 中配置 Header Auth，并移除 JSON 导出文件中的硬编码令牌。',
      },
    ],
    rawContent: JSON.stringify(
      {
        name: '每日竞品定价与权益变动自动巡检流',
        nodes: [
          {
            id: 'n8n-trigger',
            name: '定时调度 · Cron',
            type: 'n8n-nodes-base.scheduleTrigger',
            parameters: { rule: { interval: [{ field: 'cronExpression', expression: '30 8 * * 1-5' }] } },
          },
          {
            id: 'n8n-http',
            name: '抓取竞品定价页',
            type: 'n8n-nodes-base.httpRequest',
            parameters: {
              method: 'GET',
              url: 'https://scraper.vendor.io/v2/render?wait=networkidle',
              headerParameters: {
                parameters: [{ name: 'Authorization', value: 'Bearer n8n_live_token_94c8e1a7f3b2' }],
              },
            },
          },
          {
            id: 'n8n-llm',
            name: '变更对比与摘要',
            type: '@n8n/n8n-nodes-langchain.lmChatAnthropic',
            parameters: { model: 'claude-3-5-sonnet' },
          },
          {
            id: 'n8n-output',
            name: '飞书群日报推送',
            type: 'n8n-nodes-base.respondToWebhook',
            parameters: { channel: '#product-intel' },
          },
        ],
        connections: {
          '定时调度 · Cron': { main: [[{ node: '抓取竞品定价页', type: 'main', index: 0 }]] },
          '抓取竞品定价页': { main: [[{ node: '变更对比与摘要', type: 'main', index: 0 }]] },
          '变更对比与摘要': { main: [[{ node: '飞书群日报推送', type: 'main', index: 0 }]] },
        },
      },
      null,
      2,
    ),
  },
]
