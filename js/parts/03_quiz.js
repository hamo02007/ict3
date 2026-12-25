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
