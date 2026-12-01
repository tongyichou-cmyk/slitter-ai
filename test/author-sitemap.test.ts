import { describe, it, expect } from 'vitest'
import path from 'path'
import { createRegistry } from '@/lib/content/registry'
import { buildSitemap } from '@/lib/sitemap'
import { buildArticleSchema } from '@/lib/schema'

const registry = createRegistry(path.join(__dirname, '..', 'content'))
const AUTHOR = { 'zh-TW': '周彤奕', en: 'Dan Chou' } as const

// 只有作者逐篇審定過（網站文案有定稿）的文章具名
const REVIEWED = {
  'zh-TW': ['slitter-knife-materials', 'knife-regrinding', 'slitting-defects', 'stripper-rings', 'slitting-line-changeover', 'arbor-spacers', 'lightweight-spacers', 'slitting-machine', 'slitting-process'],
  en: ['slitting-machine', 'slitting-defects'],
} as const

describe.each(['zh-TW', 'en'] as const)('作者（%s）', locale => {
  const pages = registry.listPages(locale).filter(p => p.body)
  it('只有審定過的文章具名作者，其餘不具名', () => {
    const named = pages.filter(p => p.author).map(p => p.path.split('/').pop()).sort()
    expect(named).toEqual([...REVIEWED[locale]].sort())
    for (const p of pages.filter(p => p.author)) expect(p.author, p.path).toBe(AUTHOR[locale])
  })
})

describe('Article schema 作者', () => {
  const base = { locale: 'zh-TW' as const, title: 't', description: 'd', path: '/wiki/x', publishedAt: '2026-04-15', updatedAt: '2026-12-01' }
  it('有作者時是 Person，任職於公司', () => {
    const s = buildArticleSchema({ ...base, author: '周彤奕' }) as any
    expect(s.author['@type']).toBe('Person')
    expect(s.author.name).toBe('周彤奕')
    expect(s.author.worksFor['@type']).toBe('Organization')
  })
  it('沒有作者時維持公司', () => {
    expect((buildArticleSchema(base) as any).author['@type']).toBe('Organization')
  })
})

describe('sitemap x-default', () => {
  it('有英文版的頁面都帶 x-default，指向英文', () => {
    for (const e of buildSitemap(registry)) {
      const l = e.alternates.languages
      if (l.en) expect(l['x-default']).toBe(l.en)
    }
  })
})
