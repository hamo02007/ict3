/* ذاكرلي ICT — تطبيق مذاكرة الكمبيوتر وتكنولوجيا المعلومات — تانية إعدادي ترم أول */
'use strict';
const QS=window.QUESTIONS||[],LESSONS=window.LESSONS||[],CHECKS=window.CHECKS||{},PR=window.PRACTICAL||{codes:[],templates:[],ex:[],exams:[]};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const AR=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const LBY={};LESSONS.forEach(l=>LBY[l.id]=l);
const QBY={};QS.forEach(q=>QBY[q.id]=q);
const conceptOf=q=>{const l=LBY[q.l];return l&&l.concepts.find(c=>c.id===q.c)};
const KIND={mcq:'اختر',tf:'صح ولا غلط',essay:'مقالي (اختار)',fill:'أكمل'};

/* ---------- state ---------- */
const KEY='ict2_state_v3';
const DEF={profile:null,ai:{prov:'none',key:'',model:'',base:''},points:0,qs:{},cs:{},hist:[],diag:null,done:{},checks:{},ex:{},
  last:{},theme:'auto',perf:false,chat:[],allPos:null,coach:null};
let S;try{S=Object.assign({},DEF,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){S=Object.assign({},DEF)}
let saveT;const save=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}},150)};

/* ---------- profile / personalization ---------- */
const DREAMS=[
 {id:'eng',e:'👷',m:'مهندس',f:'مهندسة',tm:'بشمهندس',tf:'بشمهندسة'},
 {id:'doc',e:'🩺',m:'دكتور',f:'دكتورة',tm:'دكتور',tf:'دكتورة'},
 {id:'dev',e:'💻',m:'مبرمج',f:'مبرمجة',tm:'بشمبرمج',tf:'بشمبرمجة'},
 {id:'off',e:'👮',m:'ظابط',f:'ظابطة',tm:'حضرة الظابط',tf:'حضرة الظابطة'},
 {id:'tea',e:'🧑‍🏫',m:'مدرس',f:'مدرسة',tm:'أستاذ',tf:'أستاذة'},
 {id:'law',e:'⚖️',m:'محامي',f:'محامية',tm:'متر',tf:'أستاذة'},
 {id:'pil',e:'✈️',m:'طيار',f:'طيارة',tm:'كابتن',tf:'كابتن'},
 {id:'sci',e:'🔬',m:'عالم',f:'عالمة',tm:'دكتور',tf:'دكتورة'},
];
const P=()=>S.profile||{name:'صاحبي',g:'m',dream:'eng'};
const fem=()=>P().g==='f';
const G=(m,f)=>fem()?f:m; // gendered word
function title(){const p=P(),d=DREAMS.find(x=>x.id===p.dream);if(!d)return p.name;return (fem()?d.tf:d.tm)+' '+p.name}
const ya=()=>'يا '+title();

/* ---------- points & grades ---------- */
const LEVELS=[[0,'مبتدئ','🌱'],[300,'بيسخّن','🔥'],[1000,'شاطر','📘'],[2500,'متمكن','🚀'],[5000,'متفوق','🏅'],[9000,'أسطورة','👑']];
function level(){let L=LEVELS[0],i=0;LEVELS.forEach((x,k)=>{if(S.points>=x[0]){L=x;i=k}});const nx=LEVELS[i+1];
  return {name:L[1],e:L[2],next:nx?nx[0]:null,from:L[0],pct:nx?Math.round((S.points-L[0])/(nx[0]-L[0])*100):100}}
function grade(p){if(p>=90)return{t:'ممتاز',e:'🏆',c:'g'};if(p>=80)return{t:'جيد جدًا',e:'🌟',c:'g'};if(p>=65)return{t:'جيد',e:'👍',c:'b'};if(p>=50)return{t:'مقبول',e:'🙂',c:'o'};return{t:'محتاج مذاكرة',e:'💪',c:'r'}}
function addPts(n,silent){S.points=Math.max(0,S.points+n);save();updateSide();if(!silent&&n>0)toast('+'+AR(n)+' نقطة ✨')}

/* ---------- tracking ---------- */
function track(q,ok){const r=S.qs[q.id]||(S.qs[q.id]={s:0,r:0,w:0});r.s++;ok?r.r++:r.w++;
  const ck=q.l+'.'+q.c,c=S.cs[ck]||(S.cs[ck]={r:0,w:0});ok?c.r++:c.w++;save()}
function mastery(ck){const c=S.cs[ck];if(!c||c.r+c.w===0)return null;return c.r/(c.r+c.w)}
function weakConcepts(){const out=[];LESSONS.forEach(l=>l.concepts.forEach(c=>{const ck=l.id+'.'+c.id,m=mastery(ck);if(m!==null&&m<.7)out.push({l,c,ck,m})}));return out.sort((a,b)=>a.m-b.m)}
function lessonMastery(lid){let r=0,w=0;Object.entries(S.cs).forEach(([k,v])=>{if(k.startsWith(lid+'.')){r+=v.r;w+=v.w}});return r+w?Math.round(r/(r+w)*100):null}

/* ---------- UI helpers ---------- */
let toastT;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove('on'),1900)}
function sheet(html,onMount){const bg=document.createElement('div');bg.className='sheetbg';bg.innerHTML='<div class="sheet">'+html+'</div>';
  bg.addEventListener('click',e=>{if(e.target===bg)bg.remove()});document.body.appendChild(bg);const close=()=>bg.remove();onMount&&onMount(bg.firstChild,close);return close}
function confirmBox(t,sub,ok,yes='أيوه',no='لأ'){sheet(`<div class="t2">${t}</div><p class="sub" style="margin:10px 0 24px">${sub||''}</p><div class="btns"><button class="btn red" id="y">${yes}</button><button class="btn gray" id="n">${no}</button></div>`,
  (el,close)=>{$('#y',el).onclick=()=>{close();ok()};$('#n',el).onclick=close})}
function md(t){t=esc(t);t=t.replace(/```[\w]*\n?([\s\S]*?)```/g,(m,c)=>'<div class="codebox">'+c+'</div>').replace(/`([^`]+)`/g,'<code>$1</code>')
  .replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/^#+\s*(.*)$/gm,'<b>$1</b>').replace(/^\s*[-•*]\s+/gm,'• ').replace(/\n/g,'<br>');return t}
function hl(code,lang){let s=esc(code);
  if(lang==='css'){s=s.replace(/([^{}\n]+)(\{)/g,'<span class="tg">$1</span>$2').replace(/([\w-]+)(\s*:)/g,'<span class="pr">$1</span>$2')}
  else{s=s.replace(/(&lt;\/?)([\w!]+)/g,'$1<span class="tg">$2</span>').replace(/([\w-]+)=(&quot;[^&]*&quot;)/g,'<span class="at">$1</span>=<span class="st">$2</span>')}
  return s}
function ring(p,label,color){return `<div class="ring" style="--p:${p||0};--c:${color||'var(--accent)'}"><div><div><b>${AR(p||0)}٪</b><br><small class="cap">${label||''}</small></div></div></div>`}

/* ---------- router (history-based so Android back works) ---------- */
const TABS=[['home','🏠','الرئيسية'],['learn','📖','الشرح'],['quiz','🎯','الأسئلة'],['lab','💻','العملي'],['coach','🤖','المساعد']];
let cur={tab:'home',view:'home',arg:null},guard=null;
function go(view,arg,opt={}){if(guard&&!guard(view))return;const tab=opt.tab||tabOf(view);const st={tab,view,arg};
  if(opt.replace)history.replaceState(st,'');else history.pushState(st,'');render(st,opt.back)}
function tabOf(v){return ({home:'home',settings:'home',learn:'learn',lesson:'learn',weak:'learn',quiz:'quiz',setup:'quiz',run:'quiz',result:'quiz',lab:'lab',code:'lab',exer:'lab',pexam:'lab',editor:'lab',coach:'coach'})[v]||'home'}
window.addEventListener('popstate',e=>{if(onBack&&onBack()===false){history.pushState(cur,'');return}const st=e.state||{tab:'home',view:'home'};render(st,true)});
let onBack=null;
function render(st,back){cur=st;onBack=null;const m=$('#main');const v=document.createElement('div');v.className='view'+(back?' back':'');m.innerHTML='';m.appendChild(v);m.scrollTop=0;
  (VIEWS[st.view]||VIEWS.home)(v,st.arg);navMark()}
function navMark(){$$('#tabbar button,#side nav button').forEach(b=>b.classList.toggle('on',b.dataset.t===cur.tab))}
function buildNav(){$('#tabbar').innerHTML=TABS.map(t=>`<button data-t="${t[0]}"><span class="ic">${t[1]}</span>${t[2]}</button>`).join('');
  $('#side').innerHTML=`<div class="brand"><div class="logo">💻</div><div><b>ذاكرلي ICT</b><small>تانية إعدادي • ترم أول</small></div></div>
   <nav>${TABS.map(t=>`<button data-t="${t[0]}"><span class="ic">${t[1]}</span>${t[2]}</button>`).join('')}<button data-t="settings"><span class="ic">⚙️</span>الإعدادات</button></nav>
   <button class="me" id="meBox"></button>`;
  $$('#tabbar button,#side nav button').forEach(b=>b.onclick=()=>go(b.dataset.t,null,{tab:b.dataset.t==='settings'?'home':b.dataset.t}));
  $('#meBox').onclick=()=>go('settings');updateSide()}
function updateSide(){const b=$('#meBox');if(!b)return;const L=level();const d=DREAMS.find(x=>x.id===P().dream);
  b.innerHTML=`<div class="av">${d?d.e:'🙂'}</div><div style="text-align:start"><b>${esc(title())}</b><small>${L.e} ${L.name} • ${AR(S.points)} نقطة</small></div>`}
function applyTheme(){const dark=S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.classList.toggle('perf',!!S.perf);
  const m=$('meta[name=theme-color]');m&&m.setAttribute('content',dark?'#000000':'#F2F2F7')}
matchMedia('(prefers-color-scheme: dark)').addEventListener&&matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme);
const VIEWS={};
/* ---------- AI ---------- */
const PROVS={
 none:{n:'من غير مساعد'},
 gemini:{n:'Google Gemini',model:'gemini-2.5-flash',url:'https://aistudio.google.com/apikey'},
 openai:{n:'OpenAI (ChatGPT)',model:'gpt-4o-mini',base:'https://api.openai.com/v1',url:'https://platform.openai.com/api-keys'},
 openrouter:{n:'OpenRouter',model:'openrouter/auto',base:'https://openrouter.ai/api/v1',url:'https://openrouter.ai/keys'},
 groq:{n:'Groq',model:'llama-3.3-70b-versatile',base:'https://api.groq.com/openai/v1',url:'https://console.groq.com/keys'},
 custom:{n:'خدمة متوافقة مع OpenAI',model:'',base:''}
};
const aiOn=()=>S.ai&&S.ai.prov!=='none'&&S.ai.key;
function sysPrompt(){const p=P(),w=weakConcepts().slice(0,6).map(x=>x.l.title+' ← '+x.c.t).join('، ');
  return `إنت "المساعد" جوه تطبيق مذاكرة لمادة الكمبيوتر وتكنولوجيا المعلومات والاتصالات (ICT) للصف التاني الإعدادي، الترم الأول، مصر.
اتكلم بالعامية المصرية دايمًا، بأسلوب صاحب كبير ودود ومشجع، ونادي الطالب "${ya()}" (${fem()?'بنت':'ولد'}، نفسها/نفسه ${fem()?'تبقى':'يبقى'} ${(DREAMS.find(d=>d.id===p.dream)||{})[fem()?'f':'m']||''}).
المنهج: الوحدة ١ (الأنظمة الذكية والمناخ، الأمن السيبراني: الفدية والهندسة الاجتماعية وDDoS، البيانات الضخمة 5Vs وأنواعها، العلاقة بين البيانات الضخمة والذكاء الاصطناعي)، الوحدة ٢ (UX وUI، لغة CSS وطرق إضافتها، مشروع صفحتي الطالب والمدرسة بـ HTML وCSS خارجي، إنشاء موقع بالذكاء الاصطناعي).
قواعد: ردود قصيرة وواضحة (غالبًا أقل من ١٢٠ كلمة)، فكرة واحدة في المرة، اسأل سؤال واحد بس وانتظر الإجابة لما تختبره، استخدم تشبيهات من الحياة المصرية، وما تخرجش عن المنهج إلا لو طلب. الأكواد في \`\`\`.
${w?'نقاط ضعفه الحالية: '+w+'.':'لسه معندوش نقاط ضعف مسجلة.'} نقاطه: ${S.points}.`}
async function aiChat(msgs,maxTok=700){const a=S.ai,pv=PROVS[a.prov];if(!aiOn())throw new Error('مفيش مساعد متوصل');
  const model=a.model||pv.model;const ctl=new AbortController();const tm=setTimeout(()=>ctl.abort(),45000);
  try{
  if(a.prov==='gemini'){
    const body={systemInstruction:{parts:[{text:sysPrompt()}]},contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})),generationConfig:{maxOutputTokens:maxTok,temperature:.7}};
    const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(a.key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:ctl.signal});
    const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));
    return ((j.candidates||[])[0]?.content?.parts||[]).map(p=>p.text||'').join('').trim()||'…';
  }
  const base=(a.base||pv.base||'').replace(/\/$/,'');if(!base)throw new Error('اكتب رابط الخدمة (Base URL)');
  const h={'Content-Type':'application/json','Authorization':'Bearer '+a.key};if(a.prov==='openrouter'){h['HTTP-Referer']='https://github.com';h['X-Title']='ICT Study'}
  const r=await fetch(base+'/chat/completions',{method:'POST',headers:h,signal:ctl.signal,body:JSON.stringify({model,max_tokens:maxTok,temperature:.7,messages:[{role:'system',content:sysPrompt()},...msgs]})});
  const j=await r.json();if(!r.ok)throw new Error((j.error&&(j.error.message||j.error))||('HTTP '+r.status));
  return (j.choices&&j.choices[0].message.content||'').trim()||'…';
  }catch(e){if(e.name==='AbortError')throw new Error('الرد اتأخر أوي، جرّب تاني');throw e}finally{clearTimeout(tm)}}

function aiForm(el,onDone,inOnboarding){const a=Object.assign({},S.ai);
  const draw=()=>{const pv=PROVS[a.prov];el.innerHTML=`
   <div class="choices" style="grid-template-columns:repeat(auto-fill,minmax(150px,1fr))">${Object.entries(PROVS).map(([k,v])=>`<button class="choice ${a.prov===k?'on':''}" data-p="${k}"><span>${{none:'🚫',gemini:'✨',openai:'🟢',openrouter:'🔀',groq:'⚡',custom:'🔧'}[k]}</span><small>${v.n}</small></button>`).join('')}</div>
   ${a.prov==='none'?`<p class="sub">ماشي، التطبيق شغال 100٪ من غير مساعد. وقت ما تحب تضيفه هتلاقيه في الإعدادات.</p>`:`
   <div class="list">
     <label class="row noic"><div class="tx"><b>مفتاح الـ API</b></div><input type="password" id="ak" placeholder="الصق المفتاح هنا" value="${esc(a.key)}" autocomplete="off"></label>
     <label class="row noic"><div class="tx"><b>الموديل</b><small>سيبه فاضي للافتراضي</small></div><input type="text" id="am" placeholder="${esc(pv.model||'اسم الموديل')}" value="${esc(a.model)}" dir="ltr"></label>
     ${a.prov==='custom'||a.prov==='openai'?`<label class="row noic"><div class="tx"><b>Base URL</b></div><input type="text" id="ab" dir="ltr" placeholder="${esc(pv.base||'https://.../v1')}" value="${esc(a.base)}"></label>`:''}
   </div>
   ${pv.url?`<p class="cap" style="margin:10px 6px">تجيب المفتاح منين؟ <span dir="ltr">${pv.url}</span></p>`:''}
   <p class="cap" style="margin:6px">🔒 المفتاح بيتحفظ على جهازك بس، ومش بيتبعت غير للخدمة اللي اخترتها. ما تشاركش التطبيق ومفتاحك جواه.</p>`}
   <div class="btns" style="margin-top:20px">${a.prov!=='none'?`<button class="btn gray" id="atest">جرّب الاتصال</button>`:''}<button class="btn" id="asave">${inOnboarding?'يلا نكمل':'حفظ'}</button></div>
   <p id="amsg" class="small" style="margin-top:12px"></p>`;
   $$('.choice',el).forEach(b=>b.onclick=()=>{a.prov=b.dataset.p;draw()});
   const read=()=>{if($('#ak',el))a.key=$('#ak',el).value.trim();if($('#am',el))a.model=$('#am',el).value.trim();if($('#ab',el))a.base=$('#ab',el).value.trim()};
   $('#asave',el).onclick=()=>{read();if(a.prov!=='none'&&!a.key){$('#amsg',el).textContent='⚠️ محتاج المفتاح الأول، أو اختار "من غير مساعد".';return}S.ai=a;save();onDone&&onDone()};
   const t=$('#atest',el);if(t)t.onclick=async()=>{read();const old=S.ai;S.ai=a;$('#amsg',el).innerHTML='<span class="typing"><i></i><i></i><i></i></span> بجرب...';
     try{const r=await aiChat([{role:'user',content:'قول "تمام" في كلمة واحدة.'}],20);$('#amsg',el).textContent='✅ شغال! الرد: '+r}catch(e){$('#amsg',el).textContent='❌ '+e.message}S.ai=old};
  };draw()}

/* ---------- onboarding ---------- */
function onboarding(done){const p=Object.assign({name:'',g:'',dream:''},S.profile||{});let step=0;
  const ob=document.createElement('div');ob.className='ob';document.body.appendChild(ob);
  const dots=n=>`<div class="dots">${[0,1,2,3,4].map(i=>`<i class="${i===n?'on':''}"></i>`).join('')}</div>`;
  const draw=()=>{let h='';
   if(step===0)h=`<div class="hero">👋</div><div class="lt">أهلًا بيك في ذاكرلي ICT</div><p class="sub" style="font-size:1.15rem;margin:14px 0 28px">هنبدأ بأسئلة نعرف بيها إنت فين، وبعدين أشرحلك بالمصري بس الحاجات اللي محتاجها. من غير رغي.</p><button class="btn wide" id="nx">يلا بينا</button>`;
   if(step===1)h=`<div class="hero">✍️</div><div class="t1">اسمك إيه؟</div><input class="field" id="nm" placeholder="اكتب اسمك الأول" value="${esc(p.name)}" maxlength="20"><div class="choices" style="grid-template-columns:1fr 1fr"><button class="choice ${p.g==='m'?'on':''}" data-g="m"><span>👦</span>ولد</button><button class="choice ${p.g==='f'?'on':''}" data-g="f"><span>👧</span>بنت</button></div><button class="btn wide" id="nx">التالي</button>`;
   if(step===2)h=`<div class="hero">🌟</div><div class="t1">نفسك ${p.g==='f'?'تبقي':'تبقى'} إيه لما ${p.g==='f'?'تكبري':'تكبر'}؟</div><p class="sub">عشان أناديك باللقب اللي يليق بيك 😉</p><div class="choices">${DREAMS.map(d=>`<button class="choice ${p.dream===d.id?'on':''}" data-d="${d.id}"><span>${d.e}</span>${p.g==='f'?d.f:d.m}</button>`).join('')}</div><button class="btn wide" id="nx">التالي</button>`;
   if(step===3){S.profile=Object.assign({},p);h=`<div class="hero">🤖</div><div class="t1">ضيف مساعدك الذكي <span class="badge">اختياري</span></div><p class="sub" style="margin:8px 0 6px">لو عندك مفتاح API، المساعد هيتابع معاك خطوة بخطوة ويشرحلك أي غلطة. لو مش عندك، عادي خالص.</p><div id="aif"></div>`}
   if(step===4){const d=DREAMS.find(x=>x.id===p.dream);h=`<div class="hero">${d?d.e:'🚀'}</div><div class="lt">جاهز ${esc(ya())}؟</div><p class="sub" style="font-size:1.1rem;margin:14px 0 26px">هنبدأ باختبار سريع ٢٤ سؤال (٣ من كل درس) عشان نعرف نقط قوتك وضعفك، وبعدها أشرحلك اللي وقعت فيه بس.</p><div class="btns"><button class="btn" id="go1">ابدأ الاختبار</button><button class="btn gray" id="go2">بعدين، ودّيني للرئيسية</button></div>`}
   ob.innerHTML=`<div class="panel">${h}${dots(step)}</div>`;
   const nx=$('#nx',ob);
   if(step===1){$$('[data-g]',ob).forEach(b=>b.onclick=()=>{p.g=b.dataset.g;p.name=$('#nm',ob).value.trim();draw()});nx.onclick=()=>{p.name=$('#nm',ob).value.trim();if(!p.name)return toast('اكتب اسمك الأول 🙂');if(!p.g)return toast('اختار ولد ولا بنت');step++;draw()}}
   else if(step===2){$$('[data-d]',ob).forEach(b=>b.onclick=()=>{p.dream=b.dataset.d;draw()});nx.onclick=()=>{if(!p.dream)return toast('اختار حلمك');step++;draw()}}
   else if(step===3)aiForm($('#aif',ob),()=>{step++;draw()},true);
   else if(step===4){const fin=d=>{S.profile=p;save();ob.remove();done(d)};$('#go1',ob).onclick=()=>fin(true);$('#go2',ob).onclick=()=>fin(false)}
   else nx.onclick=()=>{step++;draw()};
  };draw()}
/* ---------- question picking (different every time) ---------- */
function poolOf(type,lessons){return QS.filter(q=>(!lessons||lessons.includes(q.l))&&(type==='mcq'?(q.k==='mcq'||q.k==='fill'):q.k===type))}
function pickFrom(pool,n,lastSet){const last=new Set(lastSet||[]);
  const sc=q=>{const r=S.qs[q.id];return (r?r.s*10:0)+(last.has(q.id)?60:0)+Math.random()*12-(r&&r.w>r.r?6:0)};
  const by={};pool.forEach(q=>(by[q.l]=by[q.l]||[]).push(q));Object.values(by).forEach(a=>a.sort((x,y)=>sc(x)-sc(y)));
  const keys=shuffle(Object.keys(by)),out=[];let i=0;while(out.length<n&&keys.some(k=>by[k].length)){const k=keys[i++%keys.length];if(by[k].length)out.push(by[k].shift())}return out}
function pickMix(n,dist,lessons,key){const tot=(dist.tf||0)+(dist.mcq||0)+(dist.essay||0)||1;const want={tf:Math.round(n*(dist.tf||0)/tot),essay:Math.round(n*(dist.essay||0)/tot)};want.mcq=n-want.tf-want.essay;
  let out=[];const last=S.last[key]||[];
  ['tf','mcq','essay'].forEach(t=>{if(want[t]>0)out=out.concat(pickFrom(poolOf(t,lessons),want[t],last))});
  if(out.length<n){const have=new Set(out.map(q=>q.id));out=out.concat(pickFrom(QS.filter(q=>!have.has(q.id)&&(!lessons||lessons.includes(q.l))&&(dist.essay||q.k!=='essay')),n-out.length,last))}
  out=shuffle(out);S.last[key]=out.map(q=>q.id);save();return out}

/* ---------- presenting a question ---------- */
function present(q){if(q.k==='tf')return{opts:['صح ✓','غلط ✗'],ans:q.a?0:1};const o=q.o.map((t,i)=>({t,c:i===0}));const sh=shuffle(o);return{opts:sh.map(x=>x.t),ans:sh.findIndex(x=>x.c)}}
function correctText(q){return q.k==='tf'?(q.a?'صح':'غلط'):q.o[0]}
function explainHTML(q,mine){const c=q.c?conceptOf(q):null;let h=`<div style="margin:6px 0"><b>الإجابة الصح:</b> ${esc(correctText(q))}</div>`;
  if(mine!=null)h+=`<div class="small sub">إجابتك: ${esc(mine)}</div>`;
  if(q.x)h+=`<div style="margin-top:10px">💡 ${esc(q.x)}</div>`;
  if(c){h+=`<div style="margin-top:10px">📌 <b>الفكرة:</b> ${esc(c.one)}</div>`;if(c.trap)h+=`<div class="small" style="margin-top:6px">⚠️ ${esc(c.trap)}</div>`}
  return h}
function qChips(q){const L=LBY[q.l];return `<span class="badge b">${KIND[q.k]||''}</span>${L?` <span class="badge">${L.icon} ${esc(L.title)}</span>`:''}${q.s?` <span class="badge">${esc(q.s)}</span>`:''}`}
const fmtQ=t=>esc(String(t==null?'':t).replace(/&lt;/g,'<').replace(/&gt;/g,'>')).replace(/&lt;(\/?)(b|code)&gt;/g,'\u0001$1$2\u0002').replace(/(&lt;[\s\S]*?&gt;)/g,'<code>$1</code>').replace(/\u0001(\/?)(b|code)\u0002/g,'<$1$2>').replace(/<code><code>/g,'<code>').replace(/<\/code><\/code>/g,'</code>');

/* ---------- runner ---------- */
let LASTRES=null;
function runQuiz(v,cfg){const items=cfg.items;let i=cfg.start||0;const ans=cfg.prev||[];let streak=0,earned=0;
  const finish=(why)=>{onBack=null;guard=null;const right=ans.filter(a=>a.ok).length;const res={title:cfg.title,mode:cfg.mode,total:items.length,answered:ans.length,right,ans,earned,why,date:Date.now(),lessonId:cfg.lessonId};
    if(cfg.mode==='all')S.allPos=ans.length<items.length?{ids:items.map(q=>q.id),i:ans.length,ans:ans.map(a=>({id:a.q.id,ok:a.ok,mine:a.mine}))}:null;
    if(ans.length&&cfg.mode!=='check')S.hist.unshift({t:cfg.title,m:cfg.mode,p:Math.round(right/ans.length*100),n:ans.length,d:Date.now()});S.hist=S.hist.slice(0,60);
    if(cfg.mode==='diag')S.diag={d:Date.now(),p:ans.length?Math.round(right/ans.length*100):0};
    if(cfg.mode==='check'&&cfg.lessonId){S.checks[cfg.lessonId]=Math.max(S.checks[cfg.lessonId]||0,Math.round(right/items.length*100))}
    save();LASTRES=res;cfg.onEnd?cfg.onEnd(res):go('result',null,{replace:true})};
  onBack=()=>{if(!ans.length)return true;confirmBox('عايز تخرج؟','هنحسبلك النتيجة على الأسئلة اللي جاوبتها بس.',()=>finish('stop'),'أيوه، طلّعني','لأ، كمّل');return false};
  const draw=()=>{const q=items[i];const pr=present(q);const tf=q.k==='tf';let done=false;
    v.innerHTML=`<div class="qtop"><button class="iconbtn" id="qx" title="خروج">✕</button><div class="bar"><i style="width:${i/items.length*100}%"></i></div><b class="small">${AR(i+1)} / ${AR(items.length)}</b></div>
     ${cfg.head?`<div class="cap" style="margin:-6px 4px 12px">${cfg.head}</div>`:''}
     <div class="qcard"><div>${qChips(q)}</div><div class="qtext">${fmtQ(q.q)}</div>
      <div class="opts ${tf?'tfopts':''}">${pr.opts.map((o,k)=>`<button class="opt" data-k="${k}">${tf?'':`<span class="k">${'أبجد'[k]}</span>`}<span>${fmtQ(o)}</span></button>`).join('')}</div>
      <div id="fb"></div></div>`;
    $('#qx',v).onclick=()=>{if(onBack())history.back()};
    $$('.opt',v).forEach(b=>b.onclick=()=>{if(done)return;done=true;const k=+b.dataset.k,ok=k===pr.ans;
      $$('.opt',v).forEach((x,j)=>{x.classList.add(j===pr.ans?'ok':(j===k?'no':'dim'))});
      ans.push({q,ok,mine:pr.opts[k].replace(/ [✓✗]$/,'')});if(q.id)track(q,ok);
      if(ok){streak++;const g=cfg.mode==='check'?5:(10+(streak>=5?5:0));earned+=g;if(cfg.pts!==false)addPts(g,true)}else streak=0;
      const last=i===items.length-1;
      $('#fb',v).innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?(['برافو '+ya()+' 👏','صح كده! 🎯','عاش '+G('يا وحش','يا وحشة')+' 💪','تمام التمام ✅'][rint(0,3)]):'مش مشكلة، خد بالك 👇'}</b>${ok?(streak>=5?`<div class="small">🔥 ${AR(streak)} صح ورا بعض — بونص نقاط!</div>`:''):explainHTML(q)}</div>
       <div class="qnav">${last?`<button class="btn" id="qend">شوف نتيجتك</button>`:`<button class="btn" id="qnext">السؤال التالي ←</button><button class="btn gray" id="qstop">كفاية كده</button>`}</div>`;
      if(!ok&&q.c){const fb=$('.fb',v);const bt=document.createElement('button');bt.className='btn sec2';bt.style.marginTop='12px';bt.textContent='📖 اشرحلي الجزئية دي';bt.onclick=()=>conceptSheet(q.l,q.c);fb.appendChild(bt)}
      $('#fb',v).scrollIntoView({behavior:'smooth',block:'nearest'});
      const n=$('#qnext',v);if(n)n.onclick=()=>{i++;if(cfg.mode==='all')S.allPos={ids:items.map(q=>q.id),i,ans:ans.map(a=>({id:a.q.id,ok:a.ok,mine:a.mine}))},save();draw();$('#main').scrollTop=0};
      const s=$('#qstop',v);if(s)s.onclick=()=>finish('stop');const e=$('#qend',v);if(e)e.onclick=()=>finish('done');
    });
  };draw()}

/* ---------- result view ---------- */
VIEWS.result=v=>{const r=LASTRES;if(!r){go('quiz',null,{replace:true});return}
  const p=r.answered?Math.round(r.right/r.answered*100):0,g=grade(p),wrong=r.ans.filter(a=>!a.ok);
  const weak={};wrong.forEach(a=>{if(a.q.c){const k=a.q.l+'.'+a.q.c;weak[k]=(weak[k]||0)+1}});
  v.innerHTML=`<div class="head"><div><div class="cap">${esc(r.title)}</div><div class="lt">${g.e} ${g.t}</div></div><button class="btn gray" id="rhome">رجوع</button></div>
   <div class="card" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap">${ring(p,'نسبتك',p>=65?'var(--green)':p>=50?'var(--orange)':'var(--red)')}
    <div class="grid" style="flex:1;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
     <div class="stat"><b>${AR(r.right)}</b><small>صح</small></div><div class="stat"><b>${AR(r.answered-r.right)}</b><small>غلط</small></div>
     <div class="stat"><b>${AR(r.answered)}/${AR(r.total)}</b><small>جاوبت</small></div><div class="stat"><b>+${AR(r.earned)}</b><small>نقطة</small></div></div></div>
   ${r.why==='stop'?`<p class="cap" style="margin:10px 6px">وقفت بنفسك — النتيجة محسوبة على الأسئلة اللي جاوبتها بس.</p>`:''}
   ${Object.keys(weak).length?`<div class="sec">الحاجات اللي محتاج تراجعها</div><div class="list">${Object.entries(weak).sort((a,b)=>b[1]-a[1]).map(([k,n])=>{const[l,c]=k.split('.');const L=LBY[l],C=L.concepts.find(x=>x.id===c);
     return `<button class="row" data-l="${l}" data-c="${c}"><span class="ic" style="background:${L.color}">${C.e}</span><span class="tx"><b>${esc(C.t)}</b><small>${esc(L.title)} • غلطت ${AR(n)}</small></span><span class="chev">›</span></button>`}).join('')}</div>`:''}
   ${wrong.length?`<div class="sec">تعقيب على غلطاتك (${AR(wrong.length)})</div>${wrong.map((a,i)=>`<div class="card"><div>${qChips(a.q)}</div><div class="t3" style="margin:10px 0">${fmtQ(a.q.q)}</div>${explainHTML(a.q,a.mine)}
     <div class="btns" style="margin-top:14px">${a.q.c?`<button class="btn sec2" data-ex="${i}">📖 اشرح الجزئية</button>`:''}${aiOn()?`<button class="btn sec2" data-ai="${i}">🤖 فهّمني ليه</button>`:''}</div></div>`).join('')}`:`<div class="empty"><div class="em">🎉</div><div class="t2">ولا غلطة! ${esc(ya())}</div></div>`}`;
  $('#rhome',v).onclick=()=>go(r.mode==='check'?'lesson':(r.mode==='diag'?'home':'quiz'),r.mode==='check'?r.lessonId:null,{back:true});
  $$('[data-l]',v).forEach(b=>b.onclick=()=>conceptSheet(b.dataset.l,b.dataset.c));
  $$('[data-ex]',v).forEach(b=>b.onclick=()=>{const a=wrong[+b.dataset.ex];conceptSheet(a.q.l,a.q.c)});
  $$('[data-ai]',v).forEach(b=>b.onclick=()=>{const a=wrong[+b.dataset.ai];go('coach',{ask:`جاوبت غلط على السؤال ده:\n"${a.q.q}"\nأنا اخترت: ${a.mine}\nوالصح: ${correctText(a.q)}\nفهّمني ليه بالبساطة وبتشبيه.`})});
  if(r.mode==='diag'&&Object.keys(weak).length){const b=document.createElement('button');b.className='btn wide';b.style.marginTop='18px';b.textContent='🎯 اشرحلي نقاط ضعفي واحدة واحدة';b.onclick=()=>go('weak');v.insertBefore(b,v.children[2])}}
/* ---------- concept rendering ---------- */
function conceptHTML(L,c){return `<div class="concept"><div class="ch"><div class="em">${c.e}</div><div><div class="cap">${esc(L.title)}</div><div class="t2">${esc(c.t)}</div></div></div>
  <div class="one">${fmtQ(c.one)}</div>
  ${c.like?`<div class="like"><span style="font-size:1.4rem">🧠</span><div><b>تخيّلها كده:</b> ${fmtQ(c.like)}</div></div>`:''}
  ${c.pts&&c.pts.length?`<ul class="pts">${c.pts.map(p=>`<li><span>${fmtQ(p)}</span></li>`).join('')}</ul>`:''}
  ${c.trap?`<div class="trap"><span style="font-size:1.4rem">⚠️</span><div><b>فخ الامتحان:</b> ${fmtQ(c.trap)}</div></div>`:''}</div>`}
function conceptSheet(lid,cid){const L=LBY[lid],c=L&&L.concepts.find(x=>x.id===cid);if(!c)return;
  sheet(conceptHTML(L,c).replace('class="concept"','class="concept" style="box-shadow:none;padding:0"')+`<div class="btns" style="margin-top:20px"><button class="btn" id="ok">فهمت 👍</button>${aiOn()?`<button class="btn sec2" id="more">🤖 اشرحها تاني بطريقة تانية</button>`:''}</div>`,
   (el,close)=>{$('#ok',el).onclick=close;const m=$('#more',el);if(m)m.onclick=()=>{close();go('coach',{ask:`اشرحلي "${c.t}" من درس "${L.title}" بطريقة تانية أبسط وبمثال من الحياة، وبعدين اسألني سؤال واحد أتأكد إني فهمت.`})}})}
function lessonWords(L){return [L.intro,...L.concepts.map(c=>[c.t,c.one,...(c.pts||[]),c.trap].join(' '))].join(' ').split(/\s+/).length}

/* ---------- home ---------- */
VIEWS.home=v=>{const L=level(),wk=weakConcepts(),d=DREAMS.find(x=>x.id===P().dream);const h=new Date().getHours();
  const hi=h<12?'صباح الفل':h<18?'أهلًا':'مساء الفل';
  const next=!S.diag?{t:'ابدأ الاختبار التشخيصي',s:'٢٤ سؤال يعرّفونا إنت فين',a:()=>startDiag()}:wk.length?{t:'راجع نقطة ضعف: '+wk[0].c.t,s:wk[0].l.title,a:()=>go('weak')}:{t:'امتحان ٥٠ سؤال',s:'شوف مستواك وصل لفين',a:()=>go('setup',{n:50})};
  v.innerHTML=`<div class="head"><div><div class="sub">${hi} ${d?d.e:''}</div><div class="lt">${esc(ya())}</div></div><button class="iconbtn" id="hset" title="الإعدادات">⚙️</button></div>
   <div class="hero-card"><div class="cap" style="color:rgba(255,255,255,.85)">خطوتك الجاية</div><div class="t1" style="margin:6px 0 4px">${esc(next.t)}</div><div class="sub">${esc(next.s)}</div><button class="btn" id="hnext" style="margin-top:18px">يلا ←</button></div>
   <div id="coachCard"></div>
   <div class="sec">مستواك</div>
   <div class="grid2"><div class="card"><div style="display:flex;align-items:center;gap:14px"><span style="font-size:2.6rem">${L.e}</span><div style="flex:1"><div class="t2">${L.name}</div><div class="sub small">${AR(S.points)} نقطة${L.next?` • فاضل ${AR(L.next-S.points)} للمستوى الجاي`:''}</div></div></div><div class="bar" style="margin-top:14px"><i style="width:${L.pct}%"></i></div></div>
    <div class="card"><div class="t3">آخر نتايجك</div>${S.hist.length?S.hist.slice(0,3).map(x=>{const g=grade(x.p);return `<div style="display:flex;justify-content:space-between;margin-top:8px"><span class="small">${esc(x.t)}</span><span class="badge ${g.c}">${AR(x.p)}٪ ${g.t}</span></div>`}).join(''):'<p class="sub small" style="margin-top:8px">لسه مفيش — ابدأ أول اختبار.</p>'}</div></div>
   <div class="sec">الدروس</div><div class="grid">${LESSONS.map(l=>{const m=lessonMastery(l.id);return `<button class="tile" data-l="${l.id}"><span class="em">${l.icon}</span><b>${esc(l.title)}</b><span class="sub">الوحدة ${AR(l.unit)} • الدرس ${AR(l.num)}</span><div class="bar"><i style="width:${m||0}%;background:${l.color}"></i></div><span class="cap">${m==null?'لسه متختبرتش فيه':'إتقانك '+AR(m)+'٪'}</span></button>`}).join('')}</div>
   <div class="sec">اختصارات</div><div class="grid">
    <button class="tile" id="hfinal"><span class="em">⏱️</span><b>امتحان آخر السنة</b><span class="sub">١٠٠ سؤال • ٤٥ دقيقة • ملء الشاشة</span></button>
    <button class="tile" id="hlab"><span class="em">💻</span><b>العملي HTML و CSS</b><span class="sub">أكواد مشروحة وتمارين ومحرر</span></button>
    <button class="tile" id="hdiag"><span class="em">🩺</span><b>${S.diag?'أعد الاختبار التشخيصي':'الاختبار التشخيصي'}</b><span class="sub">${S.diag?'آخر مرة '+AR(S.diag.p)+'٪':'ابدأ من هنا'}</span></button></div>`;
  $('#hnext',v).onclick=next.a;$('#hset',v).onclick=()=>go('settings');$('#hfinal',v).onclick=()=>finalIntro();$('#hlab',v).onclick=()=>go('lab');$('#hdiag',v).onclick=()=>startDiag();
  $$('[data-l]',v).forEach(b=>b.onclick=()=>go('lesson',b.dataset.l));
  coachCard($('#coachCard',v))};

/* ---------- diagnostic: 3 per lesson, spread over concepts ---------- */
function startDiag(){const items=[];LESSONS.forEach(l=>{const cs=shuffle(l.concepts).slice(0,3);cs.forEach(c=>{const pool=QS.filter(q=>q.l===l.id&&q.c===c.id&&q.k!=='essay');const q=pickFrom(pool,1)[0];if(q)items.push(q)});
   while(items.filter(q=>q.l===l.id).length<3){const q=pickFrom(QS.filter(q=>q.l===l.id&&!items.includes(q)),1)[0];if(!q)break;items.push(q)}});
  go('run',{cfg:{title:'الاختبار التشخيصي',mode:'diag',items,head:'جاوب على قد ما تعرف — مفيش مشكلة لو غلطت، إحنا بنعرف بس محتاج إيه.'}})}
VIEWS.run=(v,arg)=>{if(!arg||!arg.cfg){go('quiz',null,{replace:true});return}runQuiz(v,arg.cfg)};

/* ---------- learn tab ---------- */
VIEWS.learn=v=>{const wk=weakConcepts();
  v.innerHTML=`<div class="head"><div><div class="cap">شرح بالمصري • من غير رغي</div><div class="lt">الشرح</div></div></div>
   ${wk.length?`<button class="hero-card" id="lw" style="width:100%;text-align:start;display:block"><div class="t2">🎯 نقاط ضعفك (${AR(wk.length)})</div><div class="sub">اشرحلي اللي وقعت فيه بس، واحدة واحدة</div></button>`:''}
   ${[1,2].map(u=>`<div class="sec">الوحدة ${AR(u)}</div><div class="list">${LESSONS.filter(l=>l.unit===u).map(l=>{const ck=S.checks[l.id];return `<button class="row" data-l="${l.id}"><span class="ic" style="background:${l.color}">${l.icon}</span><span class="tx"><b>الدرس ${AR(l.num)}: ${esc(l.title)}</b><small>${AR(l.concepts.length)} أفكار${ck!=null?` • اختبار الفهم ${AR(ck)}٪`:''}</small></span><span class="chev">›</span></button>`}).join('')}</div>`).join('')}`;
  const b=$('#lw',v);if(b)b.onclick=()=>go('weak');$$('[data-l]',v).forEach(b=>b.onclick=()=>go('lesson',b.dataset.l))};

VIEWS.lesson=(v,lid)=>{const L=LBY[lid];if(!L){go('learn',null,{replace:true});return}let tab=0;
  const draw=()=>{v.innerHTML=`<div class="head"><div><div class="cap">الوحدة ${AR(L.unit)} • الدرس ${AR(L.num)}</div><div class="lt">${L.icon} ${esc(L.title)}</div></div><button class="btn gray" id="lb">رجوع</button></div>
    <div class="seg"><button class="${tab===0?'on':''}" data-t="0">📖 الشرح</button><button class="${tab===1?'on':''}" data-t="1">📝 الملخص</button><button class="${tab===2?'on':''}" data-t="2">✅ اختبار فهم</button></div><div id="lc"></div>`;
    $('#lb',v).onclick=()=>history.back();$$('.seg button',v).forEach(b=>b.onclick=()=>{tab=+b.dataset.t;draw()});const c=$('#lc',v);
    if(tab===0){c.innerHTML=`<div class="card" style="margin-bottom:18px"><div class="t3">الدرس ده عن إيه؟</div><p style="margin-top:8px">${fmtQ(L.intro)}</p></div>`+L.concepts.map(x=>conceptHTML(L,x)).join('')+
      `${['u2l2','u2l3'].includes(L.id)?`<button class="btn sec2 wide" id="lcode" style="margin-top:18px">💻 شوف الأكواد مشروحة سطر سطر</button>`:''}<button class="btn wide" id="lchk" style="margin-top:12px">خلصت؟ اختبر فهمك ←</button>`;
      $('#lchk',c).onclick=()=>{tab=2;draw()};const lc=$('#lcode',c);if(lc)lc.onclick=()=>go('lab',{seg:0})}
    if(tab===1){c.innerHTML=`<div class="card"><div class="cap">ملخص الدرس • حوالي ${AR(lessonWords(L))} كلمة</div><div class="t2" style="margin:6px 0 14px">${esc(L.full||L.title)}</div><p>${fmtQ(L.intro)}</p>
      ${L.concepts.map(x=>`<div style="margin-top:18px"><div class="t3">${x.e} ${esc(x.t)}</div><p style="margin-top:4px">${fmtQ(x.one)}</p><ul class="pts" style="margin-top:8px">${(x.pts||[]).map(p=>`<li><span>${fmtQ(p)}</span></li>`).join('')}</ul>${x.trap?`<p class="small" style="margin-top:8px;color:var(--red)">⚠️ ${fmtQ(x.trap)}</p>`:''}</div>`).join('')}</div>`}
    if(tab===2){const it=(CHECKS[L.id]||[]);c.innerHTML=`<div class="card"><div class="t2">اختبار فهم سريع</div><p class="sub" style="margin:8px 0 18px">${AR(it.length)} أسئلة على الدرس ده بس — منفصلة عن بنك الأسئلة. ${S.checks[L.id]!=null?'أحسن نتيجة: '+AR(S.checks[L.id])+'٪':''}</p><button class="btn" id="cgo">ابدأ</button></div>`;
      $('#cgo',c).onclick=()=>go('run',{cfg:{title:'اختبار فهم: '+L.title,mode:'check',lessonId:L.id,items:shuffle(it.map(q=>Object.assign({l:L.id},q)))}})}
  };draw()};

/* weak walkthrough: concept → quick question → next */
VIEWS.weak=v=>{const list=weakConcepts();if(!list.length){v.innerHTML=`<div class="empty"><div class="em">🎉</div><div class="t1">مفيش نقاط ضعف دلوقتي</div><p>اعمل اختبار أو امتحان وأنا هقولك تراجع إيه.</p><button class="btn" id="b" style="margin-top:20px">رجوع</button></div>`;$('#b',v).onclick=()=>history.back();return}
  let i=0;const draw=()=>{const w=list[i];const q=pickFrom(QS.filter(x=>x.l===w.l.id&&x.c===w.c.id&&x.k!=='essay'),1)[0];
    v.innerHTML=`<div class="qtop"><button class="iconbtn" id="wx">✕</button><div class="bar"><i style="width:${i/list.length*100}%"></i></div><b class="small">${AR(i+1)} / ${AR(list.length)}</b></div>${conceptHTML(w.l,w.c)}
     ${q?`<div class="sec">اتأكد إنك فهمت</div><div id="wq"></div>`:''}<div class="btns" style="margin-top:18px"><button class="btn" id="wn">${i<list.length-1?'الجزئية اللي بعدها ←':'خلصت 🎉'}</button>${aiOn()?`<button class="btn sec2" id="wai">🤖 اشرحها تاني</button>`:''}</div>`;
    $('#wx',v).onclick=()=>history.back();$('#wn',v).onclick=()=>{if(i<list.length-1){i++;draw();$('#main').scrollTop=0}else{toast('عاش '+ya()+' 💪');go('home',null,{back:true})}};
    const a=$('#wai',v);if(a)a.onclick=()=>go('coach',{ask:`اشرحلي "${w.c.t}" من درس "${w.l.title}" بطريقة تانية أبسط وبمثال، وبعدين اسألني سؤال واحد.`});
    if(q){const pr=present(q),box=$('#wq',v);box.innerHTML=`<div class="qcard"><div class="qtext" style="margin-top:0">${fmtQ(q.q)}</div><div class="opts ${q.k==='tf'?'tfopts':''}">${pr.opts.map((o,k)=>`<button class="opt" data-k="${k}">${fmtQ(o)}</button>`).join('')}</div><div id="wfb"></div></div>`;
      let done=false;$$('.opt',box).forEach(b=>b.onclick=()=>{if(done)return;done=true;const k=+b.dataset.k,ok=k===pr.ans;$$('.opt',box).forEach((x,j)=>x.classList.add(j===pr.ans?'ok':(j===k?'no':'dim')));track(q,ok);if(ok)addPts(10);
        $('#wfb',box).innerHTML=`<div class="fb ${ok?'ok':'no'}"><b>${ok?'كده فهمتها ✅':'لسه، بص تاني 👇'}</b>${ok?'':explainHTML(q)}</div>`})}
  };draw()};
/* ---------- questions tab ---------- */
VIEWS.quiz=v=>{const cnt=t=>QS.filter(q=>t==='mcq'?(q.k==='mcq'||q.k==='fill'):q.k===t).length;const ap=S.allPos;
  v.innerHTML=`<div class="head"><div><div class="cap">بنك ${AR(QS.length)} سؤال • الكتاب والتقييمات + أسئلة إضافية</div><div class="lt">الأسئلة والامتحانات</div></div></div>
   <button class="hero-card" id="qfinal" style="width:100%;text-align:start;display:block"><div class="t1">⏱️ امتحان آخر السنة</div><div class="sub">١٠٠ سؤال صح وغلط واختيار • ٤٥ دقيقة • ملء الشاشة • ظروف أصعب من الحقيقي</div></button>
   <div class="sec">امتحانات</div><div class="grid">
    <button class="tile" data-n="50"><span class="em">📝</span><b>امتحان ٥٠ سؤال</b><span class="sub">إنت تختار التقسيم بين الأنواع</span></button>
    <button class="tile" data-n="100"><span class="em">📚</span><b>امتحان ١٠٠ سؤال</b><span class="sub">إنت تختار التقسيم بين الأنواع</span></button>
    <button class="tile" data-n="all"><span class="em">♾️</span><b>كل الأسئلة ورا بعض</b><span class="sub">الـ ${AR(QS.length)} سؤال${ap?` • وقفت عند ${AR(ap.i+1)}`:''}</span></button>
    <button class="tile" data-n="lesson"><span class="em">🎯</span><b>تدريب على درس معين</b><span class="sub">اختار الدرس والعدد</span></button></div>
   <div class="sec">البنك فيه إيه؟</div><div class="list">
    <div class="row noic"><span class="tx"><b>صح ولا غلط</b></span><b>${AR(cnt('tf'))}</b></div>
    <div class="row noic"><span class="tx"><b>اختر الإجابة الصحيحة (ومنها أكمل)</b></span><b>${AR(cnt('mcq'))}</b></div>
    <div class="row noic"><span class="tx"><b>مقالي متحوّل لاختيار</b></span><b>${AR(cnt('essay'))}</b></div>
    <div class="row noic"><span class="tx"><b>من الكتاب والتقييمات</b><small>الباقي أسئلة إضافية بنفس المستوى أو أعلى شوية</small></span><b>${AR(QS.filter(q=>!/إضافية/.test(q.s||'')).length)}</b></div></div>
   ${S.hist.length?`<div class="sec">سجلّك</div><div class="list">${S.hist.slice(0,10).map(h=>{const g=grade(h.p);return `<div class="row noic"><span class="tx"><b>${esc(h.t)}</b><small>${new Date(h.d).toLocaleDateString('ar-EG')} • ${AR(h.n)} سؤال</small></span><span class="badge ${g.c}">${AR(h.p)}٪ ${g.t}</span></div>`}).join('')}</div>`:''}`;
  $('#qfinal',v).onclick=()=>finalIntro();$$('[data-n]',v).forEach(b=>b.onclick=()=>go('setup',{n:b.dataset.n}))};

const PRESETS=[['متوازن',{tf:40,mcq:40,essay:20}],['صح وغلط أكتر',{tf:60,mcq:30,essay:10}],['اختيار أكتر',{tf:20,mcq:60,essay:20}],['مقالي أكتر',{tf:20,mcq:30,essay:50}],['من غير مقالي',{tf:50,mcq:50,essay:0}]];
VIEWS.setup=(v,arg)=>{const n=arg&&arg.n||50;const dist={tf:40,mcq:40,essay:20};let lessons=null,count=20,order='mix';
  const isAll=n==='all',isL=n==='lesson';
  const draw=()=>{const tot=dist.tf+dist.mcq+dist.essay;const N=isL?count:+n;
    v.innerHTML=`<div class="head"><div><div class="cap">قبل ما نبدأ</div><div class="lt">${isAll?'كل الأسئلة':isL?'تدريب على درس':'امتحان '+AR(n)+' سؤال'}</div></div><button class="btn gray" id="sb">رجوع</button></div>
    ${isAll&&S.allPos?`<div class="card"><div class="t3">عندك جلسة متوقفة عند السؤال ${AR(S.allPos.i+1)} من ${AR(S.allPos.ids.length)}</div><div class="btns" style="margin-top:14px"><button class="btn" id="resume">كمّل من مكانك</button><button class="btn gray" id="reset">ابدأ من الأول</button></div></div><div class="sec">أو ابدأ جديد</div>`:''}
    ${isL?`<div class="card"><div class="t3">اختار الدرس</div><div class="chips" style="margin-top:12px">${LESSONS.map(l=>`<button class="chip ${lessons&&lessons[0]===l.id?'on':''}" data-ls="${l.id}">${l.icon} ${esc(l.title)}</button>`).join('')}</div>
      <div class="row noic" style="padding:10px 0"><span class="tx"><b>عدد الأسئلة</b></span><div class="stepper"><button class="iconbtn" id="cm">−</button><b>${AR(count)}</b><button class="iconbtn" id="cp">+</button></div></div></div>`:''}
    ${isAll?`<div class="card"><div class="t3">الترتيب</div><div class="seg" style="margin:12px 0 0"><button class="${order==='mix'?'on':''}" data-o="mix">مخلوطة</button><button class="${order==='lesson'?'on':''}" data-o="lesson">درس ورا درس</button></div></div>`:''}
    <div class="card" style="margin-top:16px"><div class="t3">${isAll?'عايز أنهي أنواع؟ (٠٪ = مش عايزه)':'عايز الأسئلة متقسمة إزاي؟'}</div>
     <div class="chips" style="margin:14px 0">${PRESETS.map(p=>`<button class="chip" data-p='${JSON.stringify(p[1])}'>${p[0]}</button>`).join('')}</div>
     ${[['tf','✓✗ صح ولا غلط'],['mcq','🔘 اختر الإجابة'],['essay','✍️ مقالي (اختيار)']].map(([k,t])=>`<div class="row noic" style="padding:12px 0"><span class="tx"><b>${t}</b>${!isAll?`<small>≈ ${AR(Math.round(N*dist[k]/(tot||1)))} سؤال</small>`:''}</span><div class="stepper"><button class="iconbtn" data-m="${k}">−</button><b>${AR(dist[k])}٪</b><button class="iconbtn" data-pl="${k}">+</button></div></div>`).join('')}
     ${tot!==100&&!isAll?`<p class="cap">المجموع ${AR(tot)}٪ — هنوزّع بالنسبة دي تلقائي.</p>`:''}</div>
    <p class="cap" style="margin:12px 6px">🔀 كل مرة هتاخد أسئلة مختلفة عن اللي قبلها، والاختيارات بتتلخبط في ترتيبها.</p>
    <button class="btn wide" id="sgo" style="margin-top:8px" ${tot===0||(isL&&!lessons)?'disabled':''}>ابدأ ←</button>`;
    $('#sb',v).onclick=()=>history.back();
    $$('[data-p]',v).forEach(b=>b.onclick=()=>{Object.assign(dist,JSON.parse(b.dataset.p));draw()});
    $$('[data-m]',v).forEach(b=>b.onclick=()=>{dist[b.dataset.m]=Math.max(0,dist[b.dataset.m]-10);draw()});
    $$('[data-pl]',v).forEach(b=>b.onclick=()=>{dist[b.dataset.pl]=Math.min(100,dist[b.dataset.pl]+10);draw()});
    $$('[data-ls]',v).forEach(b=>b.onclick=()=>{lessons=[b.dataset.ls];draw()});$$('[data-o]',v).forEach(b=>b.onclick=()=>{order=b.dataset.o;draw()});
    const cm=$('#cm',v);if(cm){cm.onclick=()=>{count=Math.max(5,count-5);draw()};$('#cp',v).onclick=()=>{count=Math.min(100,count+5);draw()}}
    const rs=$('#resume',v);if(rs){rs.onclick=()=>{const ap=S.allPos,items=ap.ids.map(id=>QBY[id]).filter(Boolean);const prev=ap.ans.map(a=>({q:QBY[a.id],ok:a.ok,mine:a.mine})).filter(a=>a.q);
      go('run',{cfg:{title:'كل الأسئلة',mode:'all',items,start:ap.i,prev}},{replace:true})};$('#reset',v).onclick=()=>{S.allPos=null;save();draw()}}
    $('#sgo',v).onclick=()=>{let items;
      if(isAll){const ok=t=>dist[t]>0;items=QS.filter(q=>ok(q.k==='fill'?'mcq':q.k));items=order==='mix'?shuffle(items):LESSONS.flatMap(l=>shuffle(items.filter(q=>q.l===l.id)));if(!items.length)return toast('اختار نوع واحد على الأقل');S.allPos=null}
      else items=pickMix(N,dist,lessons,'m'+n+(lessons||''));
      go('run',{cfg:{title:isAll?'كل الأسئلة':isL?'تدريب: '+LBY[lessons[0]].title:'امتحان '+AR(n)+' سؤال',mode:isAll?'all':(isL?'practice':'exam'),items}},{replace:true})};
  };draw()};

/* ---------- FINAL EXAM ---------- */
function finalIntro(){sheet(`<div class="t1">⏱️ امتحان آخر السنة</div><p class="sub" style="margin:10px 0 18px">١٠٠ سؤال (صح وغلط + اختيار بس، ونسبتهم بتتغير كل مرة) • أقصى وقت ٤٥ دقيقة • ملء الشاشة.</p>
  <div class="card" style="background:rgba(255,59,48,.08);box-shadow:none"><b>⚠️ مهم:</b> لو خرجت من الامتحان (رجوع، أو قفلت الشاشة، أو فتحت تطبيق تاني، أو خرجت من ملء الشاشة) الامتحان هيتقفل فورًا وهتطلع نتيجتك على اللي جاوبته.</div>
  <div class="btns" style="margin-top:20px"><button class="btn red" id="fs">أنا جاهز، ابدأ</button><button class="btn gray" id="fc">مش دلوقتي</button></div>`,(el,close)=>{$('#fc',el).onclick=close;$('#fs',el).onclick=()=>{close();startFinal()}})}
function nativeImmersive(on){try{window.AndroidBridge&&AndroidBridge.immersive(!!on)}catch(e){}}
function startFinal(){const TOTAL=45*60;const tfN=rint(30,60);const items=shuffle([...pickFrom(poolOf('tf'),tfN,S.last.final),...pickFrom(poolOf('mcq'),100-tfN,S.last.final)]);
  S.last.final=items.map(q=>q.id);save();const pres=items.map(present);const pick=new Array(items.length).fill(null);
  let i=0,left=TOTAL,tick=null,ended=false,started=false;
  const fx=document.createElement('div');fx.id='fx';document.body.appendChild(fx);
  const el=document.documentElement;let wasFS=false;
  try{const r=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen&&el.webkitRequestFullscreen();if(r&&r.then)r.then(()=>wasFS=true).catch(()=>{})}catch(e){}
  nativeImmersive(true);history.pushState({fx:1},'');
  const leave=why=>{if(!ended)end(why)};
  const onVis=()=>{if(document.hidden)leave('left')};const onFS=()=>{if(wasFS&&!document.fullscreenElement&&!document.webkitFullscreenElement)leave('left')};
  const onPop=e=>{e.stopImmediatePropagation();if(!ended){history.pushState({fx:1},'');leave('left')}};
  document.addEventListener('visibilitychange',onVis);document.addEventListener('fullscreenchange',onFS);document.addEventListener('webkitfullscreenchange',onFS);
  window.addEventListener('popstate',onPop,true);window.addEventListener('pagehide',onVis);window.__appPause=()=>leave('left');
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  const draw=()=>{const q=items[i],pr=pres[i],tf=q.k==='tf',answered=pick.filter(x=>x!=null).length;
    fx.innerHTML=`<div class="fxbar glass"><span class="timer ${left<=300?'low':''}" id="tm">${fmt(left)}</span><b>${AR(i+1)} / ١٠٠</b><span class="cap">جاوبت ${AR(answered)}</span><span style="flex:1"></span><button class="btn sec2" id="fmap" style="min-height:48px">🗺️ الأسئلة</button><button class="btn green" id="fsub" style="min-height:48px">تسليم ✓</button></div>
     <div class="fxbody"><div class="fxq"><div>${qChips(Object.assign({},q,{s:''}))}</div><div class="qtext">${fmtQ(q.q)}</div>
      <div class="fxnav"><button class="btn gray" id="fp" ${i===0?'disabled':''}>→ السابق</button><button class="btn" id="fn" ${i===items.length-1?'disabled':''}>التالي ←</button></div></div>
      <div class="fxa ${tf?'n2':'n4'}">${pr.opts.map((o,k)=>`<button class="opt ${pick[i]===k?'sel':''}" data-k="${k}">${tf?'':`<span class="k">${'أبجد'[k]}</span>`}<span>${fmtQ(o)}</span></button>`).join('')}</div></div>`;
    $$('.fxa .opt',fx).forEach(b=>b.onclick=()=>{pick[i]=+b.dataset.k;$$('.fxa .opt',fx).forEach(x=>x.classList.toggle('sel',x===b));setTimeout(()=>{if(i<items.length-1&&pick[i]!=null){i++;draw()}},260)});
    $('#fp',fx).onclick=()=>{i--;draw()};$('#fn',fx).onclick=()=>{i++;draw()};
    $('#fsub',fx).onclick=()=>{const un=items.length-pick.filter(x=>x!=null).length;confirmBox('تسلّم الامتحان؟',un?`لسه فيه ${AR(un)} سؤال من غير إجابة.`:'جاوبت كل الأسئلة 👏'+(left>0?' وهتاخد بونص ٥٪.':''),()=>end('submit'),'سلّم','لأ، راجع')};
    $('#fmap',fx).onclick=()=>sheet(`<div class="t2" style="margin-bottom:14px">روح لسؤال</div><div class="qmap">${items.map((_,k)=>`<button class="${pick[k]!=null?'a':''} ${k===i?'c':''}" data-j="${k}">${AR(k+1)}</button>`).join('')}</div>`,(s,close)=>$$('[data-j]',s).forEach(b=>b.onclick=()=>{i=+b.dataset.j;close();draw()}));
  };
  const end=why=>{if(ended)return;ended=true;clearInterval(tick);document.removeEventListener('visibilitychange',onVis);document.removeEventListener('fullscreenchange',onFS);document.removeEventListener('webkitfullscreenchange',onFS);
    window.removeEventListener('popstate',onPop,true);window.removeEventListener('pagehide',onVis);window.__appPause=null;nativeImmersive(false);
    try{if(document.fullscreenElement)document.exitFullscreen();else if(document.webkitFullscreenElement)document.webkitExitFullscreen()}catch(e){}
    $$('.sheetbg').forEach(x=>x.remove());const nt=$('#notice');nt&&nt.remove();
    const ans=[];items.forEach((q,k)=>{if(pick[k]!=null){const ok=pick[k]===pres[k].ans;ans.push({q,ok,mine:pres[k].opts[pick[k]].replace(/ [✓✗]$/,'')});track(q,ok)}});
    const right=ans.filter(a=>a.ok).length,raw=right;const early=why==='submit'&&left>0;const bonus=early?Math.round(raw*0.05*10)/10:0;const final=Math.min(100,raw+bonus);
    const used=TOTAL-left;const pts=right*10+(early?Math.round(right*0.5):0);if(pts)addPts(pts,true);
    S.hist.unshift({t:'امتحان آخر السنة',m:'final',p:Math.round(final),n:ans.length,d:Date.now()});save();
    const g=grade(final);const wrong=ans.filter(a=>!a.ok);
    fx.innerHTML=`<div style="overflow:auto;height:100%;padding:30px"><div style="max-width:1000px;margin:0 auto">
     <div class="head"><div><div class="cap">امتحان آخر السنة • ${why==='left'?'⛔ اتقفل لأنك خرجت':why==='time'?'⏰ الوقت خلص':'✅ سلّمت بنفسك'}</div><div class="lt">${g.e} ${g.t}</div></div><button class="btn" id="fclose">خروج</button></div>
     <div class="card" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap">${ring(Math.round(final),'من ١٠٠',final>=65?'var(--green)':final>=50?'var(--orange)':'var(--red)')}
      <div class="grid" style="flex:1;grid-template-columns:repeat(auto-fit,minmax(130px,1fr))"><div class="stat"><b>${AR(raw)}</b><small>درجتك الأصلية</small></div><div class="stat"><b>${bonus?'+'+AR(bonus):'—'}</b><small>بونص ٥٪ ${early?'(سلّمت بدري)':''}</small></div>
      <div class="stat"><b>${AR(final)}</b><small>الدرجة النهائية</small></div><div class="stat"><b>${fmt(used)}</b><small>الوقت اللي خدته</small></div><div class="stat"><b>${AR(ans.length)}</b><small>جاوبت من ١٠٠</small></div><div class="stat"><b>+${AR(pts)}</b><small>نقطة</small></div></div></div>
     <p class="cap" style="margin:10px">توزيع الامتحان ده: ${AR(tfN)} صح وغلط و${AR(100-tfN)} اختيار.</p>
     ${wrong.length?`<div class="sec">تعقيب على غلطاتك (${AR(wrong.length)})</div>${wrong.map(a=>`<div class="card"><div>${qChips(a.q)}</div><div class="t3" style="margin:10px 0">${fmtQ(a.q.q)}</div>${explainHTML(a.q,a.mine)}</div>`).join('')}`:''}</div></div>`;
    $('#fclose',fx).onclick=()=>{fx.remove();history.back()}};
  const n=document.createElement('div');n.id='notice';n.innerHTML=`<div class="panel glass"><div class="t1">📋 تعليمات الامتحان</div><ol>
   <li>الامتحان ١٠٠ سؤال: صح وغلط واختيار من متعدد بس.</li><li>الوقت ٤٥ دقيقة، ولما العداد يوصل صفر الامتحان بيتقفل لوحده وتطلع نتيجتك.</li>
   <li>لو سلّمت قبل الوقت بتاخد بونص ٥٪ من درجتك.</li><li>⛔ ممنوع تخرج من الامتحان أو من ملء الشاشة أو تفتح تطبيق تاني — لو حصل الامتحان بيتقفل فورًا.</li>
   <li>تقدر تتنقل بين الأسئلة وتغيّر إجابتك قبل التسليم، وزرار "تسليم" فوق.</li><li>مفيش تصحيح فوري — التعقيب على الغلط بيظهر في الآخر.</li></ol>
   <p class="cap" style="margin-bottom:10px">التعليمات هتختفي لوحدها بعد ٥ ثواني والعداد يبدأ…</p><div class="cd"><i></i></div></div>`;
  draw();document.body.appendChild(n);
  setTimeout(()=>{n.remove();if(ended)return;started=true;tick=setInterval(()=>{left--;const t=$('#tm',fx);if(t){t.textContent=fmt(Math.max(0,left));t.classList.toggle('low',left<=300)}if(left<=0)end('time')},1000)},5000)}
/* ---------- practical: HTML / CSS ---------- */
function buildDoc(html,css){let h=html;const linked=/<link[^>]+href\s*=\s*["']style\.css["']/i.test(h);
  if(linked)h=h.replace(/<link[^>]+href\s*=\s*["']style\.css["'][^>]*>/i,'<style>'+css+'</style>');
  if(!/<meta charset/i.test(h))h='<meta charset="utf-8">'+h;
  if(!/dir=/.test(h))h=h.replace(/<body/i,'<body dir="rtl"');return{doc:h,linked}}
function cssRules(text){const out=[];text=text.replace(/\/\*[\s\S]*?\*\//g,'');const re=/([^{}]+)\{([^}]*)\}/g;let m;
  while((m=re.exec(text))){const sels=m[1].split(',').map(s=>s.trim().replace(/\s+/g,' ')).filter(Boolean);const decl={};m[2].split(';').forEach(d=>{const i=d.indexOf(':');if(i>0)decl[d.slice(0,i).trim().toLowerCase()]=d.slice(i+1).trim().replace(/\s+/g,' ').replace(/\s*!important/,'')});sels.forEach(s=>out.push({s,decl}))}return out}
function runChecks(html,css,chks){const doc=new DOMParser().parseFromString(html,'text/html');const styleText=$$('style',doc).map(s=>s.textContent).join('\n');
  const linked=/<link[^>]+href\s*=\s*["']style\.css["']/i.test(html);const rules=cssRules((linked?css:'')+'\n'+styleText);
  return chks.map(c=>{let ok=false;try{
    if(c.k==='tag')ok=!!doc.querySelector(c.s);
    else if(c.k==='count')ok=doc.querySelectorAll(c.s).length>=c.n;
    else if(c.k==='re')ok=new RegExp(c.r,'i').test(c.w==='css'?css:html);
    else if(c.k==='css'){const rx=new RegExp('^(?:'+c.v+')$','i');ok=rules.some(r=>r.s===c.s&&r.decl[c.p]!=null&&rx.test(r.decl[c.p]))}
  }catch(e){ok=false}return{d:c.d,ok}})}

function editorHTML(id,opt={}){return `<div class="editor" id="${id}">
  <div class="edpane"><div class="edtabs"><button class="on" data-f="html">📄 index.html</button><button data-f="css">🎨 style.css</button><span class="sp"></span>${opt.reset?'<button data-act="reset" title="رجّع الكود الأصلي">↺</button>':''}</div>
   <textarea class="ed" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"></textarea>
   <div class="keys">${['<','>','/','=','"','{','}',':',';','<br>','</','px','%','.','#','Tab'].map(k=>`<button data-key="${esc(k)}">${esc(k)}</button>`).join('')}</div></div>
  <div class="edpane"><div class="edtabs"><b class="small">👁️ المعاينة</b><span class="sp"></span><button data-act="run">▶ شغّل</button></div><div class="warn" hidden>⚠️ ملف style.css مش مربوط بالصفحة — ضيف <code>&lt;link rel="stylesheet" href="style.css"&gt;</code> جوه head.</div><iframe class="prev" sandbox title="معاينة"></iframe></div></div>`}
function mountEditor(root,init,onChange){const files={html:init.html||'',css:init.css||''};let f='html';const ta=$('textarea',root),fr=$('iframe',root),wr=$('.warn',root);ta.value=files.html;
  let t;const run=()=>{const b=buildDoc(files.html,files.css);fr.srcdoc=b.doc;wr.hidden=b.linked||!files.css.trim()};
  ta.oninput=()=>{files[f]=ta.value;clearTimeout(t);t=setTimeout(run,500);onChange&&onChange(files)};
  ta.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();ins('  ')}};
  const ins=s=>{const a=ta.selectionStart,b=ta.selectionEnd;ta.setRangeText(s,a,b,'end');ta.focus();ta.oninput()};
  $$('[data-key]',root).forEach(b=>b.onmousedown=e=>e.preventDefault());
  $$('[data-key]',root).forEach(b=>b.onclick=()=>ins(b.dataset.key==='Tab'?'  ':b.dataset.key));
  $$('[data-f]',root).forEach(b=>b.onclick=()=>{f=b.dataset.f;ta.value=files[f];$$('[data-f]',root).forEach(x=>x.classList.toggle('on',x===b))});
  const r=$('[data-act=run]',root);r.onclick=run;const rs=$('[data-act=reset]',root);if(rs)rs.onclick=()=>{files.html=init.html||'';files.css=init.css||'';ta.value=files[f];run();onChange&&onChange(files)};
  run();return{files,set(h,c){files.html=h;files.css=c;ta.value=files[f];run();onChange&&onChange(files)}}}

VIEWS.lab=(v,arg)=>{let seg=arg&&arg.seg!=null?arg.seg:0;
  const draw=()=>{v.innerHTML=`<div class="head"><div><div class="cap">عشان امتحان العملي</div><div class="lt">العملي HTML و CSS</div></div></div>
   <div class="seg"><button data-s="0">🧩 الأكواد</button><button data-s="1">🏋️ تمارين</button><button data-s="2">📝 امتحانات</button><button data-s="3">⌨️ المحرر</button></div><div id="lb"></div>`;
   $$('.seg button',v).forEach(b=>{b.classList.toggle('on',+b.dataset.s===seg);b.onclick=()=>{seg=+b.dataset.s;history.replaceState(Object.assign({},cur,{arg:{seg}}),'');cur.arg={seg};draw()}});const c=$('#lb',v);
   if(seg===0){c.innerHTML=`<p class="sub" style="margin:0 6px 14px">كل الأكواد المهمة في المنهج، مشروحة سطر سطر، ومعاها الغلطات اللي الطلبة بيقعوا فيها.</p><div class="list">${PR.codes.map((x,i)=>`<button class="row" data-c="${i}"><span class="ic" style="background:${x.lang==='css'?'#5856D6':'#FF9500'}">${x.lang==='css'?'🎨':'📄'}</span><span class="tx"><b>${esc(x.t)}</b><small>${x.l==='u2l2'?'الدرس ٢: لغة CSS':'الدرس ٣: المشروع'}</small></span><span class="chev">›</span></button>`).join('')}</div>`;
     $$('[data-c]',c).forEach(b=>b.onclick=()=>go('code',+b.dataset.c))}
   if(seg===1){c.innerHTML=`<p class="sub" style="margin:0 6px 14px">اكتب الكود بنفسك والتطبيق يصححلك فورًا. ⭐ سهل • ⭐⭐ متوسط • ⭐⭐⭐ صعب</p><div class="grid">${PR.ex.map(x=>{const d=S.ex[x.id];return `<button class="tile" data-e="${x.id}"><span class="em">${d?'✅':'🧪'}</span><b>${esc(x.t)}</b><span class="sub">${esc(x.task)}</span><span class="cap">${'⭐'.repeat(x.lv)}${d?' • خلصته':''}</span></button>`}).join('')}</div>`;
     $$('[data-e]',c).forEach(b=>b.onclick=()=>go('exer',b.dataset.e))}
   if(seg===2){c.innerHTML=`<p class="sub" style="margin:0 6px 14px">امتحانات عملي متصممة زي امتحان المعمل: كل امتحان فيه ٤ مسائل بتتغير كل مرة، بوقت، وبيتصحح أوتوماتيك.</p><div class="grid">${PR.exams.map((x,i)=>`<button class="tile" data-x="${i}"><span class="em">📝</span><b>${esc(x.t)}</b><span class="sub">٤ مسائل • ${AR(x.min)} دقيقة</span></button>`).join('')}
     <button class="tile" data-x="r"><span class="em">🎲</span><b>امتحان عملي عشوائي</b><span class="sub">٥ مسائل من كل التمارين • ٣٠ دقيقة</span></button></div>`;
     $$('[data-x]',c).forEach(b=>b.onclick=()=>go('pexam',b.dataset.x))}
   if(seg===3){c.innerHTML=`<div class="chips">${PR.templates.map((t,i)=>`<button class="chip" data-t="${i}">${esc(t.t)}</button>`).join('')}</div>${editorHTML('ed1')}<p class="cap" style="margin:10px 6px">💾 الكود بيتحفظ تلقائي. المعاينة بتشغّل HTML و CSS بس (من غير JavaScript) عشان الأمان.</p>`;
     const saved=S.editor||PR.templates[0];const E=mountEditor($('#ed1',c),saved,f=>{S.editor={html:f.html,css:f.css};save()});
     $$('[data-t]',c).forEach(b=>b.onclick=()=>{const t=PR.templates[+b.dataset.t];const apply=()=>{E.set(t.html,t.css);$$('[data-t]',c).forEach(x=>x.classList.toggle('on',x===b))};
       if(S.editor&&(S.editor.html.trim()||S.editor.css.trim()))confirmBox('تحط القالب ده؟','الكود اللي في المحرر دلوقتي هيتشال.',apply,'حط القالب','لأ');else apply()})}
  };draw()};

VIEWS.code=(v,i)=>{const x=PR.codes[i];if(!x){go('lab',null,{replace:true});return}
  v.innerHTML=`<div class="head"><div><div class="cap">${x.l==='u2l2'?'الدرس ٢: لغة CSS':'الدرس ٣: المشروع'}</div><div class="t1">${esc(x.t)}</div></div><button class="btn gray" id="cb">رجوع</button></div>
   <div class="card"><div class="t3" style="margin-bottom:10px">الكود</div><div class="codebox">${hl(x.code,x.lang)}</div>${x.css?`<div class="t3" style="margin:16px 0 10px">ملف style.css / mystyle.css</div><div class="codebox">${hl(x.css,'css')}</div>`:''}
    <button class="btn sec2" id="ctry" style="margin-top:16px">⌨️ جرّبه في المحرر</button></div>
   <div class="sec">الشرح سطر سطر</div><div class="lines">${x.lines.map(l=>`<div class="ln"><code>${esc(l[0])}</code><div>${esc(l[1])}</div></div>`).join('')}</div>
   <div class="sec">غلطات بيقع فيها الطلبة</div><div class="card" style="background:rgba(255,59,48,.07);box-shadow:none"><ul class="pts">${x.mist.map(m=>`<li><span>❌ ${esc(m)}</span></li>`).join('')}</ul></div>
   <div class="card" style="background:rgba(0,122,255,.08);box-shadow:none;margin-top:16px"><b>🧠 احفظها كده:</b> <span>${esc(x.mem)}</span></div>`;
  $('#cb',v).onclick=()=>history.back();$('#ctry',v).onclick=()=>{S.editor={html:x.lang==='css'?SKELETON():x.code.replace('mystyle.css','style.css'),css:x.lang==='css'?x.code:(x.css||'')};save();go('lab',{seg:3})}};
const SKELETON=()=>PR.templates[0].html.replace('<body>\n\n</body>','<body>\n  <div class="container">\n    <header><h1>عنوان</h1></header>\n    <section><h2>قسم</h2> محتوى</section>\n    <footer><p>&copy; 2025</p></footer>\n  </div>\n</body>');

function taskBlock(x,n){return `<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${n?`<span class="badge b">مسألة ${AR(n)}</span>`:''}<span class="badge">${'⭐'.repeat(x.lv)}</span><b class="t3">${esc(x.t)}</b></div><p style="margin-top:8px">${fmtQ(x.task)}</p><div id="cres"></div></div>`}
function showChecks(box,res){box.innerHTML=res.map(r=>`<div class="chk"><i style="background:${r.ok?'var(--green)':'var(--red)'}">${r.ok?'✓':'✗'}</i><span>${esc(r.d)}</span></div>`).join('')}
VIEWS.exer=(v,id)=>{const x=PR.ex.find(e=>e.id===id);if(!x){go('lab',null,{replace:true});return}
  v.innerHTML=`<div class="head"><div><div class="cap">تمرين عملي</div><div class="t1">${esc(x.t)}</div></div><button class="btn gray" id="eb">رجوع</button></div>${taskBlock(x)}${editorHTML('ed2',{reset:true})}
   <div class="btns" style="margin-top:16px"><button class="btn green" id="echk">✓ صحّحلي</button><button class="btn gray" id="ehint">💡 تلميح</button>${aiOn()?'<button class="btn sec2" id="eai">🤖 راجع الكود</button>':''}</div>`;
  const E=mountEditor($('#ed2',v),{html:x.html,css:x.css});$('#eb',v).onclick=()=>history.back();
  $('#ehint',v).onclick=()=>sheet(`<div class="t2">💡 تلميح</div><div class="codebox" style="margin:14px 0">${esc(x.hint)}</div><button class="btn wide" id="ok">تمام</button>`,(el,close)=>$('#ok',el).onclick=close);
  $('#echk',v).onclick=()=>{const res=runChecks(E.files.html,E.files.css,x.chk);showChecks($('#cres',v),res);const all=res.every(r=>r.ok);
    if(all){if(!S.ex[id]){S.ex[id]=1;addPts(20*x.lv)}else toast('صح ✅');}else toast('فاضل '+AR(res.filter(r=>!r.ok).length)+' حاجة');$('#cres',v).scrollIntoView({behavior:'smooth',block:'center'})};
  const a=$('#eai',v);if(a)a.onclick=()=>go('coach',{ask:`ده تمرين عملي: "${x.task}"\nوده الكود بتاعي:\n\`\`\`html\n${E.files.html}\n\`\`\`\n\`\`\`css\n${E.files.css}\n\`\`\`\nراجعه وقولي الغلط فين من غير ما تحل التمرين كله.`})};

VIEWS.pexam=(v,key)=>{const def=key==='r'?{t:'امتحان عملي عشوائي',min:30,ids:shuffle(PR.ex.map(e=>e.id)).slice(0,5),n:5}:PR.exams[+key];if(!def){go('lab',null,{replace:true});return}
  const ids=key==='r'?def.ids:shuffle(def.ids).slice(0,4);const tasks=ids.map(id=>PR.ex.find(e=>e.id===id));const work=tasks.map(t=>({html:t.html,css:t.css}));
  let i=0,left=def.min*60,ended=false;const tick=setInterval(()=>{left--;const el=$('#ptm');if(el)el.textContent=fmtT(left);if(left<=0)finish()},1000);
  const fmtT=s=>String(Math.floor(Math.max(0,s)/60)).padStart(2,'0')+':'+String(Math.max(0,s)%60).padStart(2,'0');
  onBack=()=>{confirmBox('تسيب الامتحان؟','هيتصحح على اللي كتبته لحد دلوقتي.',finish,'سلّم وأخرج','كمّل');return false};
  const finish=()=>{if(ended)return;ended=true;clearInterval(tick);onBack=null;let tot=0,got=0;const per=tasks.map((t,k)=>{const r=runChecks(work[k].html,work[k].css,t.chk);tot+=r.length;got+=r.filter(x=>x.ok).length;return r});
    const p=Math.round(got/tot*100),g=grade(p);addPts(Math.round(p/2),true);S.hist.unshift({t:def.t,m:'practical',p,n:tasks.length,d:Date.now()});save();
    v.innerHTML=`<div class="head"><div><div class="cap">${esc(def.t)}</div><div class="lt">${g.e} ${g.t}</div></div><button class="btn gray" id="pb">رجوع</button></div>
     <div class="card" style="display:flex;gap:24px;align-items:center">${ring(p,'الدرجة',p>=65?'var(--green)':'var(--orange)')}<div><div class="t2">${AR(got)} من ${AR(tot)} نقطة تصحيح</div><div class="sub">+${AR(Math.round(p/2))} نقطة</div></div></div>
     ${tasks.map((t,k)=>`<div class="sec">${AR(k+1)}. ${esc(t.t)}</div><div class="card">${per[k].map(r=>`<div class="chk"><i style="background:${r.ok?'var(--green)':'var(--red)'}">${r.ok?'✓':'✗'}</i><span>${esc(r.d)}</span></div>`).join('')}${per[k].every(r=>r.ok)?'':`<div class="codebox" style="margin-top:10px">💡 ${esc(t.hint)}</div>`}</div>`).join('')}`;
    $('#pb',v).onclick=()=>history.back()};
  const draw=()=>{const t=tasks[i];v.innerHTML=`<div class="qtop"><span class="badge o" style="font-size:1.05rem;direction:ltr" id="ptm">${fmtT(left)}</span><div class="bar"><i style="width:${i/tasks.length*100}%"></i></div><b class="small">${AR(i+1)} / ${AR(tasks.length)}</b><button class="btn green" id="psub" style="min-height:48px">تسليم</button></div>
    ${taskBlock(t,i+1)}${editorHTML('ed3',{reset:true})}<div class="qnav"><button class="btn gray" id="pp" ${i===0?'disabled':''}>→ السابقة</button><button class="btn" id="pn" ${i===tasks.length-1?'disabled':''}>المسألة اللي بعدها ←</button></div>`;
    mountEditor($('#ed3',v),work[i],f=>{work[i]={html:f.html,css:f.css}});
    $('#pp',v).onclick=()=>{i--;draw()};$('#pn',v).onclick=()=>{i++;draw()};$('#psub',v).onclick=()=>confirmBox('تسلّم؟','هيتصحح دلوقتي.',finish,'سلّم','لأ')};
  draw();const obs=new MutationObserver(()=>{if(!document.body.contains(v)){clearInterval(tick);obs.disconnect()}});obs.observe($('#main'),{childList:true})};
/* ---------- coach / assistant ---------- */
function localCoach(){const wk=weakConcepts(),p=P();
  if(!S.diag)return `${ya()}، أول خطوة: اختبار تشخيصي صغير (٢٤ سؤال) عشان أعرف أبدأ معاك منين.`;
  if(wk.length)return `${ya()}، أكتر حاجة محتاجة شغل دلوقتي هي "${wk[0].c.t}" في درس ${wk[0].l.title}. خلّيني أشرحهالك في دقيقتين وبعدين سؤال واحد.`;
  const notChecked=LESSONS.find(l=>S.checks[l.id]==null);if(notChecked)return `مستواك حلو ${ya()} 👌 تعالى نقفل درس "${notChecked.title}" باختبار فهم سريع.`;
  return `إنت ماشي ممتاز ${ya()} 🔥 جرّب امتحان آخر السنة وشوف هتقفل كام.`}
let coachSession=false;
async function coachCard(box){if(!box)return;const msg=localCoach();
  box.innerHTML=`<div class="card" style="margin-top:16px;display:flex;gap:16px;align-items:flex-start"><span style="font-size:2.2rem">🤖</span><div style="flex:1"><div class="t3">${aiOn()?'مساعدك':'المتابعة'}</div><p id="cm" style="margin-top:6px">${esc(msg)}</p></div><button class="btn sec2" id="cgo" style="min-height:48px">كلّمني</button></div>`;
  $('#cgo',box).onclick=()=>go('coach');
  if(aiOn()&&!coachSession){coachSession=true;const today=new Date().toDateString();
    if(S.coach&&S.coach.d===today&&S.coach.p===S.points){$('#cm',box).innerHTML=md(S.coach.t);return}
    $('#cm',box).innerHTML='<span class="typing"><i></i><i></i><i></i></span>';
    try{const t=await aiChat([{role:'user',content:`أنا لسه فاتح التطبيق. حالتي: ${S.diag?'عملت التشخيصي ونسبتي '+S.diag.p+'٪':'لسه ما عملتش التشخيصي'}. آخر نتايج: ${S.hist.slice(0,3).map(h=>h.t+' '+h.p+'٪').join('، ')||'مفيش'}. رحّب بيا في سطرين وقولي أعمل إيه دلوقتي بالظبط (خطوة واحدة).`}],220);
      S.coach={d:today,p:S.points,t};save();const el=$('#cm');if(el)el.innerHTML=md(t)}catch(e){const el=$('#cm');if(el)el.textContent=msg}}
  else if(aiOn()&&S.coach)$('#cm',box).innerHTML=md(S.coach.t)}

VIEWS.coach=(v,arg)=>{
  if(!aiOn()){localTutor(v);return}
  v.innerHTML=`<div class="head"><div><div class="cap">${esc(PROVS[S.ai.prov].n)} • ${esc(S.ai.model||PROVS[S.ai.prov].model||'')}</div><div class="lt">🤖 المساعد</div></div><button class="btn gray" id="cclr">محادثة جديدة</button></div>
   <div class="chips"><button class="chip" data-s="ابدأ معايا جلسة مذاكرة: اختار أضعف نقطة عندي، اشرحها في سطرين، واسألني سؤال واحد وانتظر إجابتي.">🎯 جلسة مذاكرة</button><button class="chip" data-s="اسألني ٥ أسئلة على المنهج واحد واحد، وبعد كل إجابة صححلي.">❓ اسألني</button><button class="chip" data-s="لخّصلي أهم ٥ حاجات ممكن ييجوا في الامتحان.">⭐ أهم حاجات</button><button class="chip" data-s="اشرحلي الفرق بين padding و margin بمثال، وبعدين اديني تمرين صغير.">💻 سؤال عملي</button></div>
   <div class="chat" id="chat"></div><form class="composer glass" id="cf"><input id="ci" placeholder="اكتب سؤالك…" autocomplete="off"><button class="btn" style="min-height:52px">إرسال</button></form>`;
  const chat=$('#chat',v);const drawMsgs=()=>{chat.innerHTML=S.chat.length?S.chat.map(m=>`<div class="msg ${m.role==='user'?'me':'ai'}">${m.role==='user'?esc(m.content).replace(/\n/g,'<br>'):md(m.content)}</div>`).join(''):`<div class="empty"><div class="em">👋</div><div class="t2">أهلًا ${esc(ya())}</div><p>اسألني في أي حاجة في المنهج، أو اختار من فوق.</p></div>`};
  let busy=false;const send=async t=>{t=(t||'').trim();if(!t||busy)return;busy=true;S.chat.push({role:'user',content:t});S.chat=S.chat.slice(-30);save();drawMsgs();
    const w=document.createElement('div');w.className='msg ai';w.innerHTML='<span class="typing"><i></i><i></i><i></i></span>';chat.appendChild(w);w.scrollIntoView({behavior:'smooth'});
    try{const r=await aiChat(S.chat.slice(-14));S.chat.push({role:'assistant',content:r});save()}catch(e){S.chat.push({role:'assistant',content:'⚠️ حصلت مشكلة: '+e.message+'\nاتأكد من المفتاح والنت من الإعدادات.'})}
    busy=false;if(document.body.contains(chat)){drawMsgs();const l=chat.lastElementChild;l&&l.scrollIntoView({behavior:'smooth',block:'start'})}};
  drawMsgs();$('#cf',v).onsubmit=e=>{e.preventDefault();const i=$('#ci',v);send(i.value);i.value=''};
  $$('[data-s]',v).forEach(b=>b.onclick=()=>send(b.dataset.s));$('#cclr',v).onclick=()=>{S.chat=[];save();drawMsgs()};
  if(arg&&arg.ask){history.replaceState(Object.assign({},cur,{arg:null}),'');send(arg.ask)}
  else{const l=chat.lastElementChild;l&&l.scrollIntoView()}};

/* tutor without AI: step-by-step local session */
function localTutor(v){const wk=weakConcepts();
  v.innerHTML=`<div class="head"><div><div class="cap">متابعة من غير إنترنت</div><div class="lt">🤖 المساعد</div></div></div>
   <div class="card"><div class="t2">${esc(localCoach())}</div><div class="btns" style="margin-top:18px"><button class="btn" id="tgo">${!S.diag?'ابدأ التشخيصي':wk.length?'اشرحلي واسألني':'امتحان سريع ٢٠ سؤال'}</button></div></div>
   <div class="card" style="margin-top:16px"><div class="t3">عايز مساعد ذكي يرد على أسئلتك؟</div><p class="sub" style="margin:8px 0 14px">ضيف مفتاح API (Gemini أو OpenAI أو غيرهم) وهيتابع معاك خطوة بخطوة ويشرحلك أي غلطة بالمصري.</p><button class="btn sec2" id="tai">➕ ضيف المساعد</button></div>
   ${wk.length?`<div class="sec">ترتيب مذاكرتك المقترح</div><div class="list">${wk.slice(0,8).map((w,i)=>`<button class="row" data-l="${w.l.id}" data-c="${w.c.id}"><span class="ic" style="background:${w.l.color}">${AR(i+1)}</span><span class="tx"><b>${esc(w.c.t)}</b><small>${esc(w.l.title)} • إتقانك ${AR(Math.round(w.m*100))}٪</small></span><span class="chev">›</span></button>`).join('')}</div>`:''}`;
  $('#tgo',v).onclick=()=>{if(!S.diag)startDiag();else if(wk.length)go('weak');else go('run',{cfg:{title:'امتحان سريع',mode:'practice',items:pickMix(20,{tf:40,mcq:40,essay:20},null,'quick')}})};
  $('#tai',v).onclick=()=>go('settings',{ai:1});$$('[data-l]',v).forEach(b=>b.onclick=()=>conceptSheet(b.dataset.l,b.dataset.c))}

/* ---------- settings ---------- */
VIEWS.settings=(v,arg)=>{const p=P();
  v.innerHTML=`<div class="head"><div class="lt">⚙️ الإعدادات</div><button class="btn gray" id="xb">رجوع</button></div>
   <div class="sec">إنت</div><div class="list"><button class="row" id="xprof"><span class="ic" style="background:#007AFF">${(DREAMS.find(d=>d.id===p.dream)||{}).e||'🙂'}</span><span class="tx"><b>${esc(title())}</b><small>غيّر الاسم أو اللقب</small></span><span class="chev">›</span></button></div>
   <div class="sec">المساعد الذكي</div><div class="card" id="xai"></div>
   <div class="sec">الشكل والأداء</div><div class="list">
    <div class="row noic"><span class="tx"><b>المظهر</b></span><div class="seg" style="margin:0;min-width:300px">${[['auto','تلقائي'],['light','فاتح'],['dark','غامق']].map(([k,t])=>`<button data-th="${k}" class="${S.theme===k?'on':''}">${t}</button>`).join('')}</div></div>
    <div class="row noic"><span class="tx"><b>وضع الأداء العالي</b><small>يوقف تأثير الزجاج والحركات — للأجهزة الضعيفة</small></span><button class="switch ${S.perf?'on':''}" id="xperf"></button></div></div>
   <div class="sec">البيانات</div><div class="list"><button class="row noic" id="xexp"><span class="tx"><b>نسخة احتياطية من تقدمك</b><small>انسخ الكود واحفظه</small></span></button><button class="row noic" id="ximp"><span class="tx"><b>استرجاع نسخة احتياطية</b></span></button><button class="row noic" id="xrst"><span class="tx"><b style="color:var(--red)">امسح كل التقدم وابدأ من الأول</b></span></button></div>
   <p class="cap" style="text-align:center;margin:24px">ذاكرلي ICT • الإصدار 3.0 • ${AR(QS.length)} سؤال • كل البيانات محفوظة على جهازك</p>`;
  $('#xb',v).onclick=()=>history.back();aiForm($('#xai',v),()=>{toast('اتحفظ ✅');coachSession=false;S.coach=null;save()});
  if(arg&&arg.ai)$('#xai',v).scrollIntoView();
  $$('[data-th]',v).forEach(b=>b.onclick=()=>{S.theme=b.dataset.th;save();applyTheme();$$('[data-th]',v).forEach(x=>x.classList.toggle('on',x===b))});
  $('#xperf',v).onclick=e=>{S.perf=!S.perf;save();applyTheme();e.currentTarget.classList.toggle('on',S.perf)};
  $('#xprof',v).onclick=()=>onboardingProfile();
  $('#xexp',v).onclick=()=>{const d=JSON.stringify(Object.assign({},S,{ai:Object.assign({},S.ai,{key:''})}));sheet(`<div class="t2">نسخة احتياطية</div><p class="sub small" style="margin:8px 0">(من غير مفتاح الـ API)</p><textarea class="field" style="height:200px;padding:14px;direction:ltr;font-size:.75rem">${esc(d)}</textarea><button class="btn wide" id="cp">انسخ</button>`,(el,close)=>{$('#cp',el).onclick=()=>{const t=$('textarea',el);t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('اتنسخ ✅'),()=>{document.execCommand('copy');toast('اتنسخ ✅')})}catch(e){document.execCommand('copy');toast('اتنسخ ✅')}close()}})};
  $('#ximp',v).onclick=()=>sheet(`<div class="t2">استرجاع</div><textarea class="field" style="height:200px;padding:14px;direction:ltr;font-size:.75rem" placeholder="الصق الكود هنا"></textarea><button class="btn wide" id="ld">استرجع</button>`,(el,close)=>{$('#ld',el).onclick=()=>{try{const d=JSON.parse($('textarea',el).value);const key=S.ai.key;S=Object.assign({},DEF,d);if(!S.ai.key)S.ai.key=key;save();close();toast('رجع تقدمك ✅');boot()}catch(e){toast('الكود مش سليم')}}});
  $('#xrst',v).onclick=()=>confirmBox('متأكد؟','كل النقاط والنتايج والإعدادات هتتمسح.',()=>{localStorage.removeItem(KEY);location.reload()},'امسح','لأ')};
function onboardingProfile(){const p=Object.assign({},P());
  sheet(`<div class="t2">بياناتك</div><input class="field" id="pn" value="${esc(p.name)}" maxlength="20"><div class="choices" style="grid-template-columns:1fr 1fr"><button class="choice ${p.g==='m'?'on':''}" data-g="m"><span>👦</span>ولد</button><button class="choice ${p.g==='f'?'on':''}" data-g="f"><span>👧</span>بنت</button></div>
   <div class="choices">${DREAMS.map(d=>`<button class="choice ${p.dream===d.id?'on':''}" data-d="${d.id}"><span>${d.e}</span>${p.g==='f'?d.f:d.m}</button>`).join('')}</div><button class="btn wide" id="ps">حفظ</button>`,
  (el,close)=>{$$('[data-g]',el).forEach(b=>b.onclick=()=>{p.g=b.dataset.g;$$('[data-g]',el).forEach(x=>x.classList.toggle('on',x===b));$$('[data-d]',el).forEach(x=>{const d=DREAMS.find(y=>y.id===x.dataset.d);x.lastChild.textContent=p.g==='f'?d.f:d.m})});
   $$('[data-d]',el).forEach(b=>b.onclick=()=>{p.dream=b.dataset.d;$$('[data-d]',el).forEach(x=>x.classList.toggle('on',x===b))});
   $('#ps',el).onclick=()=>{p.name=$('#pn',el).value.trim()||p.name;S.profile=p;save();close();updateSide();render(cur);toast('اتحفظ ✅')}})}

/* ---------- boot ---------- */
window.onAndroidBack=()=>{const sh=$$('.sheetbg');if(sh.length){sh[sh.length-1].remove();return true}
  if($('.ob'))return false;if(!$('#fx')&&cur.view==='home'&&!(history.state&&history.state.fx))return false;history.back();return true};
window.onAppPause=()=>{window.__appPause&&window.__appPause()};
function boot(){applyTheme();buildNav();
  if(!S.profile){onboarding(start=>{updateSide();history.replaceState({tab:'home',view:'home'},'');render({tab:'home',view:'home'});if(start)startDiag()})}
  history.replaceState({tab:'home',view:'home'},'');render({tab:'home',view:'home'})}
boot();
