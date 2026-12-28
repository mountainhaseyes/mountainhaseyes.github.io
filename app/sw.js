/* Mountain Has Eyes app: saves the app and the public pages it reads, so it opens without a signal. */
const V='mhe-app-1',DATA='mhe-data';
const SHELL=['./','geo.js','manifest.webmanifest','icon-180.png','icon-192.png'];
const G='alpine bonsall borrego boulevard campo crest cuyamaca descanso fallbrook hidden-meadows jacumba jamul julian lakeside pala-pauma palomar pine-valley potrero rainbow ramona san-dieguito spring-valley sweetwater tecate twin-oaks valle-de-oro valley-center warner-springs'.split(' ');
const PAGES=['../index.html','../bess/index.html','../records/index.html','../maps/san-diego-county/projects.js','../groups/index.html',...G.map(g=>'../groups/'+g+'.html')];
async function keep(req,res){const h=new Headers(res.headers);h.set('x-mhe-saved',String(Date.now()));h.delete('content-encoding');h.delete('content-length');const c=await caches.open(DATA);await c.put(req,new Response(await res.blob(),{status:200,headers:h}))}
self.addEventListener('install',e=>e.waitUntil((async()=>{await (await caches.open(V)).addAll(SHELL);self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V&&k!==DATA&&k.startsWith('mhe-'))await caches.delete(k);await self.clients.claim();
 await Promise.allSettled(PAGES.map(async p=>{const u=new URL(p,self.registration.scope).href,r=await fetch(u,{cache:'no-cache'});if(r.ok)await keep(u,r)}))})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;const scope=new URL(self.registration.scope).pathname;
 if(u.pathname.startsWith(scope)){if(u.pathname.includes('/cal/'))return;
  e.respondWith((async()=>{const c=await caches.open(V),key=r.mode==='navigate'?'./':r,hit=await c.match(key);const net=fetch(r.url,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(key,x.clone());return x});if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net})());return}
 if(r.mode==='navigate'||!/\.(html|js)$/.test(u.pathname))return;
 e.respondWith((async()=>{const c=await caches.open(DATA);try{const x=await Promise.race([fetch(r.url,{cache:'no-cache'}),new Promise((_,n)=>setTimeout(()=>n(Error('slow')),8000))]);if(x.ok)e.waitUntil(keep(r.url,x.clone()));return x}catch(err){const hit=await c.match(r.url);if(hit)return hit;throw err}})())});
