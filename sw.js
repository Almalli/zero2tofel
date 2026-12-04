/* Zero2Tofel service worker: works offline, always prefers fresh files when online. */
const VER = "z2t-v2";
const SHELL = ["./", "index.html", "css/app.css", "js/app.js", "config.js", "manifest.webmanifest", "icons/icon-192.png",
  "data/days.json", "data/words.json", "data/weeks.json", "data/rules.json", "data/a1.json", "data/practice.json", "data/scores.json", "data/steps.json", "data/reading.json", "audio/index.json"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VER).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VER && k !== "z2t-audio" && k !== "z2t-ext").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function rangeFrom(resp, range) {
  const buf = await resp.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range || "");
  const start = m && m[1] ? +m[1] : 0, end = m && m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), { status: 206, headers: { "Content-Type": "audio/mpeg", "Content-Range": `bytes ${start}-${end}/${buf.byteLength}`, "Content-Length": String(end - start + 1), "Accept-Ranges": "bytes" } });
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) {
    if (/fonts\.(googleapis|gstatic)\.com|cdn\.jsdelivr\.net/.test(url.host)) {
      e.respondWith(caches.open("z2t-ext").then(async c => { const hit = await c.match(req); const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit); return hit || net; }));
    }
    return;
  }
  if (url.pathname.includes("/audio/") && url.pathname.endsWith(".mp3")) {
    e.respondWith(caches.open("z2t-audio").then(async c => {
      const key = url.pathname + url.search; let hit = await c.match(key);
      if (!hit) { const r = await fetch(url.href); if (!r.ok) return r; await c.put(key, r.clone()); hit = r; }
      const range = req.headers.get("range");
      return range ? rangeFrom(hit.clone(), range) : hit;
    }));
    return;
  }
  if (url.pathname.endsWith(".pdf")) return; /* big files: straight from the network */
  e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; })
    .catch(() => caches.match(req).then(h => h || caches.match("index.html"))));
});
