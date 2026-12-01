import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import { getTranslations } from 'next-intl/server'
import type { Locale } from '@/lib/i18n'
import type { PageEntry } from '@/lib/content/registry'
import type { MaterialKey } from '@/data/slitting'
import { buildArticleSchema } from '@/lib/schema'
import SchemaScript from './SchemaScript'
import Breadcrumb from './Breadcrumb'
import CTA from './CTA'
import AuthorBox from './AuthorBox'
import FAQ from './FAQ'
import KeyTakeaways from './KeyTakeaways'
import { withTakeaways } from '@/lib/content/takeaways'
import { ClearanceTable, BurrTable, Clearance, ClearanceRule, DataStatus, BurrLimit } from './SlittingData'

export default async function ArticleView({ locale, page }: { locale: Locale; page: PageEntry }) {
  const tb = await getTranslations({ locale, namespace: 'breadcrumb' })
  const ta = await getTranslations({ locale, namespace: 'article' })
  const base = `/${locale}`
  const sectionCrumb = page.section === 'guide'
    ? { name: tb('guide'), href: `${base}/guide` }
    : { name: tb('wiki'), href: `${base}/wiki` }

  const components = {
    ClearanceTable: ({ materials }: { materials?: string }) => (
      <ClearanceTable locale={locale} materials={materials?.split(',') as MaterialKey[] | undefined} />
    ),
    BurrTable: () => <BurrTable locale={locale} />,
    DataStatus: () => <DataStatus locale={locale} />,
    BurrLimit,
    ClearanceRule,
    Clearance,
    KeyTakeaways: () => <KeyTakeaways heading={ta('keyTakeaways')} items={page.summary ?? []} />,
    table: (props: React.ComponentProps<'table'>) => (
      <div className="table-wrap"><table {...props} /></div>
    ),
  }

  return (
    <>
      <SchemaScript schemas={[buildArticleSchema({ locale, title: page.title, description: page.description, path: page.path, publishedAt: page.publishedAt, updatedAt: page.updatedAt, author: page.author })]} />

      <article className="max-w-4xl mx-auto px-4 py-12">
        <Breadcrumb
          currentPath={`${base}${page.path}`}
          items={[{ name: tb('home'), href: base }, sectionCrumb, { name: page.title }]}
        />

        <p className="text-xs text-gray-500 font-mono">
          {page.author && <>{ta('author')} <span className="text-gray-700">{page.author}</span> · </>}
          {ta('published')} <time dateTime={page.publishedAt}>{page.publishedAt}</time>
          {(page.author || page.updatedAt !== page.publishedAt) && (
            <> · {ta('updated')} <time dateTime={page.updatedAt}>{page.updatedAt}</time></>
          )}
        </p>

        <div className="mt-6 article-body">
          <MDXRemote
            source={page.summary?.length ? withTakeaways(page.body ?? '') : (page.body ?? '')}
            components={components}
            options={{ mdxOptions: { remarkPlugins: [remarkGfm], rehypePlugins: [rehypeSlug] } }}
          />
        </div>

        {/* 內文已有可見的 FAQ 段落，這裡只輸出結構化資料 */}
        <FAQ items={page.faqs ?? []} heading={ta('faq')} visible={false} />

        <CTA locale={locale} variant="inline" />
        <AuthorBox locale={locale} />
      </article>
    </>
  )
}
