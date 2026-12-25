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
