import json,os
D=os.path.dirname(os.path.abspath(__file__))
SCHOOL='''<html>
<head>
  <title>بيانات المدرسة</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>مدرسة النور الإعدادية</h1>
    </header>
    <section>
      <h2>معلومات أساسية</h2>
      اسم المدرسة: مدرسة النور الإعدادية <br><br>
      العنوان: شارع الجمهورية <br><br>
      رقم الهاتف: 0123456789 <br><br>
      البريد الإلكتروني: school@mail.com
    </section>
    <section>
      <h2>أنشطة المدرسة</h2>
      النشاط الرياضي <br><br>
      النشاط الفني
    </section>
    <footer>
      <p>&copy; 2025 بيانات المدرسة</p>
    </footer>
  </div>
</body>
</html>'''
STUDENT='''<html>
<head>
  <title>بيانات الطالب</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <header>
      <h1>بيانات الطالب</h1>
    </header>
    <section>
      <h2>معلومات شخصية</h2>
      اسم الطالب: أحمد محمد <br><br>
      تاريخ الميلاد: 1/1/2012 <br><br>
      الصف الدراسي: الثاني الإعدادي <br><br>
      محل الإقامة: طنطا
    </section>
    <section>
      <h2>معلومات الاتصال</h2>
      رقم هاتف ولي الأمر: 0100000000 <br><br>
      البريد الإلكتروني للطالب: student@mail.com
    </section>
    <footer>
      <p>&copy; 2025 بيانات الطالب</p>
    </footer>
  </div>
</body>
</html>'''
STYLE='''body {
  text-align: center;
  font-weight: bold;
}
.container {
  width: 80%;
  margin: auto;
  background-color: lightcyan;
}
header {
  padding: 10px;
  color: white;
  background-color: darkblue;
}
section {
  padding: 15px;
}
h2 {
  padding-bottom: 10px;
  color: blue;
  border-bottom: 5px solid blue;
}
footer {
  padding: 5px 0;
  color: white;
  background-color: black;
}'''
MYHTML='''<html>
<head>
  <link rel="stylesheet" href="mystyle.css">
</head>
<body>
  <h1>هنا عنوان الصفحة</h1>
  <p>هنا يظهر المحتوى</p>
</body>
</html>'''
MYCSS='''body {background-color: lightblue;}
h1 {color: brown; font-size: 24px;}'''
INLINE='''<html>
<body>
  <h1 style="color: red;">عنوان أحمر</h1>
  <p style="font-size: 20px;">فقرة حجم خطها 20 بكسل</p>
</body>
</html>'''
INTERNAL='''<html>
<head>
  <style>
    body {background-color: lightyellow;}
    h1 {color: green;}
  </style>
</head>
<body>
  <h1>عنوان أخضر</h1>
  <p>التنسيق مكتوب جوه الصفحة نفسها</p>
</body>
</html>'''
SKEL='''<html>
<head>
  <title>صفحتي</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>

</body>
</html>'''

# كل كود: عنوان، الدرس، الكود، شرح سطر بسطر [جزء من الكود, شرح مصري]، غلطات شائعة
CODES=[
 {'id':'syntax','t':'الصيغة العامة لكود CSS','l':'u2l2','lang':'css','code':'h1 {color: brown;}',
  'lines':[['h1','ده الـ Selector (المحدد): بتقول للمتصفح "هنسق مين؟" — هنا كل عناوين h1.'],['{ }','الأقواس المعقوفة دي العلبة اللي بنحط فيها التنسيقات.'],['color','ده الـ Property (الخاصية): "هغير إيه؟" — هنا لون الخط.'],[':','النقطتين بتفصل الخاصية عن قيمتها.'],['brown','ده الـ Value (القيمة): "هغيره لإيه؟" — بني.'],[';','الفاصلة المنقوطة بتقفل السطر، ولو نسيتها السطر اللي بعده ممكن يبوظ.']],
  'mist':['تكتب الخاصية بره الأقواس { }','تنسى : بين الخاصية والقيمة','تنسى ; في آخر كل سطر'],
  'mem':'Selector { Property : Value ; } ← "مين { إيه : لإيه ; }"'},
 {'id':'inline','t':'الطريقة ١: Inline CSS (مضمّنة)','l':'u2l2','lang':'html','code':INLINE,
  'lines':[['style="color: red;"','بتكتب التنسيق جوه الوسم نفسه في خاصية style. بيأثر على العنصر ده بس.'],['font-size: 20px;','حجم الخط ٢٠ بكسل — للفقرة دي لوحدها.']],
  'mist':['تفتكر إنها بتأثر على كل الصفحة — لأ، على عنصر واحد بس','مش مناسبة للمواقع الكبيرة لأنك هتكرر الكود'],
  'mem':'Inline = عنصر واحد'},
 {'id':'internal','t':'الطريقة ٢: Internal CSS (داخلية)','l':'u2l2','lang':'html','code':INTERNAL,
  'lines':[['<style>','وسم style بيتكتب جوه head، وجواه أكواد CSS عادية.'],['body {background-color: lightyellow;}','خلفية الصفحة كلها أصفر فاتح.'],['h1 {color: green;}','كل عناوين h1 في الصفحة دي لونها أخضر.']],
  'mist':['تكتب style جوه body بدل head','تفتكر إنها بتأثر على صفحات تانية — لأ، الصفحة دي بس'],
  'mem':'Internal = صفحة واحدة'},
 {'id':'external','t':'الطريقة ٣: External CSS (خارجية) — مثال الكتاب','l':'u2l2','lang':'html','code':MYHTML,'css':MYCSS,
  'lines':[['<link rel="stylesheet" href="mystyle.css">','ده أهم سطر! بيربط الصفحة بملف CSS خارجي. بيتكتب جوه head.'],['rel="stylesheet"','بتقول للمتصفح: "الملف ده ملف تنسيقات، حمّله وطبّقه".'],['href="mystyle.css"','اسم ملف الـ CSS ومكانه (هنا في نفس الفولدر).'],['body {background-color: lightblue;}','(في ملف CSS) خلفية الصفحة أزرق فاتح.'],['h1 {color: brown; font-size: 24px;}','(في ملف CSS) العنوان بني وحجمه ٢٤ بكسل.']],
  'mist':['تحط وسوم HTML جوه ملف .css — ممنوع!','تكتب link جوه body بدل head','تغلط في اسم الملف في href فالتنسيق ميطبقش'],
  'mem':'External = كل الموقع من ملف واحد • link جوه head • rel + href'},
 {'id':'school','t':'مشروع الكتاب: صفحة بيانات المدرسة school.htm','l':'u2l3','lang':'html','code':SCHOOL,'css':STYLE,
  'lines':[['<html>','العنصر الأساسي اللي فيه الصفحة كلها.'],['<head>','معلومات للمتصفح — مبتظهرش في محتوى الصفحة.'],['<title>بيانات المدرسة</title>','العنوان اللي بيظهر في تاب المتصفح.'],['<link rel="stylesheet" href="style.css">','بيربط الصفحة بملف style.css.'],['<body>','هنا كل اللي المستخدم بيشوفه.'],['<div class="container">','حاوية (علبة) بتلم المحتوى. class="container" بيربطها بتنسيق .container في ملف CSS.'],['<header>','الجزء العلوي، وفيه العنوان الرئيسي.'],['<h1>','عنوان رئيسي.'],['<section>','قسم من المحتوى. الصفحة فيها قسمين: معلومات أساسية وأنشطة.'],['<h2>','عنوان فرعي للقسم.'],['<br>','ينزل سطر جديد (ملوش وسم قفل).'],['<footer>','الجزء السفلي — حقوق النشر أو التواصل.'],['&copy;','رمز حقوق النشر ©.'],['</div>','قفل الحاوية.']],
  'mist':['تنسى تقفل div أو section','تكتب class="container" وتنسى النقطة في ملف CSS (.container)','تحط title جوه body'],
  'mem':'head (title + link) ← body ← div.container ← header / section / section / footer'},
 {'id':'student','t':'مشروع الكتاب: صفحة بيانات الطالب student.htm','l':'u2l3','lang':'html','code':STUDENT,'css':STYLE,
  'lines':[['<title>بيانات الطالب</title>','عنوان التاب.'],['<link rel="stylesheet" href="style.css">','نفس ملف التنسيق بتاع صفحة المدرسة — ده سر إن الصفحتين شكلهم واحد.'],['<section> معلومات شخصية','القسم الأول: الاسم والميلاد والصف والإقامة.'],['<section> معلومات الاتصال','القسم التاني: تليفون ولي الأمر والإيميل.']],
  'mist':['تعمل ملف CSS مختلف لكل صفحة — الكتاب بيستخدم ملف واحد للصفحتين'],
  'mem':'صفحتين + ملف style.css واحد = تصميم موحد'},
 {'id':'style','t':'مشروع الكتاب: ملف التنسيق style.css','l':'u2l3','lang':'css','code':STYLE,
  'lines':[['text-align: center;','يوسّط النصوص.'],['font-weight: bold;','يخلي الكتابة عريضة (Bold).'],['.container','النقطة معناها class. ده بيتحكم في الحاوية div.'],['width: 80%;','عرض الحاوية ٨٠٪ من عرض الصفحة.'],['margin: auto;','يوسّط الحاوية أفقيًا (مسافة متساوية يمين وشمال).'],['background-color: lightcyan;','خلفية الحاوية سماوي فاتح.'],['padding: 10px;','مسافة ١٠ بكسل جوه الـ header حوالين الكلام.'],['color: white;','لون الخط أبيض.'],['background-color: darkblue;','خلفية الشريط العلوي أزرق غامق.'],['padding: 15px;','مسافة داخلية ١٥ بكسل في section.'],['padding-bottom: 10px;','مسافة تحت العنوان الفرعي بس.'],['border-bottom: 5px solid blue;','خط تحت h2 سُمكه ٥ بكسل، متصل، أزرق.'],['padding: 5px 0;','٥ بكسل فوق وتحت، و٠ يمين وشمال.'],['background-color: black;','خلفية الفوتر سودا.']],
  'mist':['padding ≠ margin: padding جوه العنصر، margin بره','color = لون الخط، background-color = لون الخلفية','تنسى النقطة قبل container'],
  'mem':'padding = حشو جوه • margin = مسافة بره • margin:auto = توسيط'},
]

# قوالب جاهزة للمحرر
TEMPLATES=[
 {'t':'هيكل صفحة فاضي','html':SKEL,'css':'body {\n  text-align: center;\n}'},
 {'t':'مثال الكتاب (mystyle)','html':MYHTML.replace('mystyle.css','style.css'),'css':MYCSS},
 {'t':'Inline CSS','html':INLINE,'css':''},
 {'t':'Internal CSS','html':INTERNAL,'css':''},
 {'t':'صفحة بيانات المدرسة','html':SCHOOL,'css':STYLE},
 {'t':'صفحة بيانات الطالب','html':STUDENT,'css':STYLE},
 {'t':'حاوية في النص','html':SKEL.replace('<body>\n\n</body>','<body>\n  <div class="container">\n    <h1>عنوان</h1>\n    <p>كلام جوه الحاوية</p>\n  </div>\n</body>'),'css':'.container {\n  width: 80%;\n  margin: auto;\n  background-color: lightcyan;\n  padding: 15px;\n}'},
 {'t':'header و footer','html':SKEL.replace('<body>\n\n</body>','<body>\n  <header><h1>موقعي</h1></header>\n  <section><h2>قسم</h2> محتوى</section>\n  <footer><p>&copy; 2025</p></footer>\n</body>'),'css':'header {\n  padding: 10px;\n  color: white;\n  background-color: darkblue;\n}\nfooter {\n  padding: 5px 0;\n  color: white;\n  background-color: black;\n}'},
]

# أنواع الفحص: tag(selector موجود) | re(regex على HTML) | css(selector, prop, value-regex) | link
def tag(s,d): return {'k':'tag','s':s,'d':d}
def css(sel,p,v,d): return {'k':'css','s':sel,'p':p,'v':v,'d':d}
def rx(r,d,where='html'): return {'k':'re','r':r,'w':where,'d':d}
EX=[
 {'id':'e1','lv':1,'t':'اربط ملف CSS','task':'اكتب سطر الربط اللي يخلي الصفحة تستخدم ملف style.css (في head).','html':SKEL.replace('  <link rel="stylesheet" href="style.css">\n',''),'css':'body {background-color: lightblue;}',
  'chk':[tag('head link[rel=stylesheet]','فيه وسم link جوه head وفيه rel="stylesheet"'),tag('link[href="style.css"]','href بيشاور على style.css')],'hint':'<link rel="stylesheet" href="style.css">'},
 {'id':'e2','lv':1,'t':'عنوان التاب','task':'خلّي العنوان اللي يظهر في تاب المتصفح "بيانات الطالب".','html':SKEL.replace('<title>صفحتي</title>','<title></title>'),'css':'',
  'chk':[rx(r'<title>\s*بيانات الطالب\s*</title>','وسم title فيه "بيانات الطالب"')],'hint':'<title>بيانات الطالب</title> جوه head'},
 {'id':'e3','lv':1,'t':'لون العنوان','task':'في ملف CSS خلّي لون h1 بني (brown) وحجمه 24px.','html':SKEL.replace('<body>\n\n</body>','<body>\n  <h1>هنا عنوان الصفحة</h1>\n</body>'),'css':'',
  'chk':[css('h1','color','brown','h1 لونه brown'),css('h1','font-size','24px','حجم خط h1 = 24px')],'hint':'h1 {color: brown; font-size: 24px;}'},
 {'id':'e4','lv':1,'t':'خلفية الصفحة','task':'خلّي خلفية الصفحة كلها lightblue.','html':SKEL.replace('<body>\n\n</body>','<body>\n  <p>مرحبا</p>\n</body>'),'css':'',
  'chk':[css('body','background-color','lightblue','body خلفيته lightblue')],'hint':'body {background-color: lightblue;}'},
 {'id':'e5','lv':2,'t':'اعمل الحاوية','task':'حط المحتوى جوه div له class="container"، وفي CSS خليه عرضه 80% ومتوسط بـ margin: auto.','html':SKEL.replace('<body>\n\n</body>','<body>\n  <h1>عنوان</h1>\n  <p>محتوى</p>\n</body>'),'css':'',
  'chk':[tag('div.container','فيه div عليه class="container"'),tag('div.container h1','العنوان جوه الحاوية'),css('.container','width','80%','.container عرضه 80%'),css('.container','margin',r'(0(px)?\s+)?auto','.container متوسط بـ margin: auto')],'hint':'.container {width: 80%; margin: auto;}'},
 {'id':'e6','lv':2,'t':'شريط علوي header','task':'اعمل header فيه h1، وخلي الـ header: خلفية darkblue وخط white وpadding 10px.','html':SKEL,'css':'',
  'chk':[tag('header h1','header جواه h1'),css('header','background-color','darkblue','خلفية header = darkblue'),css('header','color','white','خط header أبيض'),css('header','padding','10px','padding = 10px')],'hint':'header {padding: 10px; color: white; background-color: darkblue;}'},
 {'id':'e7','lv':2,'t':'خط تحت العنوان الفرعي','task':'خلّي h2 لونه blue وتحته خط 5px solid blue.','html':SKEL.replace('<body>\n\n</body>','<body>\n  <h2>معلومات أساسية</h2>\n</body>'),'css':'',
  'chk':[css('h2','color','blue','h2 لونه blue'),css('h2','border-bottom',r'5px\s+solid\s+blue','border-bottom: 5px solid blue')],'hint':'h2 {color: blue; border-bottom: 5px solid blue;}'},
 {'id':'e8','lv':2,'t':'footer وحقوق النشر','task':'اعمل footer فيه فقرة p فيها رمز حقوق النشر &copy; 2025، وخلّي footer خلفيته black وخطه white.','html':SKEL,'css':'',
  'chk':[tag('footer p','footer جواه p'),rx(r'&copy;|©','استخدمت &copy;'),css('footer','background-color','black','خلفية footer سودا'),css('footer','color','white','خط footer أبيض')],'hint':'<footer><p>&copy; 2025</p></footer>'},
 {'id':'e9','lv':2,'t':'قسمين section','task':'اعمل قسمين section، كل واحد فيه h2. وخلّي section ليه padding: 15px.','html':SKEL,'css':'',
  'chk':[{'k':'count','s':'section','n':2,'d':'فيه قسمين section على الأقل'},{'k':'count','s':'section h2','n':2,'d':'كل قسم فيه h2'},css('section','padding','15px','section padding = 15px')],'hint':'<section><h2>...</h2></section> × 2'},
 {'id':'e10','lv':1,'t':'Inline CSS','task':'لوّن الفقرة باللون الأحمر بطريقة Inline (جوه الوسم نفسه).','html':'<html>\n<body>\n  <p>فقرة</p>\n</body>\n</html>','css':'',
  'chk':[rx(r'<p[^>]*style\s*=\s*"[^"]*color\s*:\s*red','الفقرة عليها style="color: red;"')],'hint':'<p style="color: red;">فقرة</p>'},
 {'id':'e11','lv':2,'t':'Internal CSS','task':'استخدم وسم style جوه head عشان تخلي h1 أخضر (green).','html':'<html>\n<head>\n\n</head>\n<body>\n  <h1>عنوان</h1>\n</body>\n</html>','css':'',
  'chk':[tag('head style','فيه وسم style جوه head'),css('h1','color','green','h1 لونه green (جوه style)',)],'hint':'<style> h1 {color: green;} </style>'},
 {'id':'e12','lv':3,'t':'صلّح الغلطات','task':'الكود ده فيه ٣ غلطات تمنع التنسيق. صلّحهم: اسم الخاصية والنقطة قبل container والربط.','html':'<html>\n<head>\n  <link rel="stylesheet" href="styel.css">\n</head>\n<body>\n  <div class="container"><h1>عنوان</h1></div>\n</body>\n</html>','css':'container {\n  widht: 80%;\n  margin: auto;\n}',
  'chk':[tag('link[href="style.css"]','الربط بقى style.css صح'),css('.container','width','80%','.container (بالنقطة) و width صح'),css('.container','margin',r'(0(px)?\s+)?auto','margin: auto موجودة')],'hint':'href="style.css" • .container • width'},
 {'id':'e13','lv':3,'t':'وسّط النصوص وكبّر الخط','task':'في body: وسّط النصوص (text-align: center) وخلي الخط عريض (font-weight: bold).','html':SKEL.replace('<body>\n\n</body>','<body>\n  <p>نص</p>\n</body>'),'css':'',
  'chk':[css('body','text-align','center','text-align: center'),css('body','font-weight','bold','font-weight: bold')],'hint':'body {text-align: center; font-weight: bold;}'},
 {'id':'e14','lv':3,'t':'صورة بمقاس','task':'ضيف صورة src="sc.jpg" عرضها 300 وطولها 200 وبعدها <br>.','html':SKEL,'css':'',
  'chk':[tag('img[src="sc.jpg"]','فيه img بـ src="sc.jpg"'),tag('img[width="300"][height="200"]','width=300 و height=200'),tag('br','فيه br')],'hint':'<img src="sc.jpg" width="300" height="200"><br>'},
]
# مسائل تُبنى منها الامتحانات العملية (الامتحان بياخد ٤ عشوائي منهم)
EXAMS=[
 {'t':'امتحان عملي ١ — صفحة المدرسة','min':30,'ids':['e1','e2','e5','e6','e9']},
 {'t':'امتحان عملي ٢ — التنسيقات','min':25,'ids':['e3','e4','e7','e8','e13']},
 {'t':'امتحان عملي ٣ — طرق الإضافة والأخطاء','min':25,'ids':['e10','e11','e12','e1','e14']},
]
out='window.PRACTICAL='+json.dumps({'codes':CODES,'templates':TEMPLATES,'ex':EX,'exams':EXAMS},ensure_ascii=False)+';\n'
open(os.path.join(D,'..','js','practical.js'),'w',encoding='utf8').write(out)
print(len(CODES),len(TEMPLATES),len(EX),len(EXAMS))
