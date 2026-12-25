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
