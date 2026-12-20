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
 ++generation;sessions=[];$('history').replaceChildren();$('more').hidden=true;items=[];$('list').replaceChildren();$('pages').replaceChildren();$('countries').replaceChildren();$('total').textContent='';$('search').value='';$('out').hidden=true;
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
function drawVisits(){
 const box=$('history');box.replaceChildren();
 const filter=$('filter').value;
 const rows=sessions.filter(steps=>filter==='all'||(new Set(steps.map(s=>s.page)).size>1?'both':steps[0].page)===filter);
 for(const steps of rows.slice(0,limit)){
  const first=steps[0],date=new Date(first.at);
  const row=el('article','');row.className='visit';
  const country=first.country==='XX'?'Unknown':regions.of(first.country);
  const info=el('div','');info.append(el('b',country),el('small',day.format(date)));
  const route=el('div','');route.className='route';
  for(const step of steps){
   const instant=new Date(step.at);
   const stamp=el('time',(day.format(date)!==day.format(instant)?day.format(instant)+' ':'')+time.format(instant));
   stamp.dateTime=step.at;
   const label=el('span',step.page==='about'?'About me':'Discover Islam');
   const item=el('div','');item.append(stamp,label);route.append(item);
  }
  row.append(info,route);box.append(row);
 }
 if(!rows.length)box.append(el('p',sessions.length?'No matching visits.':'New visits will appear here. Use Refresh to check again.'));
 $('more').hidden=rows.length<=limit;
}
$('filter').onchange=()=>{limit=10;drawVisits()};
$('more').onclick=()=>{limit+=10;drawVisits()};
function render({questions,stats,sessions:history=[]}){
 preferences();sessions=history;drawVisits();
 items=questions;const total=stats.reduce((sum,v)=>sum+v.n,0);$('total').textContent=total.toLocaleString();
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
 showQuestions();$('access').hidden=true;$('panel').hidden=false;$('out').hidden=false;msg('');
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
