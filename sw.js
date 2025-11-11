// Service Worker for School Management PWA - FIXED VERSION

const CACHE_NAME = 'sekolahku-pwa-v3';
const urlsToCache = [
  './',
  './index.html',
  './login.html',
  './admin-dashboard.html',
  './teacher-dashboard.html', 
  './student-dashboard.html',
  './css/style.css',
  './js/app.js',
  './js/auth.js',
  './js/admin.js',
  './js/teacher.js',
  './js/student.js',
  './js/simulator.js',
  './manifest.json'
];

// Install event
self.addEventListener('install', event => {
  console.log('🔄 Service Worker installing...');
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('✅ Opened cache');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        console.log('✅ All resources cached successfully');
        return self.skipWaiting();
      })
      .catch(error => {
        console.error('❌ Cache installation failed:', error);
      })
  );
});

// Activate event
self.addEventListener('activate', event => {
  console.log('🔄 Service Worker activating...');
  
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      console.log('✅ Service Worker activated');
      return self.clients.claim();
    })
  );
});

// Fetch event - FIXED to prevent caching issues
self.addEventListener('fetch', event => {
  // Skip non-GET requests and browser-sync
  if (event.request.method !== 'GET' || 
      event.request.url.includes('browser-sync') ||
      event.request.url.includes('chrome-extension')) {
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Return cached version
        if (response) {
          return response;
        }

        // Clone the request
        const fetchRequest = event.request.clone();

        return fetch(fetchRequest)
          .then(response => {
            // Check if valid response
            if (!response || response.status !== 200 || response.type !== 'basic') {
              return response;
            }

            // Clone the response
            const responseToCache = response.clone();

            caches.open(CACHE_NAME)
              .then(cache => {
                cache.put(event.request, responseToCache);
              });

            return response;
          })
          .catch(error => {
            console.error('❌ Fetch failed:', error);
            // You can return a custom offline page here
          });
      })
  );
});