// functions/_middleware.js
// Edge Shield:
//  1. Blocks raw repo files, configs, and internal paths.
//  2. Enforces 5-layer anti-index & anti-AI-crawler deterrence on ALL non-production hosts
//     (*.pages.dev, *.dev, *.workers.dev, *.github.io, staging.*, dev.*, preview.*, or non-prod branches).

const BLOCKED_PATH_PATTERNS = [
  /^\/(?:\.git|\.github|\.wrangler|\.env(?:\.[^/]+)?|\.dev\.vars(?:\.[^/]+)?|\.gitignore|\.nojekyll)(?:\/|$)/i,
  /^\/(?:functions|scripts|node_modules)(?:\/|$)/i,
  /^\/(?:README\.md|package\.json|package-lock\.json|wrangler\.json)$/i,
  /\.md$/i,
];

const NON_PROD_DISCOVERY_PATHS = /^\/(?:sitemap(?:-[a-z0-9_-]+)?\.xml|llms(?:-full)?\.txt|rss\.xml|feed(?:\.xml)?)$/i;
const NOINDEX_HEADER_VALUE = 'noindex, nofollow, noarchive, nosnippet, noimageindex, noai, noimageai';
const CRAWLER_UA_PATTERN = /(?:googlebot|google-extended|googleother|bingbot|slurp|duckduckbot|baiduspider|yandexbot|sogou|exabot|facebot|facebookbot|meta-externalagent|meta-externalfetcher|applebot|gptbot|chatgpt-user|oai-searchbot|claudebot|claude-web|anthropic-ai|perplexitybot|ccbot|bytespider|amazonbot|diffbot|cohere-ai|youbot|ahrefsbot|semrushbot|dotbot|mj12bot|petalbot|screaming frog|dataforseobot|omgili|timpibot|webz\.io|Scrapy)/i;

const BLOCK_ALL_ROBOTS_TXT = [
  '# Non-production / preview environment — crawling and indexing prohibited.',
  'User-agent: *',
  'Disallow: /',
  '',
  'User-agent: GPTBot',
  'Disallow: /',
  'User-agent: ClaudeBot',
  'Disallow: /',
  'User-agent: Google-Extended',
  'Disallow: /',
  'User-agent: Googlebot',
  'Disallow: /',
  'User-agent: Bingbot',
  'Disallow: /',
  'User-agent: PerplexityBot',
  'Disallow: /',
  'User-agent: CCBot',
  'Disallow: /',
  'User-agent: Bytespider',
  'Disallow: /',
  '',
].join('\n');

export function isNonProductionHost(hostname = '', env = {}) {
  if (String(env?.ALLOW_PREVIEW_INDEXING || '').trim().toLowerCase() === 'true') return false;
  const h = String(hostname || '').trim().toLowerCase();
  if (!h) return false;
  if (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h.endsWith('.pages.dev') ||
    h.endsWith('.workers.dev') ||
    h.endsWith('.dev') ||
    h.endsWith('.github.io') ||
    h.endsWith('.vercel.app') ||
    h.endsWith('.netlify.app') ||
    h.endsWith('.local') ||
    /^(?:staging|stage|dev|development|preview|test|beta|qa)\./i.test(h)
  ) {
    return true;
  }
  const branch = String(env?.CF_PAGES_BRANCH || '').trim().toLowerCase();
  if (branch && !['main', 'master', 'prod', 'production'].includes(branch)) return true;
  return false;
}

function isBlockedPath(pathname) {
  let decoded = pathname;
  try { decoded = decodeURIComponent(pathname); } catch {}
  return BLOCKED_PATH_PATTERNS.some((re) => re.test(decoded));
}

function applyHeaders(headers, nonProd = false) {
  headers.set('X-Content-Type-Options', 'nosniff');
  if (nonProd) {
    headers.set('X-Robots-Tag', NOINDEX_HEADER_VALUE);
    headers.set('X-Environment-Robots', 'non-production-blocked');
  }
}

async function injectNoIndexMetaHtml(response, headers) {
  const metaTags =
    `<meta name="robots" content="${NOINDEX_HEADER_VALUE}" />` +
    `<meta name="googlebot" content="noindex, nofollow, noarchive, nosnippet" />` +
    `<meta name="bingbot" content="noindex, nofollow" />`;

  if (typeof HTMLRewriter !== 'undefined') {
    const wrapped = new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
    return new HTMLRewriter()
      .on('meta[name="robots" i], meta[name="googlebot" i], meta[name="bingbot" i]', { element(el) { el.remove(); } })
      .on('head', { element(el) { el.prepend(metaTags, { html: true }); } })
      .transform(wrapped);
  }
  const html = await response.text();
  const stripped = html.replace(/<meta\s+[^>]*name=["'](?:robots|googlebot|bingbot)["'][^>]*>/gi, '');
  const injected = /<head[^>]*>/i.test(stripped) ? stripped.replace(/<head[^>]*>/i, (m) => `${m}\n  ${metaTags}`) : `${metaTags}\n${stripped}`;
  headers.delete('Content-Length');
  return new Response(injected, { status: response.status, statusText: response.statusText, headers });
}

export async function onRequest(context) {
  const { request, env } = context;
  let url;
  try { url = new URL(request.url); } catch { url = { pathname: '/', hostname: '', origin: '' }; }
  const nonProd = isNonProductionHost(url.hostname, env);

  if (!url.pathname.startsWith('/api/') && isBlockedPath(url.pathname)) {
    const h = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
    applyHeaders(h, nonProd);
    return new Response('Not Found', { status: 404, headers: h });
  }

  if (nonProd) {
    const lowerPath = url.pathname.toLowerCase();
    if (lowerPath === '/robots.txt') {
      const h = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, max-age=0' });
      applyHeaders(h, true);
      return new Response(BLOCK_ALL_ROBOTS_TXT, { status: 200, headers: h });
    }
    if (NON_PROD_DISCOVERY_PATHS.test(lowerPath)) {
      const h = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, max-age=0' });
      applyHeaders(h, true);
      return new Response('Not Found (Non-Production Environment)', { status: 404, headers: h });
    }
    const ua = request.headers.get('User-Agent') || '';
    if (ua && CRAWLER_UA_PATTERN.test(ua)) {
      const h = new Headers({ 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store, max-age=0' });
      applyHeaders(h, true);
      return new Response('Forbidden: Crawling and indexing are disabled on non-production environments.', { status: 403, headers: h });
    }
  }

  const response = await context.next();
  const newHeaders = new Headers(response.headers);
  applyHeaders(newHeaders, nonProd);

  const ct = String(newHeaders.get('Content-Type') || '').toLowerCase();
  if (nonProd && ct.includes('text/html')) {
    return injectNoIndexMetaHtml(response, newHeaders);
  }
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers: newHeaders });
}
