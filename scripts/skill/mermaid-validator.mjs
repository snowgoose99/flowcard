import { JSDOM } from 'jsdom'

let mermaidInstance = null

async function getMermaid() {
  if (mermaidInstance) return mermaidInstance

  // 为 Mermaid 官方解析器提供最小浏览器 DOM 环境（仅限开发测试阶段，绝不打包进 Skill）
  const dom = new JSDOM('<!doctype html><html><body><div id="mermaid-root"></div></body></html>', {
    pretendToBeVisual: true,
  })
  globalThis.window = dom.window
  globalThis.document = dom.window.document
  globalThis.DOMParser = dom.window.DOMParser
  globalThis.Element = dom.window.Element
  globalThis.HTMLElement = dom.window.HTMLElement
  globalThis.SVGElement = dom.window.SVGElement
  globalThis.Node = dom.window.Node
  if (!globalThis.navigator) {
    Object.defineProperty(globalThis, 'navigator', {
      value: dom.window.navigator,
      configurable: true,
    })
  }

  const mod = await import('mermaid')
  const mermaid = mod.default ?? mod
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
  })
  mermaidInstance = mermaid
  return mermaid
}

/**
 * 使用官方 Mermaid 解析器验证图表源码（可选尝试 SVG 渲染）
 */
export async function parseWithOfficialMermaid(diagramSource) {
  const mermaid = await getMermaid()
  const parseResult = await mermaid.parse(diagramSource)
  if (!parseResult) {
    throw new Error('Official mermaid.parse() returned falsy result')
  }
  return {
    diagramType: parseResult.diagramType ?? 'flowchart',
    parsed: true,
  }
}
