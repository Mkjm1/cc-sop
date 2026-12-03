// يرسل تنبيه تيليجرام لمهام المدير الخاصة عند حلول وقتها (توقيت أبوجا UTC+1)
const admin=require('./node_modules/firebase-admin');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SA))});
const db=admin.firestore(),ZOFF=36e5;
const due=x=>{const[y,m,d]=x.date.split('-').map(Number),[h,mi]=(x.time||'12:00').split(':').map(Number);return Date.UTC(y,m-1,d,h,mi)-ZOFF};
async function tg(text){const r=await fetch(`https://api.telegram.org/bot${process.env.TG_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:process.env.TG_CHAT,text})});if(!r.ok)throw new Error('telegram '+r.status+' '+await r.text())}
(async()=>{
  const q=await db.collection('cc-sop').where('k','==','mine').get();
  const parts=[];q.forEach(d=>parts[d.data().i]=d.data().j);
  if(!parts.length||parts.some(x=>x===undefined)){console.log('no data');return}
  const mine=JSON.parse(parts.join(''));
  const ref=db.collection('cc-sop-alerts').doc('sent'),snap=await ref.get(),sent=new Set(snap.exists?snap.data().ids:[]);
  const now=Date.now(),hit=mine.filter(x=>!x.done&&x.date&&due(x)<=now&&now-due(x)<6*36e5&&!sent.has(`${x.id}|${x.date}|${x.time}`));
  for(const x of hit){await tg(`⏰ ${x.title}\n${x.date} ${x.time}${x.notes?'\n'+x.notes:''}`);sent.add(`${x.id}|${x.date}|${x.time}`)}
  if(hit.length)await ref.set({ids:[...sent].slice(-500)});
  console.log('sent',hit.length);
})().catch(e=>{console.error(e);process.exit(1)});
