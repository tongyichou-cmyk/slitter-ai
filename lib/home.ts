// 首頁的快速入口與文章分組。文字放在 messages/<locale>.json 的 home.*，這裡只放結構。

export type QuickLink = { key: 'clearance' | 'defects' | 'selection'; path: string }

export const QUICK_LINKS: QuickLink[] = [
  { key: 'clearance', path: '/tools/clearance-calculator' },
  { key: 'defects', path: '/wiki/slitting-defects' },
  { key: 'selection', path: '/wiki/slitting-machine-selection' },
]

export type TopicGroup = { key: 'machine' | 'knife' | 'arbor'; paths: string[] }

// 每篇知識庫文章只能出現在一組；新增文章時要加進來，測試會檢查。
export const TOPIC_GROUPS: TopicGroup[] = [
  {
    key: 'machine',
    paths: ['/wiki/slitting-machine', '/wiki/slitting-machine-selection', '/wiki/slitting-process'],
  },
  {
    key: 'knife',
    paths: [
      '/wiki/slitter-knife',
      '/wiki/slitter-knife-materials',
      '/wiki/knife-regrinding',
      '/wiki/slitting-clearance',
      '/wiki/slitting-defects',
    ],
  },
  {
    key: 'arbor',
    paths: [
      '/wiki/arbor-spacers',
      '/wiki/lightweight-spacers',
      '/wiki/stripper-rings',
      '/wiki/hydraulic-nut',
      '/wiki/tooling-installation',
    ],
  },
]
