(()=>{
'use strict';
const panel=document.querySelector('#islam-panel');
const all=(selector,node=document)=>[...node.querySelectorAll(selector)];
const ui=[];
const tr=words=>words[({en:0,fr:1,ar:2})[document.documentElement.lang]||0];
function add(tag,cls,words){
 const node=document.createElement(tag);
 node.className=cls;
 node.dataset.added='';
 if(words)ui.push(()=>node.textContent=tr(words));
 return node;
}
function link(url,label){
 const a=add('a','source-link',Array.isArray(label)?label:null);
 a.href=url;
 a.target='_blank';
 a.rel='noopener noreferrer';
 if(typeof label==='string')a.textContent=label;
 return a;
}
const muslim={"8":"8a","24":"24a","36":"36a","94":"94a","127":"127a","131":"131a","157":"157c","181":"181a","183":"183a","190":"190a","213":"213a","233":"233a","279":"279d","280":"280a","292":"292a","588":"588a","650":"650a","760":"760a","850":"850a","857":"857b","892":"892a","976":"976a","1014":"1014a","1031":"1031a","1141":"1141a","1159":"1159a","1162":"1162b","1163":"1163a","1164":"1164a","1718":"1718a","1929":"1929a","2003":"2003a","2106":"2106a","2245":"2245a","2292":"2292a","2328":"2328a","2365":"2365a","2450":"2450a","2548":"2548a","2643":"2643a","2658":"2658a","2683":"2683a","2751":"2751a","2752":"2752a","2759":"2759a","2808":"2808a","2818":"2818a","2824":"2824a","2843":"2843a","2859":"2859a","2866":"2866a","2870":"2870a","2871":"2871a","2876":"2876a","2894":"2894a","2918":"2918a","2955":"2955a"};
const books={Bukhari:'bukhari',Muslim:'muslim',Tirmidhi:'tirmidhi',Dawud:'abudawud',Majah:'ibnmajah'};
const dorar={18534:'h/ai6Pnc3Y/osoul',18189:'h/6f9N2jie/osoul',18717:'h/7sn2Eao7',22978:'hadith/sharh/118505',6626:'h/BP1XDk4a?osoul=1',16301:'h/HeRMSAzZ/osoul'};
const quran=['Quran','Coran','القرآن'];
function references(text,quote=false){
 const out=[];
 const sunnah=(book,n)=>{
  let ref=n;
  if(book==='Muslim')ref=n==='760'&&text.includes('1901')?'760b':muslim[n]||n;
  const path=book==='Muslim'&&['2290','2292'].includes(n)?'muslim/43/'+(n==='2290'?31:33):books[book]+':'+ref;
  out.push(['https://sunnah.com/'+path,({Dawud:'Abu Dawud',Majah:'Ibn Majah'}[book]||book)+' '+ref]);
 };
 if(text.includes('Joshua 24:2'))out.push(['https://www.biblegateway.com/passage/?search=Joshua%2024%3A2&version=KJV','Joshua 24:2']);
 else if(!quote||text.startsWith('Quran')){
  for(const [,s,v] of text.matchAll(/(\d+):(\d+(?:[-–]\d+)?)/g)){
   out.push(['https://quran.com/'+s+'/'+v.replace('–','-'),quran.map(name=>name+' '+s+':'+v)]);
  }
 }
 if(text.startsWith('Luke '))out.push(['https://www.biblegateway.com/passage/?search='+encodeURIComponent(text.split(' (')[0])+'&version=KJV','KJV']);
 if(text.includes('6583, 7050')){
  sunnah('Bukhari','6583');sunnah('Bukhari','7050');sunnah('Muslim','2290');
 }
 if(text.includes('Tirmidhi, 1983'))sunnah('Tirmidhi','2435');
 if(text.includes('at-Tabarani'))out.push(['https://dorar.net/h/gySjziQg','Dorar · الدرر السنية']);
 for(const [,book,n,end] of text.matchAll(/(Bukhari|Muslim|Tirmidhi|Dawud|Majah)\s+(\d+[a-z]?)(?:[–-](\d+))?/g)){
  sunnah(book,n);
  if(end&&n!=='2788')sunnah(book,end);
 }
 if(quote&&text.includes('Ahmad')){
  const id=Object.keys(dorar).find(n=>text.includes(n));
  if(id)out.push(['https://dorar.net/'+dorar[id],'Dorar · الدرر السنية']);
 }
 if(text.includes("Nasa'i 3175"))out.push(['https://sunnah.com/nasai:3176','An-Nasa’i 3176']);
 return out;
}
// Keep the original translated text nodes available to the language switcher.
function extendWhy(){
 const why=all(':scope > details',panel)[2].querySelector('.body');
 const items=all(':scope > ul > li',why);
 const peace=items.find(li=>li.textContent.includes('(13:28)'));
 const rest=all('.hadith',why).find(p=>p.querySelector('span')?.textContent==='Quran 13:28');
 if(peace&&rest){
  const sentence=peace.lastChild;
  ui.push(()=>{sentence.data=sentence.data.replace(/\s*\(13:28\)\s*/,'')});
  peace.append(rest);
 }
 function passage(id,lines,excerpt=true){
  const p=add('p','hadith');
  const text=document.createTextNode('');
  const cite=document.createElement('span');
  const a=link('https://quran.com/'+id.replace(':','/')+'?translations=20');
  cite.append(a);
  p.append(text,cite);
  ui.push(()=>{
   text.data=tr(lines);
   a.textContent=tr(['Quran '+id+(excerpt?' (excerpt)':''),
    'Coran '+id+(excerpt?' (extrait)':''),'القرآن الكريم '+id+(excerpt?' (جزء من الآية)':'')]);
  });
  // Source detection runs before the first language refresh.
  a.textContent='Quran '+id;
  return p;
 }
 const verses=all('.hadith',why);
 const verse=id=>verses.find(p=>p.querySelector('span')?.textContent==='Quran '+id);
 verse('51:56')?.after(add('p','',[
  'If God commands us to worship Him, does He need our worship? No. He is entirely self-sufficient. Our worship gives Him nothing, and our neglect takes nothing away from Him. We are the ones who need to worship Him. When we pray, we turn to Him for guidance. When we give charity, we learn to let go of greed.',
  'Si Dieu nous ordonne de L’adorer, a-t-Il besoin de notre adoration ? Non. Il se suffit à Lui-même. Notre adoration ne Lui apporte rien et notre négligence ne Lui enlève rien. C’est nous qui avons besoin de L’adorer. Dans la prière, nous Lui demandons de nous guider. En donnant l’aumône, nous apprenons à nous libérer de l’avarice.',
  'إذا كان الله يأمرنا بعبادته، فهل يحتاج إلى عبادتنا؟ لا، فالله غنيّ عنّا، لا تنفعه طاعتنا ولا تضرّه معصيتنا. نحن الذين نحتاج إلى عبادته، ونفعها يعود علينا. ففي الصلاة نسأله الهداية، وبالصدقة نتعلّم أن نتخلّص من الشحّ.']),
  passage('35:15',['“O mankind, you are those in need of Allāh, while Allāh is the Free of need, the Praiseworthy.”',
   '« Ô hommes, vous avez besoin d’Allah, tandis qu’Allah se suffit à Lui-même et est digne de toute louange. »',
   '﴿يَا أَيُّهَا النَّاسُ أَنْتُمُ الْفُقَرَاءُ إِلَى اللَّهِ وَاللَّهُ هُوَ الْغَنِيُّ الْحَمِيدُ﴾'],false));
 verse('112:1-4')?.after(add('p','',[
  'In Islam, pure monotheism (tawhid) means that God is One and that He alone deserves worship. Christians describe the Trinity as one God in three persons. From the Islamic perspective, even this idea of “three in one” is incompatible with pure monotheism.',
  'En islam, le monothéisme pur (tawhid) signifie que Dieu est unique et que Lui seul mérite d’être adoré. Les chrétiens décrivent la Trinité comme un seul Dieu en trois personnes. Du point de vue islamique, cette conception de « trois en un » est incompatible avec le monothéisme pur.',
  'التوحيد في الإسلام يعني أن الله واحد لا شريك له، وأنه وحده المستحق للعبادة. ويصف المسيحيون الثالوث بأنه إله واحد في ثلاثة أقانيم. وفي الإسلام، فإن القول بأن الله «ثلاثة في واحد» ينافي التوحيد الخالص.']),
  passage('4:171',['“And do not say, ‘Three’; desist - it is better for you. Indeed, Allāh is but one God.”',
   '« Et ne dites pas “Trois”. Cessez, ce sera meilleur pour vous. Allah n’est qu’un Dieu unique. »',
   '﴿وَلَا تَقُولُوا ثَلَاثَةٌ انْتَهُوا خَيْرًا لَكُمْ إِنَّمَا اللَّهُ إِلَٰهٌ وَاحِدٌ﴾']),
  passage('5:73',['“They have certainly disbelieved who say, ‘Allāh is the third of three.’ And there is no god except one God.”',
   '« Ont certes mécru ceux qui disent qu’Allah est le troisième de trois. Or il n’y a qu’un Dieu unique. »',
   '﴿لَقَدْ كَفَرَ الَّذِينَ قَالُوا إِنَّ اللَّهَ ثَالِثُ ثَلَاثَةٍ وَمَا مِنْ إِلَٰهٍ إِلَّا إِلَٰهٌ وَاحِدٌ﴾']));
 const faq=all('summary',panel).find(s=>s.textContent.trim()==='What happens after I die?');
 if(!faq)return;
 faq.parentElement.id='afterlife-faq';
 function shortcut(){
  const btn=add('button','');
  btn.type='button';
  btn.style.cssText='display:inline;font:inherit;color:var(--gold);cursor:pointer;text-decoration:underline;text-underline-offset:3px;padding:0;border:0;background:transparent';
  btn.setAttribute('aria-controls','afterlife-faq');
  btn.onclick=()=>jump(faq);
  return btn;
 }
 const intro=why.querySelector('p'),sentence=intro.firstChild;
 const btn=shortcut(),tail=document.createTextNode('');
 intro.append(btn,tail);
 ui.push(()=>{
  const phrase=tr(['What happens after death?','Que se passe-t-il après la mort ?','ماذا يحدث بعد الموت؟']);
  const i=sentence.data.indexOf(phrase);
  if(i<0)return;
  tail.data=sentence.data.slice(i+phrase.length);
  sentence.data=sentence.data.slice(0,i);
  btn.textContent=phrase;
 });
 const more=shortcut();
 ui.push(()=>more.textContent=tr(['Afterlife FAQ ↓','Questions sur l’au-delà ↓','أسئلة عن الآخرة ↓']));
 items.at(-1).append(' ',more);
}
extendWhy();
for(const p of all('#about-panel p.hadith,#islam-panel p.hadith')){
 const cite=p.querySelector('span');
 const text=cite?.textContent||'';
 const refs=references(text,true);
 if(!cite&&p.textContent.includes('أُحُدُ'))refs.push(['https://sunnah.com/bukhari:3675','البخاري 3675']);
 let primary=p.querySelector('a');
 if(!primary&&!refs.length)continue;
 const isVerse=text.startsWith('Quran');
 p.classList.add('reading',isVerse?'verse':'report');
 const head=add('span','reading-label',isVerse?quran:text.startsWith('Luke')?['Gospel of Luke','Évangile selon Luc','إنجيل لوقا']:['Hadith','Hadith','حديث']);
 p.prepend(head);
 if(text.includes("Nasa'i 3175"))p.append(add('span','source-note',[
 'Sunnah.com lists a different report at 3175. See 3176 for a related account of the trench.',
 'Sur Sunnah.com, le nº 3175 correspond à un autre récit. Le nº 3176 relate aussi l’épisode du fossé.',
 'يرد حديث مختلف برقم 3175 على موقع Sunnah.com، وترد رواية أخرى عن الخندق برقم 3176.']));
 if(text.includes('Tirmidhi, 1983'))p.append(add('span','source-note',[
 'Sunnah.com lists this narration from Anas under 2435.',
 'Sur Sunnah.com, ce récit d’Anas porte le nº 2435.',
 'حديث أنس هذا برقم 2435 على موقع Sunnah.com.']));
 if(!primary){
  if(refs.length===1&&cite&&!text.includes('1983')&&!refs[0][0].includes('dorar.net')){
   primary=link(refs[0][0]);
   delete primary.dataset.added;
   primary.append(...cite.childNodes);
   cite.append(primary);
  }else{
   const links=add('span','ref-links');
   for(const ref of refs)links.append(link(...ref));
   p.append(links);
   primary=links.firstChild;
  }
 }
 primary.classList.add('source-link');
 p.addEventListener('click',event=>{
  if(!event.target.closest('a')&&!window.getSelection().toString())primary.click();
 });
}
for(const p of all('#islam-panel p:not(.hadith),#islam-panel li,#about-panel p:not(.hadith),#about-panel li')){
 if(p.querySelector('.hadith,li,p,a'))continue;
 for(const ref of references(p.textContent))p.append(link(...ref));
}

const chapters=all(':scope > details',panel);
const evidence=chapters[3];
const topics=all(':scope > .body > details',evidence);
const paths=[
 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 'M4 20v-7Q4 8 12 3q8 5 8 10v7M8 20v-6q0-3 4-6 4 3 4 6v6M2 20h20',
 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6M7 10l2 2 4-4',
 'M4 20Q5 12 16 8M7 14C4 5 15 6 20 3q1 16-13 11',
 'M9 9a3 3 0 1 1 4 3q-1 .5-1 2m0 3v.2M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0'
];
chapters.forEach((chapter,i)=>{
 const icon=add('span','chapter-mark');
 icon.setAttribute('aria-hidden','true');
 icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[i]+'"/></svg>';
 chapter.querySelector('summary').prepend(icon);
});
function jump(node){
 for(let parent=node.parentElement;parent;parent=parent.parentElement)if(parent.matches('details'))parent.open=true;
 node.tabIndex=0;
 node.focus({preventScroll:true});
 node.scrollIntoView({block:'start'});
}
const bar=add('div','study-bar'),search=add('input','study-search'),results=add('div','study-results');
search.type='search';
bar.append(search);
panel.querySelector('h2').after(bar,results);
const guide=add('section','source-guide');
guide.style.cssText='clear:both;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:14px;padding-top:8px';
function explain(title,definition,example,url,label,verse){
 const card=add('div','');
 card.style.cssText='display:flex;flex-direction:column;border:1px solid var(--line);border-inline-start:3px solid var(--accent);padding:18px 21px;border-radius:12px;background:var(--panel);--accent:'+(verse?'light-dark(#236048,#a4cfb2)':'var(--gold)');
 const h=add('h3','',title);
 h.style.cssText='font:normal 24px/1.35 Georgia,serif;color:var(--accent);margin:0;scroll-margin-top:90px';
 const body=add('p','',definition),sample=add('p','',example);
 body.style.cssText='margin:8px 0 12px;line-height:1.55';
 sample.style.cssText='margin:auto 0 6px;border-top:1px solid var(--line);padding-top:12px;line-height:1.5';
 const source=link(url,label);
 source.style.alignSelf='start';
 card.append(h,body,sample,source);
 guide.append(card);
}
explain(['What is the Quran?','Qu’est-ce que le Coran ?','ما القرآن الكريم؟'],[
 'Muslims believe the Quran is the word of God, revealed in Arabic to the Prophet Muhammad ﷺ through the angel Gabriel. A reference like 2:43 means chapter 2, verse 43.',
 'Pour les musulmans, le Coran est la parole de Dieu, révélée en arabe au prophète Muhammad ﷺ par l’intermédiaire de l’ange Gabriel. La référence 2:43 désigne la sourate 2, verset 43.',
 'القرآن الكريم هو كلام الله الذي أنزله باللغة العربية على نبيّه محمد ﷺ بواسطة المَلَك جبريل عليه السلام. والمرجع ٢:٤٣ يعني الآية ٤٣ من السورة الثانية، وهي سورة البقرة.'],[
 'For example, the Quran commands us to pray.',
 'Par exemple, le Coran nous ordonne d’accomplir la prière.',
 'فمثلًا، يأمرنا الله في القرآن بإقامة الصلاة.'],
 'https://quran.com/2/43',['Quran 2:43','Coran 2:43','سورة البقرة، الآية ٤٣'],true);
explain(['What is a hadith?','Qu’est-ce qu’un hadith ?','ما الحديث النبوي؟'],[
 'A hadith is a report of something the Prophet Muhammad ﷺ said, did or approved of. Scholars study each report and the people who passed it on to assess how reliable it is.',
 'Un hadith est un récit qui rapporte une parole, un acte ou une approbation du prophète Muhammad ﷺ. Les savants étudient le récit et les personnes qui l’ont transmis pour en évaluer la fiabilité.',
 'الحديث النبوي هو ما نُقل عن النبي محمد ﷺ من قول أو فعل أو إقرار. ويدرس العلماء نصّ الحديث وسلسلة رواته لمعرفة مدى صحّته.'],[
 'In this hadith, the Prophet ﷺ tells his companions to pray as they saw him pray.',
 'Dans ce hadith, le Prophète ﷺ demande à ses compagnons de prier comme ils l’ont vu prier.',
 'وفي هذا الحديث، يأمر النبي ﷺ أصحابه أن يصلّوا كما رأوه يصلّي.'],
 'https://sunnah.com/bukhari:631',['Sahih al-Bukhari 631','Sahih al-Bukhari 631','صحيح البخاري، حديث ٦٣١'],false);
const sourceTip=add('p','source-tip',[
 'Click or tap a Quran verse or hadith below to read the full text in a new tab.',
 'Cliquez ou appuyez sur un verset du Coran ou un hadith ci-dessous pour lire le texte intégral dans un nouvel onglet.',
 'اضغط على أي آية أو حديث أدناه لقراءة النص كاملًا في علامة تبويب جديدة.']);
sourceTip.style.cssText='color:var(--muted);font-size:16px;line-height:1.55;margin:12px 0 0';
results.after(guide,sourceTip);
const targets=all('summary,h3,.cta h2',panel);
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'');
function filter(){
 results.replaceChildren();
 const query=normalize(search.value.trim());
 results.hidden=!query;
 if(!query)return;
 const matches=targets.filter(t=>normalize(t.textContent).includes(query));
 if(!matches.length)results.textContent=tr(['No matching topics','Aucun sujet trouvé','لم يُعثر على موضوع']);
 for(const target of matches){
  const b=add('button','study-jump');
  b.textContent=target.textContent;
  b.onclick=()=>{search.value='';filter();jump(target)};
  results.append(b);
 }
}
search.oninput=filter;
ui.push(()=>{
 search.placeholder=tr(['Search topics and questions','Rechercher un sujet ou une question','ابحث في المواضيع والأسئلة']);
 search.setAttribute('aria-label',search.placeholder);
 filter();
});
const groups=[['Foundations','Les bases','أساسيات الإسلام'],['Evidence','Les preuves','الأدلة'],['Questions and answers','Questions et réponses','أسئلة وأجوبة']];
[0,3,4].forEach((i,j)=>chapters[i].before(add('div','chapter-group',groups[j])));
for(const topic of topics){
 topic.classList.add('proof');
 const titles=all('h3',topic);
 if(titles.length<3)continue;
 const nav=add('div','proof-index');
 titles.forEach(h=>{
  const b=add('button','study-jump');
  ui.push(()=>b.textContent=h.textContent);
  b.onclick=()=>jump(h);
  nav.append(b);
 });
 topic.querySelector('.body').prepend(nav);
}
const coin=add('aside','coin-study');
coin.append(add('div','reading-label',['Historical evidence','Témoignage historique','شاهد تاريخي']),
 add('h4','',['Quranic words on a gold coin from 696 CE','Des passages du Coran sur un dinar de 696','آيات قرآنية على دينار ذهبي من عام 696م']),
 add('p','',[
 'Look at both sides of this dinar issued under Abd al-Malik. Compare the inscription around the edge of the front with Quran 9:33, then compare the center of the back with 112:1–3. The coin gives us a dated example of these words circulating in the first century of Islam.',
 'Observez les deux faces de ce dinar frappé sous Abd al-Malik. Comparez l’inscription qui borde l’avers au verset 9:33, puis le centre du revers aux versets 112:1–3. Cette pièce datée témoigne de la circulation de ces paroles dès le premier siècle de l’islam.',
 'تأمّل وجهي هذا الدينار الذي سُكّ في عهد عبد الملك بن مروان. قارن الكتابة على هامش الوجه بالآية ٣٣ من سورة التوبة، ثم قارن ما في وسط الظهر بالآيات الثلاث الأولى من سورة الإخلاص. يشهد هذا الدينار المؤرّخ على تداول هذه الكلمات في القرن الأول الهجري.']),
 link('https://collections.qm.org.qa/en/objects/umayyad-dinar-g1',['View at Qatar Museums','Voir sur le site de Qatar Museums','شاهد الدينار في متاحف قطر']),
 link('https://quran.com/9/33',quran.map(x=>x+' 9:33')),link('https://quran.com/112/1-3',quran.map(x=>x+' 112:1–3')));
topics[2].querySelector('.body').append(coin);
// The original headings and text nodes stay attached to the language switcher.
const basics=chapters[0],whyPanel=chapters[2],faqPanel=chapters[5];
basics.classList.add('basics');
whyPanel.classList.add('reasons');
const list=whyPanel.querySelector('ul');
for(const li of all(':scope > li',list)){
 while(li.nextElementSibling&&!li.nextElementSibling.matches('li'))li.append(li.nextElementSibling);
}
const faqBody=faqPanel.querySelector('.body');
const afterlife=faqBody.querySelector('#afterlife-faq');
const stages=all(':scope > .body > details',afterlife);
if(stages.length===20)afterlife.after(stages.pop());
const questions=all(':scope > details',faqBody);
function divide(node,labels){
 if(node)node.before(add('div','chapter-group subgroup',labels));
}
divide(questions[0],['Belief and worship','La foi et l’adoration','العقيدة والعبادة']);
divide(afterlife,['Life after death','La vie après la mort','الحياة بعد الموت']);
divide(stages[0],['From death to judgment','De la mort au jugement','من الموت إلى الحساب']);
divide(stages[10],['Paradise and Hell','Le Paradis et l’Enfer','الجنة والنار']);
divide(stages[13],['Mercy and accountability','La miséricorde et la responsabilité','الرحمة والحساب']);
divide(questions[5],['Everyday questions','Au quotidien','أسئلة من الحياة اليومية']);
divide(questions[8],['Women, marriage and family','Les femmes, le mariage et la famille','المرأة والزواج والأسرة']);
divide(questions.at(-1),['Celebrations','Les fêtes','الأعياد']);
const closing=panel.querySelector('.cta');
divide(closing,['Taking the first step','Faire le premier pas','الخطوة الأولى']);
const quick=add('div','reading-nav');
for(const [target,words] of [
 [basics,groups[0]],[evidence,groups[1]],[faqPanel,['Common questions','Questions fréquentes','الأسئلة الشائعة']],[closing,['Becoming Muslim','Devenir musulman','الدخول في الإسلام']]
]){
 const b=add('button','',words);
 b.onclick=()=>jump(target.querySelector('summary,h2'));
 quick.append(b);
}
guide.before(quick);
for(const item of [...chapters,...topics,...questions,...stages,...all('.cta',panel)]){
 if(item.textContent.length<1400)continue;
 const dest=item.querySelector('summary,h2');
 const up=add('button','return-link',['↑ Back to the heading','↑ Revenir au titre','↑ العودة إلى العنوان']);
 up.onclick=()=>jump(dest);
 (item.querySelector('.body')||item).append(up);
}
for(const card of guide.children){
 const stamp=add('div','guide-emblem');
 stamp.setAttribute('aria-hidden','true');
 const glyph=card===guide.firstElementChild
 ?'M4 6Q10 4 16 9Q22 4 28 6V25Q22 23 16 27Q10 23 4 25ZM16 9V27M8 11L12 12M8 15L12 16M20 12L24 11M20 16L24 15'
 :'M6 6H26Q29 6 29 9V21Q29 24 26 24H15L8 29V24H6Q3 24 3 21V9Q3 6 6 6ZM9 12H23M9 17H19';
 stamp.innerHTML='<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyph+'"/></svg>';
 card.prepend(stamp);
}

// Only reviewed public entries are served by the static site.
const readers=add('details','reader-questions');
const readerTitle=add('summary','',['Questions from readers','Questions des lecteurs','أسئلة القرّاء']);
const replies=add('div','reader-answers');
const askReader=add('button','ask-reader',['Ask anonymously','Poser une question anonyme','اسأل دون ذكر اسمك']);
askReader.onclick=()=>document.querySelector('#ask').click();
const readerBody=add('div','body');
readerBody.append(replies,askReader);
readers.append(readerTitle,readerBody);
faqPanel.after(readers);
const openReaders=add('button','',['Reader Q&A','Questions des lecteurs','أسئلة القرّاء']);
openReaders.onclick=()=>jump(readerTitle);
quick.lastElementChild.before(openReaders);
const status=add('p','reader-status');
status.setAttribute('role','status');
const empty=['No replies yet. You can ask a question below.','Pas encore de réponse. Vous pouvez poser une question ci-dessous.','لا توجد إجابات بعد. يمكنك طرح سؤال أدناه.'];
let notice=empty;
ui.push(()=>{
 status.textContent=tr(notice);
 for(const author of all('.reply-author',replies))author.textContent=tr(['Yasser’s reply','Réponse de Yasser','ردّ ياسر']);
});
let requestId=0;
readers.ontoggle=async()=>{
 if(!readers.open)return;
 const request=++requestId;
 status.textContent='…';replies.replaceChildren(status);
 try{
  const response=await window.readPublicReplies();
  if(!response.ok)throw Error();
  const entries=await response.json();
  if(request!==requestId)return;
  if(!Array.isArray(entries))throw Error();
  const cards=[];
  for(const record of entries){
   if(typeof record?.question!=='string'||typeof record.answer!=='string'||!record.question.trim()||!record.answer.trim())continue;
   const card=add('article','public-answer');
   const q=add('h3',''),answer=add('p','');
   q.dir=answer.dir='auto';
   q.textContent=record.question;answer.textContent=record.answer;
   const author=add('small','');
   const name=()=>author.textContent=tr(['Yasser’s reply','Réponse de Yasser','ردّ ياسر']);
   author.className="reply-author";name();
   card.append(q,author,answer);cards.push(card);
  }
  if(cards.length)replies.replaceChildren(...cards);
  else{notice=empty;status.textContent=tr(notice)}
 }catch{
  if(request!==requestId)return;
  notice=['Couldn’t load replies. Reopen this section to retry.','Chargement impossible. Rouvrez cette rubrique pour réessayer.','تعذّر تحميل الإجابات. أعد فتح القسم للمحاولة مجددًا.'];
  status.textContent=tr(notice);
 }
};

const readLink=add('button','return-link',['Read public replies','Voir les réponses publiques','اقرأ الإجابات المنشورة']);
readLink.type='button';
readLink.onclick=()=>{
 document.querySelector('#inbox').close();
 location.hash='islam';
 requestAnimationFrame(()=>{if(panel.hidden)window.addEventListener('hashchange',()=>jump(readerTitle),{once:true});else jump(readerTitle)});
};
document.querySelector('#inbox form').append(readLink);
// The bookmark stays in this browser. Store a paragraph and its parent topic.
const book=add('div','bookmark'),resume=add('button',''),forget=add('button','',['Clear','Effacer','مسح']);
book.append(resume,forget);
quick.after(book);
const chaptersList=all('summary,.cta h2',panel);
const positions=all('.body p,.body h3,.body li,.cta p',panel);
const key='islam.reading.v1';
let saved;
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
function showMark(){
 const title=chaptersList[saved?.chapter];
 book.hidden=!title||!positions[saved?.position];
 if(!book.hidden)resume.textContent=tr(['Continue reading','Reprendre la lecture','متابعة القراءة'])+' · '+title.textContent.trim();
}
ui.push(showMark);
let wait;
forget.onclick=()=>{
 clearTimeout(wait);saved=null;try{localStorage.removeItem(key)}catch{}showMark();
};
resume.onclick=()=>{
 const item=positions[saved?.position];
 if(!item)return;
 for(let parent=item.parentElement;parent;parent=parent.parentElement)if(parent.matches('details'))parent.open=true;
 item.tabIndex=-1;item.focus({preventScroll:true});item.scrollIntoView({block:'center'});
};
function bookmark(){
 if(panel.hidden||document.querySelector('dialog[open]'))return;
 const node=document.elementFromPoint(innerWidth/2,innerHeight*.46);
 const container=node?.closest('details[open],.cta');
 if(!container||!panel.contains(container)||container===readers)return;
 const chapter=chaptersList.indexOf(container.querySelector(':scope>summary,:scope>h2'));
 let anchor=node.closest('p,h3,li');
 if(!anchor){
  const y=innerHeight*.46;
  let nearest=Infinity;
  for(const block of container.querySelectorAll('p,h3,li')){
   const rect=block.getBoundingClientRect();
   if(!rect.height||rect.bottom<0||rect.top>innerHeight)continue;
   const gap=Math.max(0,rect.top-y,y-rect.bottom);
   if(gap<nearest){anchor=block;nearest=gap}
  }
 }
 const position=positions.indexOf(anchor);
 if(chapter<0||position<0)return;
 saved={chapter,position};
 try{localStorage.setItem(key,JSON.stringify(saved))}catch{}
 showMark();
}
window.addEventListener('scroll',()=>{clearTimeout(wait);wait=setTimeout(bookmark,650)},{passive:true});
window.addEventListener('pagehide',bookmark);

targets.push(readerTitle);
const refresh=()=>ui.forEach(fn=>fn());
new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
refresh();
})();
