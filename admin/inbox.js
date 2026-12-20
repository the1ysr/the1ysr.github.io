(()=>{
'use strict';
if(window.top!==window.self)return;
const $=s=>document.getElementById(s),msg=t=>$('message').textContent=t;
const client=supabase.createClient(profileURL,publicKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'pkce'}});
const auth=client.auth;
const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e};
let items=[],archived=false,mode='login',generation=0,recover=false;
function display(next){
 mode=next;
 $('title').textContent={login:'Private inbox',setup:'Set up your inbox',reset:'Reset password',change:'Choose a password'}[mode];
 $('submit').textContent={login:'Sign in',setup:'Verify my email',reset:'Send reset link',change:'Save password'}[mode];
 $('mailLabel').hidden=$('email').disabled=mode==='change';
 $('passLabel').hidden=$('pass').disabled=mode==='reset';
 $('pass').value='';$('pass').minLength=mode==='login'?1:12;
 $('pass').autocomplete=mode==='login'?'current-password':'new-password';
 $('pass').placeholder=mode==='login'?'':'At least 12 characters';
 $('setup').hidden=$('reset').hidden=mode!=='login';
 $('cancel').hidden=mode==='login';
 $('panel').hidden=true;$('access').hidden=false;
 msg(mode==='setup'?'Use your owner email. Open the verification link in this browser.':'');
}
function clear(){
 ++generation;stopReports();sessions=[];$('history').replaceChildren();$('more').hidden=true;items=[];$('list').replaceChildren();$('pages').replaceChildren();$('countries').replaceChildren();$('total').textContent='';$('search').value='';$('out').hidden=true;
}
const publicationTag='[Anonymous public reply allowed]\n';
const privateTag='[Private question]\n';

function composer(card,question){
 const allowed=question.body.startsWith(publicationTag);
 const text=allowed?question.body.slice(publicationTag.length):question.body.startsWith(privateTag)?question.body.slice(privateTag.length):question.body;
 const body=el('p',text);body.dir='auto';
 card.append(body);
 if(!allowed){card.append(el('small','Private · No permission to publish'));return}
 const qid=question.id;
 const live=!!question.reply;
 const action=live?'Edit reply':'Reply anonymously';
 const start=el('button',action);
 card.append(el('small',live?'Published · Visible to everyone':'Anonymous public reply allowed'),start);
 if(live){
  const remove=el('button','Unpublish');
  remove.onclick=async()=>{
   if(!window.confirm('Remove this question and answer from the public page? The original stays in your inbox.'))return;
   remove.disabled=start.disabled=true;
   const {error,data}=await client.rpc('profile_reply',{qid,operation:'remove',prompt:null,response:null});
   if(error||!data){remove.disabled=start.disabled=false;msg('Could not unpublish. Please try again.');return}
   await refresh();msg('Reply removed from the public page.');
  };
  card.append(' ',remove);
 }
 const editor=el('div','');editor.className='compose';editor.hidden=true;card.append(editor);
 start.onclick=()=>{editor.hidden=!editor.hidden;start.textContent=editor.hidden?action:'Close editor';if(!editor.hidden)prompt.focus()};
 const hint=el('p','Write a public version in your own words. Leave out names, contact details and anything that could identify someone. Only these two fields appear on the site.');
 const prompt=el('textarea',''),reply=el('textarea','');
 prompt.value=question.prompt||'';reply.value=question.reply||'';prompt.rows=3;reply.rows=6;
 prompt.maxLength=1500;reply.maxLength=4500;
 prompt.dir=reply.dir='auto';
 const a=el('label','Public question'),b=el('label','Your answer');
 a.append(prompt);b.append(reply);
 const preview=el('button','Preview reply'),review=el('div','');
 const err=el('small','');err.setAttribute('role','status');
 editor.append(hint,a,b,preview,err,review);
 const reset=()=>{review.replaceChildren();err.textContent=''};
 prompt.oninput=reply.oninput=reset;
 preview.onclick=()=>{
  reset();
  const question=prompt.value.trim(),answer=reply.value.trim();
  if(!question||!answer){err.textContent='Enter a public question and your reply.';return}
  if(/@|(?:\d[ \-().]*){9,}/u.test(question+' '+answer)){err.textContent='Remove potential contact information before publishing.';return}
  const heading=el('h3',question),response=el('p',answer);heading.dir=response.dir='auto';
  const warning=el('p','Anyone can read this question and answer under Discover Islam → Questions from readers.');
  const confirm=el('input','');confirm.type='checkbox';
  const label=el('label',' I checked both texts and removed identifying details.');label.prepend(confirm);
  const next=el('button',live?'Publish changes':'Publish reply');next.className='primary';next.disabled=true;
  confirm.onchange=()=>{next.disabled=!confirm.checked};
  next.onclick=async()=>{
   if(!confirm.checked||!next.isConnected)return;
   next.disabled=confirm.disabled=prompt.disabled=reply.disabled=preview.disabled=true;
   next.textContent='Publishing…';
   const {data,error}=await client.rpc('profile_reply',{qid,operation:'publish',prompt:question,response:answer});
   if(error||!data){
    next.disabled=confirm.disabled=prompt.disabled=reply.disabled=preview.disabled=false;
    next.textContent='Try again';err.textContent='Could not publish. Your draft is still here.';return;
   }
   await refresh();msg('Published under Discover Islam → Questions from readers.');
  };
  review.append(el('small','PUBLIC PREVIEW'),heading,el('small','Yasser’s reply'),response,warning,label,next);
 };
}
function showQuestions(){
 const n=items.filter(q=>!q.done).length;
 $('published').textContent='Published ('+items.filter(q=>q.reply).length+')';$('published').setAttribute('aria-pressed',archived==='published');
 $('active').textContent='Inbox ('+n+')';$('archived').textContent='Archived ('+(items.length-n)+')';
 $('active').setAttribute('aria-pressed',!archived);$('archived').setAttribute('aria-pressed',archived===true);
 const query=$('search').value.trim().toLowerCase();
 const list=$('list');list.replaceChildren();
 for(const q of items.filter(q=>(archived==='published'?!!q.reply:q.done===archived)&&[q.body,q.prompt,q.reply].some(v=>v?.toLowerCase().includes(query)))){
  const card=document.createElement('section'),row=document.createElement('div');row.className='row';
  const date=el('time',new Date(q.created).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Casablanca'}));
  const button=el('button',archived?'Restore':'Archive');
  button.onclick=async()=>{button.disabled=true;const {error}=await client.rpc('profile_mark',{question_id:q.id,archived:!q.done});if(error){button.disabled=false;msg('Could not update this question. Try again.')}else await refresh()};
  row.append(date,button);card.append(row);composer(card,q);list.append(card)
 }
 if(!list.children.length)list.append(el('section',query?'No matching questions.':archived==='published'?'No published replies yet.':archived?'No archived questions.':'No questions yet.'));
 if(items.length>=1000)list.append(el('small','Showing the latest 1,000 questions and all published replies.'));
}
let sessions=[],limit=10;
function preferences(value){
 const box=$('exclude'),note=$('exclusion-message');
 try{
  const key='profile.exclude';
  if(value!==undefined||localStorage.getItem(key)===null)localStorage.setItem(key,value===false?'no':'yes');
  box.checked=localStorage.getItem(key)==='yes';
  if(box.checked)sessionStorage.removeItem('profile.tab');
  note.textContent=box.checked?'Your views here are ignored, even after sign-out. Open this dashboard once in each browser you use.':'This browser counts visits unless you use a tracking opt-out.';
 }catch{box.checked=false;box.disabled=true;note.textContent='Browser storage is blocked. Exclusion could not be saved.'}
}
$('exclude').onchange=e=>preferences(e.target.checked);
const time=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const day=new Intl.DateTimeFormat('en-GB',{timeZone:'Africa/Casablanca',day:'numeric',month:'short',year:'numeric'});
const regions=new Intl.DisplayNames(['en'],{type:'region'});
const topics=["About me", "Why am I doing this?", "What is Islam?", "Who is the Prophet Muhammad ﷺ?", "Why Islam?", "Why I believe Islam is true", "1. The character of the Prophet ﷺ", "2. The Quran’s language and its challenge", "3. A book preserved word for word", "4. The Quran and ancient history", "5. Prophecies that came true", "6. Signs in nature and science", "7. Why belief in a Creator makes sense", "8. Wisdom for how we live", "Who is Jesus in Islam?", "Common questions", "Do Muslims worship Muhammad ﷺ?", "Is Allah a different God?", "Does Islam permit killing innocent people?", "Can I ask hard questions?", "What happens after I die?", "1. What happens at the moment of death?", "2. What happens in the grave? Will I be questioned?", "3. What is life in the grave like until the Day of Judgement?", "4. What happens when the Trumpet is blown, and how will we be resurrected?", "5. What will the standing on the Day of Judgement be like?", "6. Who will help the people on that Day? The Great Intercession", "7. How will I be judged? The record of deeds", "8. How are good and bad deeds weighed?", "9. What is the Pond (Hawd)?", "10. What is the Bridge (Sirat)?", "11. What happens just before entering Paradise?", "12. What will Paradise be like?", "13. What will Hell be like?", "What if someone never heard of Islam?", "What happens to my deceased family member who died as a disbeliever?", "Can I pray for my deceased friend or family member who died as a disbeliever?", "How can a merciful God send people to Hell?", "Will a Muslim who sinned stay in Hell forever?", "How do I prepare for all of this?", "Isn't Islam too hard and harsh?", "Are Muslims allowed to keep dogs?", "What is Islam's stance on homosexuality?", "Why do men and women have different responsibilities in Islam?", "What are the exact financial obligations of men versus women in marriage?", "What limits does Islam place on polygamy?", "Can women initiate divorce in Islam, and how do separation rights work?", "Does Islam oppress women?", "Is the hijab (veil) obligatory in Islam?", "Holidays and celebrations", "Can Muslims celebrate Christmas?", "Can Muslims celebrate Easter?", "Can Muslims celebrate Halloween?", "Can Muslims celebrate birthdays?", "Do Muslims not have any holidays?", "Can I say \"Merry Christmas\" or accept a gift or invitation from non-Muslims on their holidays?", "Can Muslims celebrate New Year's Eve or Valentine's Day?", "Questions from readers", "How do I become Muslim?", "What if I’m ashamed of my past?"];
const countryName=c=>c==='XX'?'Unknown':regions.of(c)||c;
const duration=n=>n<60?n+'s':(n>=3600?Math.floor(n/3600)+'h ':'')+Math.floor(n%3600/60)+'m '+n%60+'s';
const audio=s=>s.kind==='my'||s.kind==='favorite';
const pageName=p=>p==='about'?'About me':'Discover Islam';
let visits=[],selected='',totals=[],poller,reportId=0;
function stopReports(){
 clearInterval(poller);reportId++;visits=[];totals=[];selected='';
 for(const id of ['world','topics','audio','history','country-choice','live','length','plays','status','map-note'])$(id).replaceChildren();
}
const paths=new Map();
function map(){
 const counts={};
 for(const r of totals)counts[r.country]=(counts[r.country]||0)+r.n;
 const max=Math.max(...Object.values(counts),1);
 const note=$('map-note');
 const describe=c=>{note.textContent=c?countryName(c)+' · '+(counts[c]||0)+' page views · '+visits.filter(v=>v.steps.some(s=>s.country===c)).length+' recorded visits':'Choose a country to filter the activity below.'};
 const select=c=>{selected=selected===c?'':c;$('country-choice').value=selected;limit=10;drawMetrics()};
 if(!$('world').childElementCount){
  paths.clear();
  for(const [code,d] of Object.entries(outlines)){
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d',d);path.setAttribute('aria-label',countryName(code));
   path.addEventListener('pointerenter',()=>describe(code));
   path.addEventListener('pointerleave',()=>describe(selected));
   path.onclick=()=>{if($('country-choice').querySelector('option[value="'+code+'"]'))select(code)};
   $('world').append(path);paths.set(code,path);
  }
 }
 for(const [code,path] of paths){
  const n=counts[code]||0;
  path.setAttribute('fill',n?'hsl(39 58% '+(29+44*Math.sqrt(n/max))+'%)':'#393d32');
  path.classList.toggle('chosen',code===selected);path.classList.toggle('mapped',!!n);
 }
 const codes=[...new Set([...Object.keys(counts),...visits.flatMap(v=>v.steps.map(s=>s.country))])].sort((a,b)=>countryName(a).localeCompare(countryName(b)));
 if(selected&&!codes.includes(selected))selected='';
 const box=$('country-choice');
 if(box.dataset.codes!==codes.join(',')||!box.options.length){
  box.dataset.codes=codes.join(',');box.replaceChildren(new Option('All countries',''));
  for(const c of codes)box.add(new Option(countryName(c),c));
 }
 box.value=selected;describe(selected);
}
function drawMetrics(){
 map();
 const rows=visits.map(v=>({...v,steps:v.steps.filter(s=>!selected||s.country===selected)})).filter(v=>v.steps.length);
 const subjects=new Map(),plays=new Map(),listening=new Set();
 let seconds=0,starts=0;
 for(const v of rows)for(const s of v.steps){
  seconds+=s.seconds||0;
  if(s.kind==='reading'){
   const r=subjects.get(s.topic)||{seconds:0,ids:new Set()};
   r.seconds+=s.seconds;r.ids.add(v.label);subjects.set(s.topic,r);
  }
  if(audio(s)){
   const r=plays.get(s.country)||{my:0,favorite:0};
   r[s.kind]++;starts++;listening.add(v.label);plays.set(s.country,r);
  }
 }
 $('live').textContent=rows.filter(v=>v.live).length;
 $('length').textContent=duration(seconds);
 $('plays').textContent=starts+' · '+listening.size;
 $('topics').replaceChildren();$('audio').replaceChildren();
 for(const [id,r] of [...subjects].sort((a,b)=>b[1].seconds-a[1].seconds)){
  const line=el('div','');line.className='metric';
  line.append(el('span',topics[id]||'Other'),el('span',String(r.ids.size)),el('b',duration(r.seconds)));$('topics').append(line);
 }
 const sum={my:0,favorite:0};
 for(const [code,r] of [...plays].sort((a,b)=>b[1].my+b[1].favorite-a[1].my-a[1].favorite)){
  const line=el('div','');line.className='metric';
  sum.my+=r.my;sum.favorite+=r.favorite;
  line.append(el('span',countryName(code)),el('b',String(r.my)),el('b',String(r.favorite)));$('audio').append(line);
 }
 if(plays.size){
  const line=el('div','');line.className='metric';line.append(el('b','Total starts'),el('b',String(sum.my)),el('b',String(sum.favorite)));$('audio').prepend(line);
 }else $('audio').append(el('p','No plays recorded yet.'));
 if(!subjects.size)$('topics').append(el('p','New reading activity will appear here.'));
 sessions=rows;drawVisits();
}
function drawVisits(){
 const box=$('history');box.replaceChildren();
 const filter=$('filter').value;
 const rows=sessions.filter(v=>{
  const pages=new Set(v.steps.map(s=>s.page));
  return filter==='all'||(filter==='live'?v.live:filter==='audio'?v.steps.some(audio):filter==='both'?pages.size>1:pages.size===1&&pages.has(filter));
 });
 for(const v of rows.slice(0,limit)){
  const steps=v.steps,first=steps[0],date=new Date(first.at);
  const row=el('article','');row.className='visit';
  const info=el('div','');
  info.append(el('b',countryName(first.country)),el('small','Visit '+v.label.toUpperCase()),el('small',day.format(date)));
  if(v.live){const badge=el('b','● Live');badge.className='online';info.append(badge)}
  const route=el('div','');route.className='timeline';
  const seconds=steps.reduce((n,s)=>n+(s.seconds||0),0);
  const pages=[...new Set(steps.map(s=>pageName(s.page)))];
  route.append(el('b',pages.join(' → ')+(steps.some(s=>s.seconds!=null)?' · '+duration(seconds)+' active':' · Time unavailable')));
  for(const s of steps){
   const at=new Date(s.at),item=el('div','');
   const label=s.kind==='reading'?topics[s.topic]:audio(s)?(s.kind==='my'?'▶ My Quran Recitation':'▶ My Favorite Recitation'):pageName(s.page);
   const stamp=el('time',(day.format(date)!==day.format(at)?day.format(at)+' ':'')+time.format(at));
   stamp.dateTime=s.at;
   item.append(stamp,el('span',(s.country!==first.country?countryName(s.country)+' · ':'')+label),el('small',audio(s)||s.seconds==null?'':duration(s.seconds)));
   route.append(item);
  }
  row.append(info,route);box.append(row);
 }
 if(!rows.length)box.append(el('p',visits.length?'No matching visits.':'No recorded visits yet.'));
 $('more').hidden=rows.length<=limit;
}
$('country-choice').onchange=e=>{selected=e.target.value;limit=10;drawMetrics()};
$('filter').onchange=()=>{limit=10;drawVisits()};
$('more').onclick=()=>{limit+=10;drawVisits()};
async function activity(){
 if(document.hidden||$('panel').hidden)return;
 const id=++reportId;
 const {data,error}=await client.rpc('profile_report');
 if(id!==reportId||$('panel').hidden)return;
 if(error||!Array.isArray(data?.visits)){$('status').textContent='Activity unavailable. Retrying shortly.';return}
 visits=data.visits;totals=data.stats;
 overview(totals);drawMetrics();
 $('status').textContent='Updated '+time.format(new Date())+' · Casablanca';
}

$('show-live').onclick=()=>{$('filter').value='live';drawVisits();$('filter').scrollIntoView({block:'center'})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden)activity()});
function overview(stats){
 const total=stats.reduce((sum,v)=>sum+v.n,0);$('total').textContent=total.toLocaleString();
 const names=new Intl.DisplayNames(['en'],{type:'region'});
 for(const [field,id] of [['page','pages'],['country','countries']]){
  const groups=new Map(),box=$(id);box.replaceChildren();
  for(const r of stats)groups.set(r[field],(groups.get(r[field])||0)+r.n);
  for(const [k,n] of [...groups].sort((a,b)=>b[1]-a[1])){
   const title=field==='page'?(k==='about'?'About me':'Discover Islam'):(k==='XX'?'Unknown':names.of(k));
   const line=document.createElement('div');line.className='row';line.append(el('span',title),el('b',n));
   const bar=document.createElement('meter');bar.max=total;bar.value=n;bar.setAttribute('aria-label',title);box.append(line,bar);
  }
  if(!total)box.append(el('p','No visits yet.'));
 }
}
function render({questions,stats}){
 preferences();items=questions;overview(stats);
 showQuestions();$('access').hidden=true;$('panel').hidden=false;$('out').hidden=false;msg('');clearInterval(poller);activity();poller=setInterval(activity,25000);
}
async function refresh(){
 const ticket=++generation;msg('Loading…');
 const {error,data}=await client.rpc('profile_dashboard');
 if(ticket!==generation)return;
 if(error){clear();display('login');$('out').hidden=false;msg('Could not open this inbox. Check your connection and verified owner account.');return}
 render(data);
}
$('setup').onclick=()=>display('setup');$('reset').onclick=()=>display('reset');
$('cancel').onclick=()=>mode==='change'?refresh():display('login');$('change').onclick=()=>display('change');
$('published').onclick=()=>{archived='published';showQuestions()};$('refresh').onclick=refresh;$('active').onclick=()=>{archived=false;showQuestions()};$('archived').onclick=()=>{archived=true;showQuestions()};$('search').oninput=showQuestions;
$('out').onclick=async()=>{clear();display('login');const {error}=await auth.signOut({scope:'local'});if(error){msg('Could not sign out. Check your connection.');$('out').hidden=false}};
$('login').onsubmit=async e=>{
 e.preventDefault();const email=$('email').value.trim(),password=$('pass').value,redirectTo=location.origin+'/admin/';
 $('submit').disabled=true;msg('Please wait…');
 try{
  if(mode==='reset'||mode==='setup'){
   const {error}=mode==='setup'?await auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}):await auth.resetPasswordForEmail(email,{redirectTo});
   if(error)throw error;
   display('login');msg('Check your email for a link. Open it in this browser.');return
  }
  const {error}=mode==='change'?await auth.updateUser({password}):await auth.signInWithPassword({email,password});
  if(error)throw error;
  recover=false;await refresh();
 }catch(e){msg(mode==='login'?'Sign-in failed. Check your email and password.':'Could not finish. '+(e.message||'Try again.'))}
 finally{$('pass').value='';$('submit').disabled=false}
};
auth.onAuthStateChange((event,session)=>{
 if(event==='SIGNED_OUT'){clear();display('login')}
 if(event==='PASSWORD_RECOVERY'){recover=true;$('out').hidden=false;display('change')}
 if(event==='INITIAL_SESSION'&&!recover){
  if(session)setTimeout(()=>{if(!recover)refresh()},0);
  else{display('login');if(location.hash.includes('error')||location.search.includes('error'))msg('This email link is invalid or expired. Request a new one.')}
 }
});
})();
