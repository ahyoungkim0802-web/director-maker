/* 원장 메이커 서비스 워커 — 홈 화면에서 열어도 바로 뜨고, 비행기 모드에서도 열립니다. */
const CACHE = "director-maker-v4";
const ASSETS = [
  "./",
  "./index.html",
  "./blueprint.js",
  "./manifest.webmanifest",
  "./fonts/Galmuri11-subset.woff",
  "./assets/lv1.png",
  "./assets/lv2.png",
  "./assets/lv3.png",
  "./assets/lv4.png",
  "./assets/lv5.png",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(ASSETS.map((u) => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  // 화면(문서)은 네트워크 우선 → 최신 내용, 실패하면 저장본
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put("./index.html", copy)).catch(() => {});
        return res;
      }).catch(() => caches.match("./index.html").then((r) => r || caches.match("./")))
    );
    return;
  }

  // 나머지: 저장본 우선, 없으면 네트워크 (다른 출처는 그대로 통과)
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  e.respondWith(
    caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res && res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
      }
      return res;
    }).catch(() => hit))
  );
});
