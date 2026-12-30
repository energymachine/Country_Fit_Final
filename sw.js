/* Country Fit: shows the punch-in reminder */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => e.waitUntil(self.registration.showNotification('Time to punch in!', {body: 'Reached Country Fit? Tap to mark your attendance.', icon: 'img/icon-192.png', tag: 'punch-in'})));
self.addEventListener('notificationclick', (e) => { e.notification.close(); e.waitUntil(self.clients.openWindow('./punch?home=1')); });
