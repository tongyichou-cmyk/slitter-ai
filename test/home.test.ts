import { describe, it, expect } from 'vitest'
import path from 'path'
import { createRegistry } from '@/lib/content/registry'
import { QUICK_LINKS, TOPIC_GROUPS } from '@/lib/home'
import en from '@/messages/en.json'
import zh from '@/messages/zh-TW.json'

const registry = createRegistry(path.join(__dirname, '..', 'content'))

describe.each(['en', 'zh-TW'] as const)('首頁分組（%s）', locale => {
  const wiki = registry.listPages(locale).filter(p => p.section === 'wiki').map(p => p.path)
  const grouped = TOPIC_GROUPS.flatMap(g => g.paths)

  it('每篇知識庫文章剛好出現在一組', () => {
    expect([...grouped].sort()).toEqual([...wiki].sort())
    expect(new Set(grouped).size).toBe(grouped.length)
  })

  it('快速入口都連到存在的頁面', () => {
    for (const q of QUICK_LINKS) expect(registry.getPage(locale, q.path), q.path).not.toBeNull()
  })
})

describe('首頁文字', () => {
  it.each([['en', en], ['zh-TW', zh]] as const)('%s 有每個入口與分組的文字', (_, m) => {
    const home = m.home as Record<string, string>
    for (const q of QUICK_LINKS) {
      expect(home[`quick_${q.key}_title`]).toBeTruthy()
      expect(home[`quick_${q.key}_desc`]).toBeTruthy()
    }
    for (const g of TOPIC_GROUPS) expect(home[`group_${g.key}`]).toBeTruthy()
    expect(home.quickHeading).toBeTruthy()
  })
})
