// 响应助手与路径解析。
//
// 线上这个 Worker 挂在 x-cmd.com/mermaid* 下,收到的路径带着 /mermaid 前缀;
// 本地 wrangler dev 跑在根上,没有前缀。baseOf 按实际路径判断,两种环境共用一套路由表。
export function baseOf(url: URL): string {
  const p = url.pathname;
  return p === '/mermaid' || p.startsWith('/mermaid/') ? '/mermaid' : '';
}

export const HTML_CT = 'text/html; charset=utf-8';
export const TEXT_CT = 'text/plain; charset=utf-8';

export function htmlResponse(body: string, headers: HeadersInit = {}): Response {
  return new Response(body, {
    headers: { 'content-type': HTML_CT, 'cache-control': 'no-store', ...headers },
  });
}

export function textResponse(status: number, msg: string, extra: HeadersInit = {}): Response {
  return new Response(msg + '\n', {
    status,
    headers: { 'content-type': TEXT_CT, 'cache-control': 'no-store', ...extra },
  });
}

export function jsonResponse(body: unknown, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(body), {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, max-age=3600', ...headers },
  });
}

export function errorPage(status: number, msg: string): Response {
  const body = `<!doctype html><html><head><meta charset="utf-8"><title>${status}</title></head>` +
    `<body style="font:15px/1.6 -apple-system,sans-serif;background:#080808;color:#ededed;padding:48px">` +
    `<h1 style="font-size:20px">${status}</h1><p style="color:#bebebe">${msg.replace(/[<>&]/g, '')}</p>` +
    `<p><a style="color:#ededed" href="/mermaid">← x-cmd.com/mermaid</a></p></body></html>`;
  return new Response(body, {
    status,
    headers: { 'content-type': HTML_CT, 'cache-control': 'no-store' },
  });
}
