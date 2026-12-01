import { notFound } from 'next/navigation'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { setRequestLocale } from 'next-intl/server'
import { locales, isLocale, type Locale } from '@/lib/i18n'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer'
import Script from 'next/script'
import { Playfair_Display, Source_Serif_4, Inter, IBM_Plex_Mono } from 'next/font/google'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
})

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-ui',
  display: 'swap',
})

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-mono',
  display: 'swap',
})

const GA_ID = process.env.NEXT_PUBLIC_GA_ID ?? ''

// 只接受 en 與 zh-TW；其他第一層路徑（例如 /foo.txt）直接 404，不會進到頁面而出錯
export const dynamicParams = false

export function generateStaticParams() {
  return locales.map(locale => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode
  params: { locale: Locale }
}) {
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  // 只把客戶端元件需要的文字送到瀏覽器，避免另一語系或其他頁面的文字出現在頁面原始碼
  const { calculator, materials } = await getMessages()
  const messages = { calculator, materials }

  return (
    <html lang={locale}>
      <body className={`${playfair.variable} ${sourceSerif.variable} ${inter.variable} ${ibmPlexMono.variable} min-h-screen flex flex-col bg-[#F7F3EE] text-[#1A1512]`}>
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">{`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', '${GA_ID}');
            `}</Script>
          </>
        )}
        <NextIntlClientProvider messages={messages}>
          <Navigation locale={locale} />
          <main className="flex-1">{children}</main>
          <Footer locale={locale} />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
