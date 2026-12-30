// PackPrecision: Athena service worker
// Copyright (C) 2026 Seth Nagy, N.C. Cooperative Extension. snagy@ncsu.edu
//
// This program is free software: you can redistribute it and/or modify it under the terms of
// the GNU General Public License as published by the Free Software Foundation, either version 3
// of the License, or (at your option) any later version.
//
// This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY;
// without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.
// See the GNU General Public License for more details.
//
// You should have received a copy of the GNU General Public License along with this program
// (LICENSE.txt). If not, see <https://www.gnu.org/licenses/>.
//
// Not covered by this license: the NC State name and logo, third-party libraries loaded from
// CDNs (each keeps its own license), and third-party data.

// Service worker for athena.html only — registered with an explicit scope of "./athena.html" so it
// never takes control of the other standalone tools in this repo (atlas.html has its own atlas-sw.js).
// It makes the page itself and the exact, version-pinned CDN libraries it loads available offline,
// so Athena still opens (and its share links still restore) in a field with no signal.
//
// Deliberately NOT cached: WebODM "/api/" requests (auth tokens, project/task lists, orthomosaic
// tiles — must always be live), basemap tiles (Esri/Google/Bing/OSM — unbounded in size, and
// those providers' terms don't allow bulk caching), and raw lidar/DEM downloads (tens of MB per
// field). Athena keeps the finished terrain grid for each field in IndexedDB instead.

const CACHE_NAME = "packprecision-athena-v2";
const PAGE_URL = "./athena.html";
// Keep in sync with the <script>/<link> tags and LAZY_LIBS in athena.html. Versions are pinned, so
// these files never change and can be served cache-first.
const LIB_URLS = [
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css",
  "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js",
  "https://unpkg.com/@turf/turf@6.5.0/turf.min.js",
  "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js",
  "https://cdn.jsdelivr.net/npm/lz-string@1.5.0/libs/lz-string.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  "https://unpkg.com/shp-write@0.3.2/shpwrite.js",
  "https://unpkg.com/jszip@3.10.1/dist/jszip.min.js",
  // Terrain tools (GeoTIFF reader, reprojection, lidar decoder)
  "https://cdn.jsdelivr.net/npm/geotiff@2.1.3/dist-browser/geotiff.js",
  "https://cdn.jsdelivr.net/npm/proj4@2.12.1/dist/proj4.js",
  "https://cdn.jsdelivr.net/npm/laz-perf@0.0.7/lib/worker/laz-perf.js",
  "https://cdn.jsdelivr.net/npm/laz-perf@0.0.7/lib/worker/laz-perf.wasm"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.all(
        // mode:"cors" so the cached copies are full (non-opaque) responses — the page loads these
        // with crossorigin + integrity attributes, which an opaque response would fail.
        [PAGE_URL].concat(LIB_URLS).map(url =>
          cache.add(new Request(url, {mode: url.startsWith("http") ? "cors" : "same-origin"}))
            .catch(err => console.warn("[athena-sw] precache failed:", url, err)))
      ))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("packprecision-athena-") && k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;

  // The page: network-first so updates show up as soon as there's signal, falling back to the
  // cached copy offline. Stored under one key (no query) so old ?d= links still open offline.
  if (req.mode === "navigate") {
    const key = new URL(PAGE_URL, self.registration.scope).href;
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(key, copy)); }
          return res;
        })
        .catch(() => caches.match(key))
    );
    return;
  }

  // Pinned libraries: cache-first. Everything else (tiles, WebODM API, links) passes straight through.
  if (LIB_URLS.includes(req.url)) {
    event.respondWith(
      caches.match(req.url).then(hit => hit || fetch(req).then(res => {
        if (res.ok && res.type !== "opaque") { const copy = res.clone(); caches.open(CACHE_NAME).then(c => c.put(req.url, copy)); }
        return res;
      }))
    );
  }
});
