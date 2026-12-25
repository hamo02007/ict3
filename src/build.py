import re,json,random,os,collections
random.seed(7)
D=os.path.dirname(os.path.abspath(__file__))
def norm(s): return re.sub(r'[\s\.،,؟?!"“”]+','',s)
Q=[];seen=set()
def add(q):
    k=norm(q['q'])+('|'+q['o'][0] if q.get('o') else '|'+str(q.get('a')))
    if k in seen: return False
    seen.add(k);Q.append(q);return True
# ---------- originals ----------
statements=collections.defaultdict(lambda:{'t':[],'f':[]})
for fn in ['orig1.txt','orig2.txt','orig3.txt','orig4.txt']:
    les=src=None
    for line in open(os.path.join(D,fn),encoding='utf8'):
        line=line.strip()
        if not line: continue
        if line.startswith('@'):
            les,src=[x.strip() for x in line[1:].split('|')];continue
        k=line[:2].strip();body=line[2:].strip()
        parts=[p.strip() for p in body.split('||')]
        if k in('T+','T-'):
            q={'l':les,'s':src,'k':'tf','q':parts[0],'a':1 if k=='T+' else 0,'x':parts[1] if len(parts)>1 else ''}
            add(q);statements[les]['t' if k=='T+' else 'f'].append(parts[0])
        else:
            opts=[o.strip() for o in parts[1].split(';;')]
            assert len(opts)==4,(line)
            kind={'M':'mcq','F':'fill','E':'essay'}[k]
            add({'l':les,'s':src,'k':kind,'q':parts[0],'o':opts,'x':parts[2] if len(parts)>2 else ''})
NORIG=len(Q)
# ---------- generated ----------
GS='أسئلة إضافية (مستوى أعلى)'
gen=[]
facts=collections.defaultdict(list)
for fn in ['facts1.txt','facts2.txt']:
    les=None
    for line in open(os.path.join(D,fn),encoding='utf8'):
        line=line.strip()
        if not line: continue
        if line.startswith('@'): les=line[1:].strip();continue
        p=[x.strip() for x in line.split('||')]
        opts=[o.strip() for o in p[1].split(';;')];assert len(opts)==4,line
        f={'l':les,'q':p[0].replace('مركب: ',''),'o':opts,'t':p[2],'f':p[3],'x':p[4],'e':p[5] if len(p)>5 else ''}
        facts[les].append(f)
        statements[les]['t'].append(f['t']);statements[les]['f'].append(f['f'])
pri=[]  # (priority, q)
for les,fs in facts.items():
    for f in fs:
        pri.append((0,{'l':les,'s':GS,'k':'mcq','q':f['q'],'o':f['o'],'x':f['x']}))
        pri.append((0,{'l':les,'s':GS,'k':'tf','q':f['t'],'a':1,'x':f['x']}))
        pri.append((1,{'l':les,'s':GS,'k':'tf','q':f['f'],'a':0,'x':f['x']}))
        if f['e']: pri.append((0,{'l':les,'s':GS,'k':'essay','q':f['e'],'o':f['o'],'x':f['x']}))
# code tables
TAGS=[('<html>','الإطار العام الذي يحتوي جميع عناصر الصفحة'),('<head>','معلومات للمتصفح لا تظهر للمستخدم مثل العنوان وربط CSS'),('<title>','عنوان الصفحة الظاهر في تبويب المتصفح'),('<body>','كل المحتوى الذي يظهر للمستخدم'),('<h1>','العنوان الرئيسي الأكبر في الصفحة'),('<h2>','عنوان فرعي أصغر من العنوان الرئيسي'),('<p>','فقرة نصية'),('<br>','النزول إلى سطر جديد'),('<div>','حاوية لتجميع العناصر وتنظيمها'),('<header>','الجزء العلوي (رأس) الصفحة'),('<section>','قسم من أقسام محتوى الصفحة'),('<footer>','الجزء السفلي (تذييل) الصفحة'),('<link>','ربط ملف CSS خارجي بالصفحة'),('<style>','كتابة تنسيقات CSS داخلية في الصفحة')]
PROPS=[('color','تغيير لون النص'),('background-color','تغيير لون الخلفية'),('text-align','محاذاة النص مثل توسيطه'),('font-size','تغيير حجم الخط'),('font-weight','جعل الخط عريضًا'),('font-family','تحديد نوع الخط'),('width','تحديد عرض العنصر'),('margin','المسافة خارج حدود العنصر'),('padding','المسافة بين حدود العنصر ومحتواه'),('border','إضافة إطار حول العنصر'),('height','تحديد ارتفاع العنصر')]
def others(lst,i,n=3):
    o=[x for j,x in enumerate(lst) if j!=i];random.shuffle(o);return o[:n]
for i,(t,d) in enumerate(TAGS):
    L='u2l3'
    pri.append((0,{'l':L,'s':GS,'k':'mcq','q':f'أي وسم يُستخدم لـ: {d}؟','o':[t]+[x[0] for x in others(TAGS,i)],'x':f'{t} = {d}.'}))
    pri.append((1,{'l':L,'s':GS,'k':'mcq','q':f'ما وظيفة الوسم {t}؟','o':[d]+[x[1] for x in others(TAGS,i)],'x':f'{t} = {d}.'}))
    pri.append((1,{'l':L,'s':GS,'k':'tf','q':f'يُستخدم الوسم {t} لـ {d}.','a':1,'x':''}))
    w=others(TAGS,i,1)[0]
    pri.append((2,{'l':L,'s':GS,'k':'tf','q':f'يُستخدم الوسم {t} لـ {w[1]}.','a':0,'x':f'ده شغل {w[0]}؛ أما {t} فـ{d}.'}))
for i,(p,d) in enumerate(PROPS):
    L='u2l2' if i%2 else 'u2l3'
    pri.append((0,{'l':L,'s':GS,'k':'mcq','q':f'أي خاصية CSS تُستخدم لـ {d}؟','o':[p]+[x[0] for x in others(PROPS,i)],'x':f'{p} = {d}.'}))
    pri.append((0,{'l':L,'s':GS,'k':'fill','q':f'تُستخدم الخاصية ...... في CSS لـ {d}.','o':[p]+[x[0] for x in others(PROPS,i)],'x':''}))
    pri.append((1,{'l':L,'s':GS,'k':'tf','q':f'الخاصية {p} في CSS تُستخدم لـ {d}.','a':1,'x':''}))
    w=others(PROPS,i,1)[0]
    pri.append((2,{'l':L,'s':GS,'k':'tf','q':f'الخاصية {p} في CSS تُستخدم لـ {w[1]}.','a':0,'x':f'ده شغل {w[0]}؛ أما {p} فـ{d}.'}))
CODE=[('p { color: red; }','يجعل لون نص الفقرات أحمر',['يجعل خلفية الفقرات حمراء','يوسط الفقرات','يجعل الفقرات عريضة']),
('body { background-color: lightcyan; }','يلون خلفية الصفحة كلها سماوي فاتح',['يلون النص سماوي','يوسط الصفحة','يكبر الخط']),
('h1 { text-align: center; }','يوسط العنوان الرئيسي أفقيًا',['يجعل العنوان عريضًا','يلون العنوان','يخفي العنوان']),
('h2 { font-weight: bold; }','يجعل العناوين الفرعية بخط عريض',['يلونها أزرق','يصغرها','يوسطها']),
('.container { width: 80%; }','يجعل عرض الحاوية 80% من الصفحة',['يجعل ارتفاعها 80%','يلونها','يوسط النص فقط']),
('.container { margin: auto; }','يوسط الحاوية أفقيًا',['يضيف إطارًا','يلون الخلفية','يكبر الخط']),
('header { padding: 10px; }','يضيف فراغًا داخليًا 10 بكسل في الرأس',['يضيف مسافة خارجية 10 بكسل','يجعل عرض الرأس 10 بكسل','يكبر الخط 10 بكسل']),
('p { font-size: 20px; }','يجعل حجم خط الفقرات 20 بكسل',['يجعل عرض الفقرة 20 بكسل','يضيف فراغًا 20 بكسل','يلون الفقرة']),
('div { border: 2px solid black; }','يضيف إطارًا أسود سمكه 2 بكسل حول الحاوية',['يلون الخلفية أسود','يجعل الخط أسود عريض','يوسط الحاوية']),
('<p style="color: blue;">مرحبا</p>','Inline CSS يلون هذه الفقرة فقط بالأزرق',['External CSS لكل الموقع','Internal CSS للصفحة كلها','وسم لربط ملف خارجي']),
('<style> h1 { color: green; } </style>','Internal CSS يلون كل h1 في هذه الصفحة أخضر',['Inline CSS لعنصر واحد','External CSS لكل الموقع','ربط بملف style.css']),
('<link rel="stylesheet" href="style.css">','ربط الصفحة بملف التنسيق الخارجي style.css',['إضافة صورة اسمها style','فتح رابط لموقع خارجي','كتابة عنوان التبويب']),
('<title>مدرستي</title>','يكتب "مدرستي" في تبويب المتصفح',['يكتب "مدرستي" كعنوان كبير وسط الصفحة','يكتب "مدرستي" في أسفل الصفحة','لا يظهر في أي مكان']),
('<h1>مدرسة النور</h1>','عنوان رئيسي كبير داخل الصفحة',['عنوان التبويب','عنوان فرعي صغير','تذييل الصفحة']),
('<footer>جميع الحقوق محفوظة</footer>','يظهر النص في الجزء السفلي من الصفحة',['يظهر في تبويب المتصفح','يظهر كعنوان رئيسي','لا يظهر للمستخدم'])]
for i,(c,r,ds) in enumerate(CODE):
    L='u2l3' if i<9 or i>11 else 'u2l2'
    pri.append((0,{'l':L,'s':GS,'k':'mcq','q':f'ما نتيجة الكود التالي؟ {c}','o':[r]+ds,'x':''}))
    pri.append((1,{'l':L,'s':GS,'k':'tf','q':f'الكود {c} {r}.','a':1,'x':''}))
    pri.append((2,{'l':L,'s':GS,'k':'essay','q':f'اشرح وظيفة الكود: {c}','o':[r]+ds,'x':''}))
# which-true / which-false mcqs from statement pools
for les,st in statements.items():
    T=list(dict.fromkeys(st['t']));F=list(dict.fromkeys(st['f']))
    random.shuffle(T);random.shuffle(F)
    for i,t in enumerate(T):
        if len(F)>=3: pri.append((3,{'l':les,'s':GS,'k':'mcq','q':'أي العبارات التالية صحيحة؟','o':[t]+random.sample(F,3),'x':''}))
    for i,f in enumerate(F):
        if len(T)>=3: pri.append((4,{'l':les,'s':GS,'k':'mcq','q':'أي العبارات التالية خاطئة؟','o':[f]+random.sample(T,3),'x':'العبارة دي هي الغلط، والباقي صح.'}))
need=1000-NORIG
pri.sort(key=lambda x:x[0])
# balance: take priority tiers in order; within tier 3/4 round-robin by lesson
added=0
for p,q in pri:
    if added>=need: break
    if p>=3: continue
    if add(q): added+=1
pool=collections.defaultdict(list)
for p,q in pri:
    if p>=3: pool[q['l']].append(q)
for k in pool: random.shuffle(pool[k])
les=sorted(pool)
i=0
while added<need:
    l=les[i%len(les)];i+=1
    if pool[l]:
        q=pool[l].pop()
        # unique key for which-true: include first option
        if add(q): added+=1
    if all(not pool[x] for x in les): break
for n,q in enumerate(Q,1): q['id']=n
print('orig',NORIG,'gen',added,'total',len(Q))
print(collections.Counter(q['l'] for q in Q))
print(collections.Counter(q['k'] for q in Q))
open(os.path.join(D,'..','js','questions.js'),'w',encoding='utf8').write('window.QUESTIONS='+json.dumps(Q,ensure_ascii=False,separators=(',',':'))+';')
