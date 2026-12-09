self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'FormShield',body:e.data&&e.data.text()}}
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    const aperta=cs.some(c=>c.visibilityState==='visible');
    cs.forEach(c=>c.postMessage({tipo:'push',tag:d.tag||''}));
    // con l'app aperta il popup è silenzioso: suona già la cassa dell'app
    return self.registration.showNotification(d.title||'FormShield',{body:d.body||'',tag:d.tag,icon:'icon-512.png',badge:'icon-512.png',silent:aperta,data:{url:'./#ordini'}});
  }));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){if('focus' in c){c.postMessage('ordini');return c.focus()}}
    return self.clients.openWindow('./');
  }));
});
