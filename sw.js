/* 라운딩 내기·정산 계산기 — 최소 Service Worker (홈 화면 앱/PWA용)
 * - HTML·내비게이션 요청: network-first (업데이트가 빨리 보임, 오프라인이면 캐시 폴백)
 * - 아이콘·매니페스트 등 정적 자산: cache-first
 * - activate 시 이전 버전 캐시 정리
 */
const CACHE_VERSION = "golf-settlement-v1";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png"
];

function cachePut(request, response) {
  try {
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.put(request, response);
    }).catch(function () {});
  } catch (err) {}
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return Promise.all(
        CORE_ASSETS.map(function (url) {
          return cache.add(url).catch(function () {
            /* 개별 자산 캐시 실패로 설치 전체가 막히지는 않게 */
          });
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (key) { return key !== CACHE_VERSION; }).map(function (key) {
          return caches.delete(key);
        })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  const request = event.request;
  if (request.method !== "GET") return;

  let url;
  try {
    url = new URL(request.url);
  } catch (err) {
    return;
  }
  if (url.origin !== self.location.origin) return;

  const accept = request.headers.get("accept") || "";
  const isHTML = request.mode === "navigate" || accept.indexOf("text/html") !== -1;
  const isStatic = /\/icons\//.test(url.pathname) || /\.(png|svg|ico|webmanifest|json)$/i.test(url.pathname);

  if (isHTML) {
    /* network-first: 새 HTML을 먼저 받아 캐시에 넣고, 실패하면 캐시에서 */
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) cachePut(request, response.clone());
        return response;
      }).catch(function () {
        return caches.match(request).then(function (hit) {
          return hit || caches.match("./index.html");
        }).then(function (hit) {
          return hit || caches.match("./");
        }).then(function (hit) {
          return hit || new Response("오프라인 상태입니다. 인터넷에 연결한 뒤 다시 열어 주세요.", {
            status: 503,
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
        });
      })
    );
    return;
  }

  if (isStatic) {
    /* cache-first: 아이콘·매니페스트는 캐시에서 바로, 없으면 받아서 캐시 */
    event.respondWith(
      caches.match(request).then(function (hit) {
        if (hit) return hit;
        return fetch(request).then(function (response) {
          if (response && response.ok) cachePut(request, response.clone());
          return response;
        });
      })
    );
    return;
  }

  /* 그 외 같은 출처 GET도 cache-first + 네트워크 보충 */
  event.respondWith(
    caches.match(request).then(function (hit) {
      if (hit) return hit;
      return fetch(request).then(function (response) {
        if (response && response.ok) cachePut(request, response.clone());
        return response;
      });
    })
  );
});
