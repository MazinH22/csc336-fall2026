// This service worker caches the application icons and manifest. Database requests are not cached because nutrition and workout information needs to remain current.

// Identifies the current version of the FuelTrack cache.
const CACHE_NAME = "fueltrack-v1";

// Caches the application icons and manifest during installation.
self.addEventListener("install", event => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache =>
            cache.addAll([
                "/icon.svg",
                "/manifest.json",
                "/icon-180.png",
                "/icon-192.png",
                "/icon-512.png"
            ])
        )
    );

    self.skipWaiting();
});

// Removes older FuelTrack caches when a new version becomes active.
self.addEventListener("activate", event => {
    event.waitUntil(
        caches.keys().then(keys =>
            Promise.all(
                keys
                    .filter(key =>
                        key.startsWith("fueltrack-") &&
                        key !== CACHE_NAME
                    )
                    .map(key => caches.delete(key))
            )
        ).then(() => self.clients.claim())
    );
});

// Handles supported asset requests without caching personal tracking data.
self.addEventListener("fetch", event => {
    const url = new URL(event.request.url);

    if (
        event.request.method !== "GET" ||
        url.origin !== self.location.origin ||
        url.pathname.startsWith("/api/")
    ) {
        return;
    }

    if (
        url.pathname.startsWith("/icon") ||
        url.pathname === "/manifest.json"
    ) {
        event.respondWith(
            fetch(event.request).catch(() =>
                caches.match(event.request)
            )
        );
    }
});
