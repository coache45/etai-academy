import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import VisitCounter, { countedUrl } from '@/components/site/VisitCounter'

describe('VisitCounter', () => {
  it.each([
    ['https://academy.etaiworld.ai/guides/what-is-ai', '/guides/what-is-ai'],
    ['https://academy.etaiworld.ai/auth/callback?code=secret#x', '/auth/callback'],
    ['https://academy.etaiworld.ai/share/abc123?utm=1', '/share/[id]'],
    ['https://academy.etaiworld.ai/cert/abc123', '/cert/[id]'],
  ])('%s is counted as %s', (url, path) => {
    expect(countedUrl(url)).toBe('https://academy.etaiworld.ai' + path)
  })

  it('puts a working filter in the page', () => {
    const html = renderToStaticMarkup(<VisitCounter />)
    const code = html.match(/<script>([\s\S]*?)<\/script>/)![1]
    const win: any = {}
    new Function('window', code)(win)
    const [name, filter] = win.vaq[0]
    expect(name).toBe('beforeSend')
    expect(filter({ type: 'pageview', url: 'https://a.test/cert/9?code=1' })).toEqual({
      type: 'pageview',
      url: 'https://a.test/cert/[id]',
    })
  })
})
