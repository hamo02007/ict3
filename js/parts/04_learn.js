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
