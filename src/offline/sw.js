/*
 * 通信がないときも 開けるようにする。
 *
 * - 入れるとき: この版の ファイルを ぜんぶ まとめて しまう
 * - 開くとき: 通信があれば 新しい index.html、なければ（3秒 待っても 来なければ）しまってあるもの
 * - ほかのファイル: 名前に 中身の番号が 入っているので、しまってあるものを そのまま使う
 *
 * 新しい版が 来ても、開いている画面が なくなるまで 入れかえない（skipWaiting しない）。
 * 遊んでいる とちゅうで 古いファイルが 消えないようにするため。
 */
const VERSION = '__VERSION__';
const FILES = __FILES__;
// 同じ住所に ほかのゲーム（つりすごろく など）の しまい場所も あるので、自分の分だけ さわる
const PREFIX = 'wakuwaku-typing-';
const CACHE = PREFIX + VERSION;
const PAGE = new URL('./', self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(new URL(f, PAGE), { cache: 'reload' }))))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) => Promise.all(names.filter((n) => n.startsWith(PREFIX) && n !== CACHE).map((n) => caches.delete(n))))
  );
});

async function openPage(request) {
  const saved = await caches.match(PAGE, { cacheName: CACHE });
  if (!saved) return fetch(request);
  const late = new Promise((resolve) => setTimeout(resolve, 3000, saved));
  const fresh = fetch(request).then((res) => (res.ok ? res : saved), () => saved);
  return Promise.race([fresh, late]);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  // ログインや ポイントの通信（よその住所）には かかわらない
  if (request.method !== 'GET' || !request.url.startsWith(PAGE)) return;
  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
    return;
  }
  event.respondWith(
    caches.match(request, { cacheName: CACHE, ignoreSearch: true }).then((saved) => saved ?? fetch(request))
  );
});
