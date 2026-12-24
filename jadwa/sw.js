/* يعمل دون اتصال: الشبكة أولًا، ثم النسخة المحفوظة. */
var C='jadwa-2',F=['./','calc.js','doc.js','doc.css','manifest.webmanifest','privacy.html','icon-261127-180.png','icon-261127-192.png','fonts/arabic-400.woff2','fonts/arabic-700.woff2','fonts/latin-400.woff2','fonts/latin-700.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('jadwa-')===0&&x!==C;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(function(r){if(r.ok){var x=r.clone();caches.open(C).then(function(c){c.put(e.request,x);});}return r;}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(m){return m||Response.error();});}));});
