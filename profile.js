(()=>{
'use strict';
const endpoint='https://fdjifnxsblcsxovzjobn.supabase.co/rest/v1/rpc/profile_', key='sb_publishable_DTGH0QezCgYPIr3LHBf9zQ_aRoUSam6', $=s=>document.querySelector(s),root=document.documentElement;
const message={
ask:['Ask anonymously','Poser une question anonyme','اسأل دون ذكر اسمك'],
today:['Daily reminders','Rappels du jour','تذكير اليوم'],
verse:['Verse of the day','Verset du jour','آية اليوم'],
hadith:['Hadith of the day','Hadith du jour','حديث اليوم'],
send:['Send','Envoyer','إرسال'],info:['Sources and privacy','Sources et confidentialité','المصادر والخصوصية'],
admin:['Owner sign-in','Accès propriétaire','دخول صاحب الموقع'],
source:['Quran text via QuranEnc. English by Saheeh International, French by Muhammad Hamidullah. Hadith excerpts with translations of the meaning. Tap a reference for the full text.','Texte coranique de QuranEnc. Traductions de Saheeh International et de Muhammad Hamidullah. Extraits de hadiths et traduction du sens. Ouvrez les références pour lire les textes complets.','نص القرآن من موسوعة القرآن الكريم، والترجمتان الإنجليزية والفرنسية لصحيح إنترناشونال ومحمد حميد الله. الأحاديث منها مقتطفات مع ترجمة المعاني. اضغط على المرجع لقراءة النص الكامل.'],
privacy:['I count page views by time and approximate country. A temporary random code groups pages in this tab until you close it or go 30 minutes without opening a page. The dashboard shows the last 30 days. Questions are kept separate. Your language and theme stay on this device. Hosting providers process connection data.','Je compte les pages vues par heure et par pays estimé. Un code aléatoire regroupe les pages de cet onglet jusqu’à sa fermeture ou après 30 minutes sans nouvelle page. Les statistiques couvrent les 30 derniers jours. Les questions restent séparées. La langue et le thème restent sur cet appareil. Les hébergeurs traitent les données de connexion.','أسجّل وقت مشاهدة الصفحات والبلد التقريبي. يجمع رمز عشوائي مؤقت الصفحات في علامة التبويب هذه حتى إغلاقها أو مرور ٣٠ دقيقة دون فتح صفحة أخرى. تعرض اللوحة إحصاءات آخر ٣٠ يومًا. تُحفظ الأسئلة بشكل منفصل، واللغة والمظهر على جهازك. تعالج خدمات الاستضافة بيانات الاتصال.'],
explain:['No name or email needed. Please leave out identifying details. Your question stays in my private inbox unless you choose the option below.','Aucun nom ni e-mail requis. Évitez les détails qui permettent de vous identifier. Votre question reste privée sauf si vous cochez la case ci-dessous.','لا حاجة إلى اسم أو بريد إلكتروني. تجنّب ذكر أي تفاصيل تكشف هويتك. يبقى سؤالك خاصًا إلا إذا اخترت السماح بالنشر أدناه.'],
allowReply:['Yasser can share an anonymous version of my question and his answer publicly on this site. I’ll check Questions from readers for a reply.','J’autorise Yasser à publier une version anonyme de ma question et sa réponse sur ce site. Je consulterai les questions des lecteurs pour voir sa réponse.','أوافق على أن ينشر ياسر نسخة من سؤالي دون ذكر هويتي مع إجابته على الموقع. سأراجع قسم أسئلة القرّاء للاطّلاع على الرد.'],
placeholder:['Your question…','Votre question…','اكتب سؤالك هنا…'],sent:['Question sent. Thank you!','Question envoyée. Merci !','وصل سؤالك. شكرًا لك!'],fail:['Could not send. Please try again.','Échec de l’envoi. Réessayez.','تعذّر الإرسال. حاول مجددًا.'],wait:['Please wait before sending again.','Patientez avant de renvoyer.','انتظر قليلًا قبل إعادة الإرسال.'],
light:['Use light mode','Activer le thème clair','المظهر الفاتح'],dark:['Use dark mode','Activer le thème sombre','المظهر الداكن'],close:['Close','Fermer','إغلاق'],
note:['','Traduction automatique des articles. Consultez l’original pour vérifier les citations.','ترجمة آلية للمقالات. راجع النص الأصلي للتحقق من الاقتباسات.'],
original:['English','Lire en anglais','اقرأ بالإنجليزية']
};
const languages=['en','fr','ar'],read=k=>{try{return localStorage.getItem(k)}catch{}},save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let lang='en',index=0,lastDay='',seq=0;
const t=k=>message[k][index];
function theme(){
 const dark=root.dataset.theme!=='light',b=$('#theme');
 b.textContent=dark?'☼':'☾'; b.title=t(dark?'light':'dark');b.setAttribute('aria-label',b.title);
}
$('#theme').onclick=()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';save('theme',root.dataset.theme);theme()};
function day(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Casablanca'})}
function daily(){
 lastDay=day();const n=Math.floor(Date.parse(lastDay+'T00:00:00Z')/86400000),date=$('#daily time');
 date.dateTime=lastDay;date.textContent=new Date(lastDay+'T12:00:00Z').toLocaleDateString(['en-GB','fr-FR','ar-MA'][index],{day:'numeric',month:'long',year:'numeric',timeZone:'Africa/Casablanca'});
 const q=verses[n%verses.length],h=sayings[n%sayings.length],muslim=h[0].startsWith('m'),ref=h[0].replace(/^m/,'');
 const book=muslim?(index===2?'صحيح مسلم':'Sahih Muslim'):['Sahih al-Bukhari','Sahih al-Bukhari','صحيح البخاري'][index];
 document.querySelectorAll('.readings article').forEach((card,i)=>{
  const item=i?h:q,link=card.querySelector('a');
  card.querySelector('p').textContent=item[3];
  card.querySelector('div').textContent=index===2?'':item[4+index];
  link.textContent=item[index===2?2:1]+' · '+(i?book+' '+ref:q[0])+' ↗';
  link.href=i?'https://sunnah.com/'+(muslim?'muslim':'bukhari')+':'+ref:'https://quran.com/'+q[0].replace(':','/');
 });
}
function schedule(){const now=new Date();setTimeout(()=>{if(lastDay!==day())daily();schedule()},60010-now.getTime()%60000)}
document.addEventListener('visibilitychange',()=>{if(lastDay!==day())daily()});schedule();
const nodes=[],walker=document.createTreeWalker($('main'),NodeFilter.SHOW_TEXT);
for(let el;el=walker.nextNode();){if(!el.parentElement.closest('[data-ui],script,style,svg')&&/[a-zA-Z]{2}/.test(el.data))nodes.push([el,el.data])}
const cache={en:{}};
async function language(next){
 const ticket=++seq,sel=$('#language'),note=$('#translateNote');
 try{
 if(!cache[next]){const r=await fetch('./'+next+'.json?v=reading2');if(!r.ok)throw Error();cache[next]=await r.json()}
 if(seq!==ticket)return;
 lang=next;index=languages.indexOf(lang);sel.value=lang;root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';save('language',lang);
 const dict=cache[lang];
 for(const [node,text] of nodes){const key=text.trim();node.data=Object.hasOwn(dict,key)?text.replace(key,()=>dict[key]):text}
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
 note.hidden=!index;note.textContent=t('note');
 if(index){let b=document.createElement('button');b.textContent=t('original');b.onclick=()=>language('en');note.append(b)}
 $('#close').setAttribute('aria-label',t('close'));$('textarea').placeholder=t('placeholder');$('textarea').setAttribute('aria-label',t('placeholder'));
 theme();daily();
 }catch(e){sel.value=lang;note.hidden=false;note.textContent='Translation unavailable · Réessayez · حاول مجددًا'}
}
$('#language').onchange=e=>language(e.target.value);const initial=read('language');language('en');if(languages.includes(initial)&&initial!=='en')language(initial);
const post=(path,data)=>fetch(endpoint+path.slice(1),{headers:{apikey:key,"Content-Type":"application/json"},method:'POST',credentials:'omit',referrerPolicy:'no-referrer',body:JSON.stringify(data),keepalive:true,signal:AbortSignal.timeout(15000)});
let previousPage;
function visit(){
 const page=location.hash==='#islam'?'islam':'about';
 if(previousPage===page)return;
 previousPage=page;
 if(navigator.globalPrivacyControl||navigator.doNotTrack==='1'||read('profile.exclude')==='yes')return;
 const now=Date.now();
 let id=crypto.randomUUID?.()||null;
 try{
  const last=JSON.parse(sessionStorage.getItem('profile.tab')||'null');
  if(last?.id && now>=last.at && now-last.at<1800000)id=last.id;
  sessionStorage.setItem('profile.tab',JSON.stringify({id,at:now}));
 }catch{}
 post('/track',{page,visit_key:id}).catch(()=>{});
}
if(location.hostname==='the1ysr.github.io'){
 visit();window.addEventListener('hashchange',visit);
 window.addEventListener('pageshow',e=>{if(e.persisted){previousPage=null;visit()}});
}
window.readPublicReplies=()=>post('/replies',{});
const dlg=$('#inbox'),form=dlg.querySelector('form'),field=$('textarea'),out=$('output'),send=$('#send');
$('#ask').onclick=$('#ask2').onclick=()=>{out.textContent='';dlg.showModal();field.focus()};
$('#close').onclick=()=>dlg.close();
field.oninput=()=>{field.setCustomValidity('');out.textContent=''};
const consent=form.elements.allowReply;
const publicTag='[Anonymous public reply allowed]\n';
const privateTag='[Private question]\n';
const limit=()=>{field.maxLength=1500-(consent.checked?publicTag:privateTag).length;field.setCustomValidity('')};
consent.onchange=limit;limit();
form.onsubmit=async e=>{
 e.preventDefault();if(send.disabled)return;
 if(!field.value.trim()){field.setCustomValidity(t('placeholder'));field.reportValidity();return}
 const body=(consent.checked?publicTag:privateTag)+field.value.trim();
 if(body.length>1500){field.setCustomValidity(['Please shorten your question.','Veuillez raccourcir votre question.','يرجى اختصار السؤال.'][index]);field.reportValidity();return}
 send.disabled=true;consent.disabled=true;field.readOnly=true;out.textContent='…';
 try{const r=await post('/ask',{body,website:form.elements.website.value});
 const reply=await r.json();if(!r.ok||!reply.ok){out.textContent=t(reply.wait?'wait':'fail');return}
 form.reset();limit();out.textContent=t('sent')
 }catch{out.textContent=t('fail')}finally{consent.disabled=false;send.disabled=false;field.readOnly=false}
};
})();
