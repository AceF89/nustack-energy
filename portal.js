'use strict'
const $=s=>document.querySelector(s), dialog=$('dialog'), bodyView=$('#content'), actions=$('#actions')
const fmt=(date,opt)=>date.toLocaleDateString('en-US',opt)
const inbox='info@buildassistai.com'
const pdf='<a href="./NuStack-Investor-NDA.pdf" target="_blank" rel="noopener">Open fillable NDA (PDF)</a>'
const download='<a href="./NuStack-Investor-NDA.pdf" download>Download NDA</a>'
const ndaSteps='<p>Initial pages 1–4 and sign page 5. If a firm is participating, its authorized representative must also initial and sign separately. Save a copy for your records.</p><p>We’ll arrange private return and countersignature before discussing the pitch deck. Please keep signed documents and ID photos out of email.</p>'
const textOfNDA=agreement.map(([title,items],i)=>'<details><summary>'+ (i+1) +' / '+title+'</summary>'+items.map(([heading,p])=>(heading?'<h3>'+heading+'</h3>':'')+p.split('\n').map(x=>'<p>'+x+'</p>').join('')).join('')+(i<4?'<p class="note">Initial this page in the PDF.</p>':parties.map(r=>'<h3>'+r+'</h3>').join(''))+'</details>').join('')
const nextIcon='<svg width="18" height="18" viewBox="0 0 20 20"><path d="m7 5 5 5-5 5"/></svg>'
const previousIcon=nextIcon.replace('m7 5 5 5-5 5','m12 5-5 5 5 5')
let state={},focusBefore
function clear(){state.controller?.abort();state={};bodyView.replaceChildren();actions.replaceChildren()}
function closeModal(){dialog.close();clear();focusBefore?.focus({preventScroll:true})}
$('#close').onclick=closeModal
dialog.oncancel=e=>{e.preventDefault();closeModal()}
dialog.onclick=e=>{if(e.target===dialog)closeModal()}
function panel(kind,title,html,buttons){
 if(!dialog.open)focusBefore=document.activeElement
 $('#category').textContent=typeof kind==='number'?'Meeting request  /  '+kind+' of 2':kind
 bodyView.innerHTML='<h2 tabindex="-1" id="title">'+title+'</h2>'+html
 actions.replaceChildren()
 for(const [i,[name,fn]] of buttons.entries()){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=fn
  if(i===buttons.length-1)b.className='primary'
  actions.append(b)
 }
 if(!dialog.open)dialog.showModal()
 bodyView.scrollTop=0;$('#title').focus({preventScroll:true})
}
function previewNDA(){
 panel('NuStack Energy Inc.','Investor NDA','<div class="row ndalinks">'+pdf+download+'</div>'+ndaSteps+'<article>'+textOfNDA+'</article>',[['Close',closeModal],['Schedule a meeting',start]])
}
$('#nda').onclick=previewNDA
$('#privacy').onclick=()=>panel('NuStack Energy Inc.','Privacy','<p>When you send a meeting request, we use your name, email, optional firm and preferred time to respond and coordinate a meeting. FormSubmit forwards these details to '+inbox+' and retains submissions for 30 days. You can also contact us directly by email.</p><h3>Documents and identification</h3><p>Complete the PDF on your device. This site does not receive completed agreements or photos of identification. We arrange document return separately.</p><h3>Site access</h3><p>GitHub Pages hosts this site and may record connection information. We use no advertising trackers.</p>',[['Close',closeModal]])
$('.faq').onclick=()=>panel('Investor relations','Investor FAQ',[
 ['How do I request a meeting?','Choose a preferred time in U.S. Central time and send your contact details. We’ll confirm availability by email.'],
 ['When can I see the pitch deck?','We discuss approved materials privately once all required signatures, identity checks and disclosure approvals are in place.'],
 ['How do I sign the NDA?','Open the fillable PDF, initial pages 1–4 and sign page 5. We’ll arrange a private way to return your copy. '+pdf],
 ['Can I invite a partner or adviser?','Request approval before including anyone else. Additional attendees may need their own NDA.'],
 ['Is this a NuStack facility?','The animation is a fictional illustration. It shows no actual NuStack facility or technical design.']
].map(([q,a],i)=>'<details '+(!i?'open':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join(''),[['Close',closeModal],['Schedule a meeting',start]])
function start(){
 clear()
 const us=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date())
 const parts=Object.fromEntries(us.map(o=>[o.type,+o.value]))
 const tomorrow=new Date(parts.year,parts.month-1,parts.day+1,12)
 while([0,6].includes(tomorrow.getDay())) tomorrow.setDate(tomorrow.getDate()+1)
 state={first:tomorrow,day:tomorrow,month:new Date(tomorrow.getFullYear(),tomorrow.getMonth(),1,12),time:'',values:{}}
 calendar()
}
$('.book').onclick=start
function calendar(){
 panel(1,'Select a time','<p>30 min · U.S. Central time</p><p class="note">Choose a preferred time. We’ll confirm availability by email.</p><div class="row month"><button class="round" id="prev" aria-label="Previous month">'+previousIcon+'</button><span id="month"></span><button class="round" id="next" aria-label="Next month">'+nextIcon+'</button></div><div class="dates"></div><h3 id="day" aria-live="polite"></h3><div class="slots"></div>',[['Cancel',closeModal],['Continue',details]])
 $('#prev').onclick=()=>change(-1);$('#next').onclick=()=>change(1)
 paint()
}
function change(dir){
 state.month.setMonth(state.month.getMonth()+dir)
 state.day=new Date(Math.max(state.month,state.first));while([0,6].includes(state.day.getDay()))state.day.setDate(state.day.getDate()+1)
 state.time='';paint()
}
function longDate(){return fmt(state.day,{weekday:'long',month:'long',day:'numeric'})}
function when(){return longDate()+', '+state.day.getFullYear()+' · '+state.time+' CT'}
function paint(){
 const m=state.month,y=m.getFullYear(),mo=m.getMonth(),grid=$('.dates')
 const delta=12*(y-state.first.getFullYear())+mo-state.first.getMonth()
 $('#prev').disabled=delta<=0;$('#next').disabled=delta>=3
 $('#month').textContent=fmt(m,{month:'long',year:'numeric'})
 grid.innerHTML=['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>'<span>'+d+'</span>').join('')+'<span></span>'.repeat(m.getDay())
 for(let i=1;i<=new Date(y,mo+1,0).getDate();i++){
  let d=new Date(y,mo,i,12),b=document.createElement('button')
  b.textContent=i;b.disabled=d<state.first||[0,6].includes(d.getDay())
  b.setAttribute('aria-label',fmt(d,{dateStyle:'full'}))
  b.setAttribute('aria-pressed',+d===+state.day)
  b.onclick=()=>{state.day=d;state.time='';paint();$('.dates [aria-pressed=true]').focus({preventScroll:true})}
  grid.append(b)
 }
 $('#day').textContent=longDate()
 $('.slots').replaceChildren()
 for(const time of ['9:30 AM','11:00 AM','1:30 PM','3:00 PM']){
  let b=document.createElement('button')
  b.textContent=time;b.setAttribute('aria-pressed',time===state.time)
  b.onclick=()=>{state.time=time;$('.slots [aria-pressed=true]')?.setAttribute('aria-pressed','false');b.setAttribute('aria-pressed','true');actions.lastChild.disabled=false}
  $('.slots').append(b)
 }
 actions.lastChild.disabled=!state.time
}
function details(){
 panel(2,'Investor details','<p>'+when()+'</p><form method="post"><label>Full name<input required name="person" maxlength="90" autocomplete="name"></label><label>Email address<input required type="email" name="email" maxlength="150" autocomplete="email"></label><label>Investment firm (optional)<input name="firm" maxlength="120" autocomplete="organization"></label><input type="text" name="_honey" tabindex="-1" autocomplete="off" hidden><button type="submit" hidden></button></form><p class="note">FormSubmit forwards your details and preferred time to '+inbox+'. We require a signed NDA before discussing the deck. '+pdf+'</p><p id="result" role="status" aria-live="polite"></p><p class="alternative"><a id="direct" href="mailto:'+inbox+'">Use your email app instead</a></p>',[['Back',calendar],['Send request',()=>$('form').requestSubmit()]])
 const f=$('form'),inputs=f.elements,session=state
 for(const k of Object.keys(session.values))inputs[k].value=session.values[k]
 function collect(){
   const values={name:inputs.person.value.trim(),email:inputs.email.value.trim(),firm:inputs.firm.value.trim(),time:when()}
   $('#direct').href='mailto:'+inbox+'?subject=NuStack%20Energy%20meeting%20request&body='+encodeURIComponent(['I would like to request a 30-minute meeting.',values.time,values.name,values.email,values.firm].join('\n'))
   state.values={person:values.name,email:values.email,firm:values.firm}
   return values
 }
 f.oninput=()=>{inputs.person.setCustomValidity('');collect()}
 collect()
 f.onsubmit=async e=>{
   e.preventDefault()
   if(session.controller||session!==state||inputs._honey.value)return
   const data=collect()
   if(!data.name){inputs.person.setCustomValidity('Enter your full name.');inputs.person.reportValidity();return}
   const ctrl=session.controller=new AbortController()
   const abort=setTimeout(()=>ctrl.abort(),18000)
   const buttons=[...actions.children,...f.elements]
   buttons.forEach(el=>el.disabled=true)
   const status=$('#result')
   status.textContent='Sending your request…'
   try{
     const res=await fetch('https://formsubmit.co/ajax/'+inbox,{
       method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
       credentials:'omit',signal:ctrl.signal,
       body:JSON.stringify({name:data.name,email:data.email,firm:data.firm||'Individual',preferred_time:data.time,_subject:'NuStack Energy | Investor meeting request',_template:'table'})
     })
     const response=await res.json()
     if(!res.ok||String(response.success)!=='true'||/activat|confirm your email/i.test(response.message||''))throw Error('Unconfirmed')
     if(session===state)finish()
   }catch{
     if(session!==state)return
     status.className='error'
     status.textContent='We couldn’t confirm delivery. Please use the email link below to send your request directly.'
     buttons.forEach(el=>el.disabled=false)
     status.scrollIntoView({block:'nearest'})
   }finally{clearTimeout(abort);session.controller=null}
 }
}
function finish(){
 const date=when()
 clear()
 panel('Investor relations','Request submitted','<p>We’ll follow up by email to confirm a time.</p><div class="summary">'+date+' · 30 minutes</div><h3>Before the meeting</h3>'+ndaSteps+'<div class="row ndalinks">'+pdf+download+'</div>',[['Done',closeModal]])
}
