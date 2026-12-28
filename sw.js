const CACHE_NAME = "your-goal-tracker-v5";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.json?v=3",
  "./css/styles.css",
  "./js/app.js",
  "./js/panda-tracking.js",
  "./assets/bamboo-forest-bg.jpg",
  "./assets/bamboo.svg",
  "./assets/panda.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

let timerHandle = null;
let lastFiredTimerTag = null;

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  // Network-first for all same-origin assets so updates apply immediately when online
  event.respondWith(
    fetch(event.request)
      .then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then(cached => cached || (event.request.mode === "navigate" ? caches.match("./index.html") : undefined)))
  );
});

function showSwNotification(payload) {
  if (!payload || !payload.title) return Promise.resolve();
  const options = {
    body: payload.body || "",
    icon: "./assets/icon-192.png",
    badge: "./assets/icon-192.png",
    tag: payload.tag || ("ygt-" + Date.now()),
    renotify: Boolean(payload.renotify),
    silent: payload.sound === false,
    vibrate: payload.vibrate === false ? undefined : [200, 100, 200],
    data: { url: "./" }
  };
  return self.registration.showNotification(payload.title, options);
}

self.addEventListener("message", event => {
  const msg = event.data;
  if (!msg || typeof msg !== "object") return;

  if (msg.type === "SCHEDULE_TIMER_NOTIFICATION") {
    if (timerHandle) {
      clearTimeout(timerHandle);
      timerHandle = null;
    }
    const targetTs = Number(msg.targetTimestamp) || 0;
    const delay = Math.max(0, targetTs - Date.now());
    const tag = "timer-" + targetTs;
    if (lastFiredTimerTag === tag) return;

    timerHandle = setTimeout(() => {
      timerHandle = null;
      if (lastFiredTimerTag === tag) return;
      lastFiredTimerTag = tag;
      showSwNotification({
        title: msg.title || "Focus Timer Complete!",
        body: msg.body || "Great work! Your focus session has finished.",
        tag,
        sound: msg.sound,
        vibrate: msg.vibrate
      });
    }, delay);
  } else if (msg.type === "CANCEL_TIMER_NOTIFICATION") {
    if (timerHandle) {
      clearTimeout(timerHandle);
      timerHandle = null;
    }
  } else if (msg.type === "SHOW_NOTIFICATION") {
    if (msg.payload && msg.payload.tag) {
      if (msg.payload.tag.startsWith("timer-") && lastFiredTimerTag === msg.payload.tag) {
        return;
      }
      if (msg.payload.tag.startsWith("timer-")) {
        lastFiredTimerTag = msg.payload.tag;
      }
    }
    event.waitUntil(showSwNotification(msg.payload));
  }
});

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(clientList => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("./");
    })
  );
});
