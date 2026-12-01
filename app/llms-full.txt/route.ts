import { buildLlmsFull } from '@/lib/llms'

export const dynamic = 'force-static'

// 常見的 /llms-full.txt 慣例網址：英文全文在前，繁中全文在後
export function GET() {
  const body = `${buildLlmsFull('en')}\n\n===\n\n${buildLlmsFull('zh-TW')}`
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
