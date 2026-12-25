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
