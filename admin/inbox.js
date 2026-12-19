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
 ++generation;items=[];$('list').replaceChildren();$('pages').replaceChildren();$('countries').replaceChildren();$('total').textContent='';$('search').value='';$('out').hidden=true;
}
const publicationTag='[Anonymous public reply allowed]\n';
const privateTag='[Private question]\n';
const repo='https://github.com/the1ysr/the1ysr.github.io';
function composer(card,question){
 const allowed=question.body.startsWith(publicationTag);
 const text=allowed?question.body.slice(publicationTag.length):question.body.startsWith(privateTag)?question.body.slice(privateTag.length):question.body;
 const body=el('p',text);body.dir='auto';
 card.append(body);
 if(!allowed){card.append(el('small','Private · No permission to publish'));return}
 const start=el('button','Reply anonymously');
 card.append(el('small','Anonymous public reply allowed'),start);
 const editor=el('div','');editor.className='compose';editor.hidden=true;card.append(editor);
 start.onclick=()=>{editor.hidden=!editor.hidden;start.textContent=editor.hidden?'Reply anonymously':'Close editor';if(!editor.hidden)prompt.focus()};
 const hint=el('p','Write a public version in your own words. Leave out names, contact details and anything that could identify someone. Only the two fields below will go to GitHub.');
 const prompt=el('textarea',''),reply=el('textarea','');
 prompt.rows=3;reply.rows=6;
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
  const warning=el('p','This will be public, including in GitHub history. Check both texts for identifying details. On GitHub, choose Commit changes and confirm on main to publish. Archive the original here afterward.');
  const confirm=el('input','');confirm.type='checkbox';
  const label=el('label',' I checked both texts and removed identifying details.');label.prepend(confirm);
  const next=el('button','Continue to GitHub');next.className='primary';next.disabled=true;
  confirm.onchange=()=>{next.disabled=!confirm.checked};
  const value=JSON.stringify({question,answer},null,2);
  const filename='_data/replies/q'+Date.now()+'-'+crypto.randomUUID().slice(0,8)+'.json';
  const url=new URL(repo+'/new/main');
  url.searchParams.set('filename',filename);
  url.searchParams.set('value',value);
  const backup=el('button','Copy public text as JSON');
  backup.className='secondary';
  backup.onclick=async()=>{try{await navigator.clipboard.writeText(value);backup.textContent='Copied'}catch{backup.textContent='Select the text below to copy';const code=el('textarea',value);code.readOnly=true;review.append(code);code.select()}};
  next.onclick=()=>{
   if(!confirm.checked)return;
   if(url.href.length>7000){url.searchParams.delete('value');err.textContent='Long reply. Copy the JSON below and paste it into the GitHub editor.'}
   window.open(url.href,'_blank','noopener,noreferrer');
  };
  review.append(el('small','PUBLIC PREVIEW'),heading,el('small','Yasser’s reply'),response,warning,label,next,backup,el('small','If GitHub opens a blank file, paste the copied JSON. File path: '+filename));
 };
}

function showQuestions(){
 const n=items.filter(q=>!q.done).length;
 $('active').textContent='Inbox ('+n+')';$('archived').textContent='Archived ('+(items.length-n)+')';
 $('active').setAttribute('aria-pressed',!archived);$('archived').setAttribute('aria-pressed',archived);
 const query=$('search').value.trim().toLowerCase();
 const list=$('list');list.replaceChildren();
 for(const q of items.filter(q=>q.done===archived&&q.body.toLowerCase().includes(query))){
  const card=document.createElement('section'),row=document.createElement('div');row.className='row';
  const date=el('time',new Date(q.created).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Casablanca'}));
  const button=el('button',archived?'Restore':'Archive');
  button.onclick=async()=>{button.disabled=true;const {error}=await client.rpc('profile_mark',{question_id:q.id,archived:!q.done});if(error){button.disabled=false;msg('Could not update this question. Try again.')}else await refresh()};
  row.append(date,button);card.append(row);composer(card,q);list.append(card)
 }
 if(!list.children.length)list.append(el('section',query?'No matching questions.':archived?'No archived questions.':'No questions yet.'));
 if(items.length===1000)list.append(el('small','Showing the latest 1,000 questions.'));
}
function render({questions,stats}){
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
$('refresh').onclick=refresh;$('active').onclick=()=>{archived=false;showQuestions()};$('archived').onclick=()=>{archived=true;showQuestions()};$('search').oninput=showQuestions;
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
