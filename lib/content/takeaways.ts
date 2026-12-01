// 把「重點摘要」框放在文章 H1 正下方：在 MDX 內文第一個 H1 之後插入 <KeyTakeaways />。
// 沒有 H1 時放在最前面。
export const TAKEAWAYS_TAG = '<KeyTakeaways />'

export function withTakeaways(body: string): string {
  const m = body.match(/^# .*$/m)
  if (!m || m.index === undefined) return `${TAKEAWAYS_TAG}\n\n${body}`
  const end = m.index + m[0].length
  return `${body.slice(0, end)}\n\n${TAKEAWAYS_TAG}\n${body.slice(end)}`
}
