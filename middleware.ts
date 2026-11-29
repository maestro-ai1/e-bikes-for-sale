import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Markdown for Agents: a public GET page is answered as markdown only when the client asks for
 * "text/markdown". Every other request (browsers, Googlebot, API clients) is untouched; HTML stays the default.
 * Excluded: API routes, admin, order, checkout, thank-you pages, Next internals, files with an extension.
 */
export function middleware(req: NextRequest) {
  const accept = req.headers.get('accept') || '';
  // Browsers and search crawlers never send text/markdown, so this only matches clients that ask for it.
  const wantsMarkdown = /text\/markdown/i.test(accept);
  if (req.method === 'GET' && wantsMarkdown) {
    const url = req.nextUrl.clone();
    url.pathname = '/api/markdown';
    url.search = '';
    url.searchParams.set('path', req.nextUrl.pathname + req.nextUrl.search);
    const headers = new Headers(req.headers);
    headers.set('x-markdown-path', req.nextUrl.pathname + req.nextUrl.search);
    return NextResponse.rewrite(url, { request: { headers } });
  }
  // Pagination: /path?page=N (N >= 2) is answered by the pre-built /pg/N/path page, so the catalogue pages themselves
  // never read the query string and stay static (fast, cacheable). /shop paginates on its own and is left alone.
  const pageParam = req.nextUrl.searchParams.get('page');
  if (req.method === 'GET' && pageParam && /^[0-9]+$/.test(pageParam) && Number(pageParam) >= 2) {
    const p = req.nextUrl.pathname;
    if (p !== '/' && p !== '/shop' && !p.startsWith('/pg/') && !p.startsWith('/blog')) {
      const url = req.nextUrl.clone();
      url.pathname = `/pg/${Number(pageParam)}${p.replace(/[/]$/, '')}`;
      url.search = '';
      return NextResponse.rewrite(url);
    }
  }
  const res = NextResponse.next();
  res.headers.append('Vary', 'Accept');
  return res;
}

export const config = {
  // pages only: skip api, admin, order, checkout, thank-you, _next, .well-known and anything with a file extension
  matcher: ['/((?!api|admin|order|checkout|thank-you|_next|\\.well-known|.*\\..*).*)'],
};
