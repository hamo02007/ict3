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
