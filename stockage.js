// Stockage local : tout reste dans le téléphone. Même interface que celle attendue par l'appli.
{
const K='matelas:v1';let st;
try{st=new Map(Object.entries(JSON.parse(localStorage.getItem(K)||'{}')))}catch{st=null}
const L=new Set(),par=k=>k.slice(0,k.lastIndexOf('/')),cp=o=>JSON.parse(JSON.stringify(o));
const save=m=>{localStorage.setItem(K,JSON.stringify(Object.fromEntries(m)));st=m;L.forEach(f=>f())};
const snap=k=>({id:k.slice(k.lastIndexOf('/')+1),exists:st.has(k),data:()=>st.has(k)?cp(st.get(k)):undefined,metadata:{fromCache:false}});
const ecoute=f=>{L.add(f);setTimeout(f);return()=>L.delete(f)};
const doc=k=>({id:k.slice(k.lastIndexOf('/')+1),get:async()=>snap(k),
 set:async v=>{save(new Map(st).set(k,cp(v)))},
 update:async v=>{if(!st.has(k))throw Error('absent');save(new Map(st).set(k,{...st.get(k),...cp(v)}))},
 delete:async()=>{const m=new Map(st);m.delete(k);save(m)},
 onSnapshot:f=>ecoute(()=>f(snap(k))),collection:c=>col(k+'/'+c)});
const col=k=>({doc:i=>doc(k+'/'+(i||Date.now().toString(36)+Math.random().toString(36).slice(2,8))),
 onSnapshot:f=>ecoute(()=>{const docs=[...st.keys()].filter(x=>par(x)===k).map(snap);f({docs,empty:!docs.length,metadata:{fromCache:false}})})});
window.claude={use:async n=>!st?null:n==='db'?{doc,collection:col}:n==='user'?{id:async()=>'moi'}:null};
const valide=o=>{const P='data/users/moi/profil',p=o?.appli==='matelas'&&o.donnees?.[P],n=x=>typeof x==='number'&&isFinite(x)&&x>=0;
 return !!p&&n(p.revenu)&&n(p.epargne)&&n(p.cible)&&Number.isInteger(p.jourPaie)&&p.jourPaie>=1&&p.jourPaie<=31&&Array.isArray(p.charges)&&p.charges.every(c=>c&&n(c.m))&&
 Object.entries(o.donnees).every(([k,t])=>k===P||(k.startsWith(P+'/tx/')&&t&&n(t.m)&&/^\d{4}-\d\d-\d\d$/.test(t.d)&&typeof t.t==='string'))};
window.sauvegarde={
 async exporter(){const d=new Date(),nom=`matelas-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`;
  const f=new File([JSON.stringify({appli:'matelas',version:1,donnees:Object.fromEntries(st)})],nom,{type:'application/json'});
  if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)},
 async lire(f){const o=JSON.parse(await f.text());if(!valide(o))throw Error('format');return o},
 remettre(o){save(new Map(Object.entries(o.donnees)))}};
navigator.storage?.persist?.().catch(()=>{});
// Sur iPhone, Safari et l'appli installée ont des données séparées : on invite à installer avant de remplir.
window.aInstaller=/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches&&!(st&&st.size);
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
}
