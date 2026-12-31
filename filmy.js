// Cloudflare: filmy i nagrania w kawałkach (206). Bez tego iPhone/Safari nie odtworzy wideo i nie da się przewijać.
// Działa dla /film/* i strony głównej (przeniesienie na www), reszta idzie prosto z plików.

// Zaszyfrowane zdjęcia do kartek (/zdjecie/*). Kreator szyfruje zdjęcie, zanim je wyśle; klucz jest tylko w linku kartki,
// więc tu leżą nieczytelne dane. Znikają same po 60 dniach. Dodawanie i usuwanie tylko z hasłem (sekret KREATOR_HASLO).
// Krótkie filmy do „żywych obrazków” (/zdjecie/?film) idą tą samą drogą: do 12 MB, znikają po roku.
const DNI = 60, MAKS = 2 * 1024 * 1024, DNI_FILM = 365, MAKS_FILM = 12 * 1024 * 1024;
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, POST, DELETE", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
const odp = (status, dane) => new Response(JSON.stringify(dane), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const skrot = async (t) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)));
async function hasloOk(request, env) {
  const [a, b] = await Promise.all([skrot(request.headers.get("Authorization") || ""), skrot("Bearer " + encodeURIComponent(env.KREATOR_HASLO))]);
  let r = 0; for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
  return r === 0;
}
async function zdjecie(request, env, id, film) {
  const dni = film ? DNI_FILM : DNI, maks = film ? MAKS_FILM : MAKS;
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (!env.ZDJECIA) return odp(503, { blad: "schowek wyłączony" });
  const dobreId = /^[\w-]{22}$/.test(id);
  if (request.method === "GET") {
    const dane = dobreId && await env.ZDJECIA.get(id, "arrayBuffer");
    return dane ? new Response(dane, { headers: { ...CORS, "Content-Type": "application/octet-stream" } }) : odp(404, { blad: "brak zdjęcia" });
  }
  if (request.method !== "POST" && request.method !== "DELETE") return odp(405, { blad: "zła metoda" });
  if (!env.KREATOR_HASLO || env.KREATOR_HASLO.length < 16) return odp(503, { blad: "brak hasła" });
  if (!await hasloOk(request, env)) return odp(401, { blad: "złe hasło" });
  if (request.method === "DELETE") {
    if (!dobreId) return odp(400, { blad: "zły adres" });
    await env.ZDJECIA.delete(id); return odp(200, { ok: true });
  }
  if (id) return odp(400, { blad: "zły adres" });
  if (Number(request.headers.get("Content-Length")) > maks) return odp(413, { blad: "za duże" });
  const dane = await request.arrayBuffer();
  if (dane.byteLength < 29 || dane.byteLength > maks) return odp(413, { blad: "zły rozmiar" });
  const nowe = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  await env.ZDJECIA.put(nowe, dane, { expirationTtl: dni * 86400 });
  return odp(200, { id: nowe, dni });
}

// Głos dziecka do „laurki, która ożywa” (/glos/*). Nagranie jest szyfrowane w przeglądarce, klucz jest tylko w kodzie QR na kartce.
// Dodawanie bez hasła (nagrywa pani albo rodzic), dlatego: małe pliki, tylko z naszej strony, limity na dobę, znika po 60 dniach.
// Dzienna pula zapisów Cloudflare jest wspólna z kartkami ze zdjęciem, więc głosy biorą najwyżej 700 z 1000.
const MAKS_GLOS = 200 * 1024, GLOS_IP = 90, GLOS_DZIEN = 700;
async function licz(klucz, ile) {
  const adres = new Request("https://licznik.invalid/" + klucz), pam = globalThis.caches && caches.default;
  if (!pam) return true;
  const jest = await pam.match(adres), n = jest ? Number(await jest.text()) || 0 : 0;
  if (n >= ile) return false;
  await pam.put(adres, new Response(String(n + 1), { headers: { "Cache-Control": "max-age=90000" } }));
  return true;
}
const hex = (t) => [...t].map((b) => b.toString(16).padStart(2, "0")).join("");
async function glos(request, env, id) {
  const H = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" };
  const o = (status, dane) => new Response(JSON.stringify(dane), { status, headers: { ...H, "Content-Type": "application/json" } });
  if (!env.ZDJECIA) return o(503, { blad: "schowek wyłączony" });
  const dobreId = /^[\w-]{16}$/.test(id);
  if (request.method === "GET") {
    const dane = dobreId && await env.ZDJECIA.get("g:" + id, "arrayBuffer");
    return dane ? new Response(dane, { headers: { ...H, "Content-Type": "application/octet-stream" } }) : o(404, { blad: "brak nagrania" });
  }
  if (request.method !== "POST" && request.method !== "DELETE") return o(405, { blad: "zła metoda" });
  if (request.headers.get("Origin") !== new URL(request.url).origin) return o(403, { blad: "zła strona" });
  const kasuj = request.headers.get("X-Kasuj") || "";
  if (!/^[\w-]{22}$/.test(kasuj)) return o(400, { blad: "brak klucza kasowania" });
  const kh = hex(await skrot(kasuj));
  if (request.method === "DELETE") {
    if (!dobreId) return o(400, { blad: "zły adres" });
    const { value, metadata } = await env.ZDJECIA.getWithMetadata("g:" + id, "arrayBuffer");
    if (!value) return o(200, { ok: true });
    if (!metadata || metadata.kh !== kh) return o(403, { blad: "zły klucz" });
    await env.ZDJECIA.delete("g:" + id); return o(200, { ok: true });
  }
  if (id) return o(400, { blad: "zły adres" });
  if (Number(request.headers.get("Content-Length")) > MAKS_GLOS) return o(413, { blad: "za duże" });
  const dane = await request.arrayBuffer();
  if (dane.byteLength < 600 || dane.byteLength > MAKS_GLOS) return o(413, { blad: "zły rozmiar" });
  const dzis = new Date().toISOString().slice(0, 10), ip = hex(await skrot(dzis + (request.headers.get("CF-Connecting-IP") || ""))).slice(0, 24);
  if (!await licz(dzis + "/ip/" + ip, GLOS_IP) || !await licz(dzis + "/razem", GLOS_DZIEN)) return o(429, { blad: "limit na dziś" });
  const nowe = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(12)))).replace(/\+/g, "-").replace(/\//g, "_");
  await env.ZDJECIA.put("g:" + nowe, dane, { expirationTtl: DNI * 86400, metadata: { kh } });
  return o(200, { id: nowe, dni: DNI });
}

export default {
  async fetch(request, env) {
    // Adres bez www zawsze przenosi na www (jeden adres dla Google i linków).
    const url = new URL(request.url);
    if (url.hostname === "zyczeniazimieniem.pl") {
      url.hostname = "www.zyczeniazimieniem.pl"; url.protocol = "https:";
      return Response.redirect(url.href, 301);
    }
    if (url.pathname.startsWith("/zdjecie/")) return zdjecie(request, env, url.pathname.slice(9), url.searchParams.has("film"));
    if (url.pathname.startsWith("/glos/")) return glos(request, env, url.pathname.slice(6));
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
