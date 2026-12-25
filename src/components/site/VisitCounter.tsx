/**
 * Visitor counting (Vercel Web Analytics), loaded from our own address.
 *
 * Only the page's path is sent. Query strings are dropped (sign-in codes, search
 * words), and private ids (share cards, certificates) are replaced with [id].
 * The script answers 404 and nothing is counted until Web Analytics is switched
 * on for the project in Vercel.
 */
export function countedUrl(url: string): string {
  const { origin, pathname } = new URL(url)
  return origin + pathname.replace(/^\/(share|cert)\/[^/]+/, '/$1/[id]')
}

const setup = `window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
window.va('beforeSend',function(e){return Object.assign({},e,{url:(${countedUrl.toString()})(e.url)})});`

export default function VisitCounter() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: setup }} />
      <script defer src="/_vercel/insights/script.js" />
    </>
  )
}
