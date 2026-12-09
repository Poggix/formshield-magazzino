self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'FormShield',body:e.data&&e.data.text()}}
  e.waitUntil(Promise.all([
    self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.forEach(c=>c.postMessage({tipo:'push',tag:d.tag||''}))),
    self.registration.showNotification(d.title||'FormShield',{body:d.body||'',tag:d.tag,icon:'icon-512.png',badge:'icon-512.png',data:{url:'./#ordini'}})
  ]));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){c.postMessage('ordini');return c.focus()}}
    return self.clients.openWindow('./');
  }));
});
