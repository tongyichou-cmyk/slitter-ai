import Link from 'next/link'

// 網址不在任何語系底下（例如 /foo.txt）時，由根目錄回 404。根 layout 不輸出 <html>，所以這裡要自己輸出。
export default function RootNotFound() {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#F7F3EE', color: '#1A1512', padding: '48px 16px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '24px' }}>404 — Page not found / 找不到頁面</h1>
        <p style={{ marginTop: '16px' }}>
          <Link href="/en">English</Link> · <Link href="/zh-TW">繁體中文</Link>
        </p>
      </body>
    </html>
  )
}
