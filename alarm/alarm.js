// تنبيهات تيليجرام: (1) مهام المدير الخاصة عند وقتها (2) صلاحية الأصناف: قبل يوم، وعند الانتهاء (توقيت أبوجا UTC+1)
const admin=require('./node_modules/firebase-admin');
admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SA))});
const db=admin.firestore(),ZOFF=36e5;
const SECN={cone:'المخروط والكريب والوافل',barista:'الباريستا',pastry:'الحلويات',cocktails:'الكوكتيلات',ice:'الآيس كريم',bakery:'المخبز',clean:'عمال النظافة'};
const due=x=>{const[y,m,d]=x.date.split('-').map(Number),[h,mi]=(x.time||'12:00').split(':').map(Number);return Date.UTC(y,m-1,d,h,mi)-ZOFF};
const dayOf=t=>new Date(t+ZOFF).toISOString().slice(0,10);
async function tg(text){const r=await fetch(`https://api.telegram.org/bot${process.env.TG_TOKEN}/sendMessage`,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({chat_id:process.env.TG_CHAT,text})});if(!r.ok)throw new Error('telegram '+r.status+' '+await r.text())}
async function load(k){const q=await db.collection('cc-sop').where('k','==',k).get();const parts=[];q.forEach(d=>parts[d.data().i]=d.data().j);
  if(!parts.length||parts.some(x=>x===undefined))return null;return JSON.parse(parts.join(''))}
(async()=>{
  const ref=db.collection('cc-sop-alerts').doc('sent'),snap=await ref.get(),sent=new Set(snap.exists?snap.data().ids:[]);
  const now=Date.now(),today=dayOf(now),tomorrow=dayOf(now+864e5);let n=0;
  // 1) المهام الخاصة
  const mine=await load('mine')||[];console.log('now(Abuja)',new Date(now+ZOFF).toISOString(),'| mine tasks:',mine.length,'| pending:',mine.filter(x=>!x.done).map(x=>x.date+' '+x.time).join(', '));
  // مثل الصلاحية: التنبيه على التاريخ فقط (يصل مرة واحدة في يوم المهمة ولو تأخر التشغيل ساعات)
  const back=dayOf(now-2*864e5);
  for(const x of mine.filter(x=>!x.done&&x.tg!==false&&x.date)){
    const stage=x.date<=today&&x.date>=back?'due':(x.date===tomorrow&&x.pre>=1440?'pre':null);if(!stage)continue;
    const key=stage==='due'?`m|${x.id}|${x.date}|${x.time}`:`mp|${x.id}|${x.date}|day`;if(sent.has(key))continue;
    await tg(stage==='due'?`⏰ مهمتك${x.date<today?' (متأخرة)':' اليوم'}: ${x.title}\nالتاريخ: ${x.date}${x.time?' '+x.time:''}${x.notes?'\n'+x.notes:''}`:`⏳ مهمتك غدًا: ${x.title}\nالتاريخ: ${x.date}${x.time?' '+x.time:''}${x.notes?'\n'+x.notes:''}`);sent.add(key);n++}
  // 2) الصلاحية
  const stock=await load('stock')||{};console.log('stock:',Object.keys(stock).map(k=>k+'='+Object.keys(stock[k]||{}).map(n=>n+'@'+(stock[k][n].exp||'-')+'x'+stock[k][n].qty).join(',')).join(' | '));
  for(const sec of Object.keys(stock))for(const name of Object.keys(stock[sec]||{})){const e=stock[sec][name];if(!(e.qty>0)||!e.exp)continue;
    const stage=e.exp<=today?'due':e.exp===tomorrow?'pre':null;if(!stage)continue;
    const key=`e|${sec}|${name}|${e.exp}|${stage}`;if(sent.has(key))continue;
    await tg(stage==='due'?`⚠ انتهت صلاحية: ${name}\nالقسم: ${SECN[sec]||sec}\nالكمية: ${e.qty}\nتاريخ الانتهاء: ${e.exp}`:`⏳ تنتهي صلاحيته غداً: ${name}\nالقسم: ${SECN[sec]||sec}\nالكمية: ${e.qty}\nتاريخ الانتهاء: ${e.exp}`);sent.add(key);n++}
  if(n)await ref.set({ids:[...sent].slice(-1000)});
  console.log('sent',n);
})().catch(e=>{console.error(e);process.exit(1)});
