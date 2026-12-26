/* يعمل دون اتصال: الشبكة أولًا، ثم النسخة المحفوظة. */
var C='tajriba-bde22c85';
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','../basira/icon-261127-192.png']);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('tajriba-')===0&&x!==C;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(function(r){if(r.ok){var x=r.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(e.request,x);}));}return r;}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(m){return m||Response.error();});}));});
