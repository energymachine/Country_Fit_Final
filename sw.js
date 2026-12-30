/* Country Fit: notifications (none are sent at present) */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil(self.registration.showNotification('Country Fit', {body: 'Tap to see your progress.', icon: 'img/icon-192.png', tag: 'punch-in'})));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('./#attendance')); });
