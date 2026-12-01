import { describe, it, expect } from 'vitest'
import path from 'path'
import { createRegistry } from '@/lib/content/registry'
import { withTakeaways, TAKEAWAYS_TAG } from '@/lib/content/takeaways'

const registry = createRegistry(path.join(__dirname, '..', 'content'))

describe('withTakeaways', () => {
  it('插在第一個 H1 正下方，只插一次', () => {
    const out = withTakeaways('# 標題\n\n內文\n\n# 另一個')
    expect(out.indexOf(TAKEAWAYS_TAG)).toBeGreaterThan(out.indexOf('# 標題'))
    expect(out.indexOf(TAKEAWAYS_TAG)).toBeLessThan(out.indexOf('內文'))
    expect(out.split(TAKEAWAYS_TAG).length).toBe(2)
  })
  it('沒有 H1 時放最前面', () => {
    expect(withTakeaways('內文').startsWith(TAKEAWAYS_TAG)).toBe(true)
  })
  it('不把 ## 當成 H1', () => {
    expect(withTakeaways('## 小節\n內文').startsWith(TAKEAWAYS_TAG)).toBe(true)
  })
})

describe('每篇文章都有重點摘要', () => {
  const zh = registry.listPages('zh-TW').filter(p => p.body !== undefined)
  it.each(zh.map(p => p.path))('%s：中英各 3–5 條且條數相同', p => {
    const z = registry.getPage('zh-TW', p)!.summary ?? []
    const e = registry.getPage('en', p)!.summary ?? []
    expect(z.length).toBeGreaterThanOrEqual(3)
    expect(z.length).toBeLessThanOrEqual(5)
    expect(e.length).toBe(z.length)
    for (const t of [...z, ...e]) expect(t.trim()).not.toBe('')
  })
})
