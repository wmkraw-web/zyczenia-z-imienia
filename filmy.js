// Cloudflare: filmy i nagrania w kawałkach (206). Bez tego iPhone/Safari nie odtworzy wideo i nie da się przewijać.
// Działa tylko dla /film/*, reszta strony idzie prosto z plików.
export default {
  async fetch(request, env) {
    const range = request.headers.get("Range");
    const h = new Headers(request.headers);
    h.delete("Range"); h.delete("If-Range");
    if (range) { h.delete("If-None-Match"); h.delete("If-Modified-Since"); }
    const res = await env.ASSETS.fetch(new Request(request.url, { method: request.method, headers: h }));
    const out = new Headers(res.headers);
    out.set("Accept-Ranges", "bytes");
    const m = range && /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    const ifRange = request.headers.get("If-Range");
    if (request.method !== "GET" || res.status !== 200 || !m || (!m[1] && !m[2]) || (ifRange && ifRange !== res.headers.get("ETag")))
      return new Response(res.body, { status: res.status, headers: out });
    const buf = await res.arrayBuffer(), size = buf.byteLength;
    let a = m[1] ? Number(m[1]) : Math.max(0, size - Number(m[2]));
    const b = m[1] && m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
    out.delete("Content-Encoding");
    if (a >= size || a > b) {
      out.set("Content-Range", `bytes */${size}`); out.delete("Content-Length");
      return new Response(null, { status: 416, headers: out });
    }
    out.set("Content-Range", `bytes ${a}-${b}/${size}`);
    out.set("Content-Length", String(b - a + 1));
    return new Response(new Uint8Array(buf, a, b - a + 1), { status: 206, headers: out });
  },
};
