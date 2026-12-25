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
