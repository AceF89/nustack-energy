'use strict'
const $=s=>document.querySelector(s), dialog=$('dialog'), bodyView=$('#content'), actions=$('#actions')
const fmt=(date,opt)=>date.toLocaleDateString('en-US',opt)
const inbox='info@nustackenergy.com'
const pdf='<a href="./NuStack-Investor-NDA.pdf" target="_blank" rel="noopener">Open fillable NDA (PDF)</a>'
const download='<a href="./NuStack-Investor-NDA.pdf" download>Download NDA</a>'
const ndaSteps='<p>Initial pages 1–4 and sign page 5. If a firm is participating, its authorized representative must also initial and sign separately. Save a copy for your records.</p><p>Use Schedule a meeting to sign online and attach your driver’s license or state ID. NuStack will review and countersign separately. Please keep ID photos out of email.</p>'
const textOfNDA=agreement.map(([title,items],i)=>'<details><summary>'+ (i+1) +' / '+title+'</summary>'+items.map(([heading,p])=>(heading?'<h3>'+heading+'</h3>':'')+p.split('\n').map(x=>'<p>'+x+'</p>').join('')).join('')+(i<4?'<p class="note">Initial this page in the PDF.</p>':parties.map(r=>'<h3>'+r+'</h3>').join(''))+'</details>').join('')
const nextIcon='<svg width="18" height="18" viewBox="0 0 20 20"><path d="m7 5 5 5-5 5"/></svg>'
const previousIcon=nextIcon.replace('m7 5 5 5-5 5','m12 5-5 5 5 5')
let state={},focusBefore
function clear(){clearTimeout(state.timer);if(state.preview)URL.revokeObjectURL(state.preview);state.controller?.abort();state={};bodyView.replaceChildren();actions.replaceChildren()}
function closeModal(){dialog.close();clear();focusBefore?.focus({preventScroll:true})}
$('#close').onclick=closeModal
dialog.oncancel=e=>{e.preventDefault();if(!state.meeting)closeModal()}
dialog.onclick=e=>{if(e.target===dialog&&!state.meeting)closeModal()}
function panel(kind,title,html,buttons){
 if(!dialog.open)focusBefore=document.activeElement
 $('#category').textContent=typeof kind==='number'?'Meeting request  /  '+kind+' of 3':kind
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
$('#privacy').onclick=()=>panel('NuStack Energy Inc.','Privacy','<h3>Meeting requests</h3><p>NuStack Energy Inc. uses your contact details and requested time to coordinate a meeting. We use your signed agreement and photo ID to review your identity before sharing confidential material.</p><h3>Documents and identification</h3><p>Your photo is resized on this device. When you send your request, our intake service attaches it to the signed PDF. The owner can access and download the encrypted submission through a private inbox. A copy of the signed PDF, including the uploaded ID, is also emailed to info@nustackenergy.com and nick@nustackenergy.com for review. Inbox records remain until the owner deletes them; email copies are retained separately.</p><p>For access or deletion requests, contact <a href="mailto:'+inbox+'">'+inbox+'</a>. Do not email sensitive documents.</p><h3>Site access</h3><p>Our VPS hosts this public website and may record connection information. Our separate intake service processes meeting requests and signed documents. We use Google Analytics to measure visits to our public pages and openings of the meeting calendar. Google may process cookies and device and usage information. We do not send your contact form contents, signed NDA or ID documents in our analytics events. Advertising personalization is disabled. Learn more at <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener">Google’s privacy information</a>.</p>',[['Close',closeModal]])
$('.faq').onclick=()=>panel('Investor relations','Investor FAQ',[["What is NuStack developing?", "NuStack is developing micro modular nuclear power reactors for demanding industrial applications. We share detailed technical information through approved private discussions."], ["Why is NuStack operating in stealth?", "We are protecting proprietary work while evaluating the technical, commercial and regulatory foundations of the company. This page introduces our focus and approach without disclosing sensitive development details."], ["What stage is the company at?", "We are in early-stage development. The current focus is concept evaluation, industrial and commercial diligence, and regulatory planning. NuStack does not have an operating commercial reactor."], ["How can investors learn more?", "Choose a preferred meeting time, enter your contact details, and complete the NDA and identity steps. Our team will review your request and confirm availability by email."], ["What role will AI play?", "We plan to use controlled AI tools to support engineering knowledge, documentation and workflow efficiency. Qualified people remain responsible for technical decisions; AI is not presented as autonomous reactor control."]].map(([q,a],i)=>'<details '+(!i?'open':'')+'><summary>'+q+'</summary><p>'+a+'</p></details>').join(''),[['Close',closeModal],['Schedule a meeting',start]])
function start(){
 clear()
 const us=new Intl.DateTimeFormat('en-US',{timeZone:'America/Chicago',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date())
 const parts=Object.fromEntries(us.map(o=>[o.type,+o.value]))
 const tomorrow=new Date(parts.year,parts.month-1,parts.day+1,12)
 while([0,6].includes(tomorrow.getDay())) tomorrow.setDate(tomorrow.getDate()+1)
 state={meeting:true,first:tomorrow,day:tomorrow,month:new Date(tomorrow.getFullYear(),tomorrow.getMonth(),1,12),time:'',values:{}}
 calendar()
 if(typeof window.trackNuStackCalendarOpen==='function') window.trackNuStackCalendarOpen()
}
$('.book').onclick=start
function calendar(){
 panel(1,'Select a time','<p>30 min · U.S. Central time</p><p class="note">Choose a preferred time. We’ll confirm availability by email.</p><div class="row month"><button class="round" id="prev" aria-label="Previous month">'+previousIcon+'</button><span id="month"></span><button class="round" id="next" aria-label="Next month">'+nextIcon+'</button></div><div class="dates"></div><h3 id="day" aria-live="polite"></h3><div class="slots"></div>',[['Continue',details]])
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
 grid.innerHTML=['Su','Mo','Tu','We','Th','Fr','Sa'].map(d=>'<span>'+d+'</span>').join('')+'<span></span>'.repeat(new Date(y,mo,1).getDay())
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
const intakeURL='https://nustack-intake.indigoturaco.chatgpt.site'
const submitForm=()=>$('dialog form').requestSubmit()
const escapeText=s=>{const el=document.createElement('span');el.textContent=s;return el.innerHTML}
const letters=/^[A-Za-zÀ-ÖØ-öø-ÿ]{1,8}$/
const printable=/^[\x20-\x7e\u00a0-\u00ff’“”–—]*$/
function validate(el,ok,msg){
 el.setCustomValidity(ok?'':msg)
 if(!ok)el.reportValidity()
 return ok
}
function details(){
 panel(2,'Investor details','<p>'+when()+'</p><form method="post"><label>Full name<input required name="person" minlength="2" maxlength="70" autocomplete="name"></label><label>Email address<input required type="email" name="email" maxlength="120" autocomplete="email"></label><label>Phone number<input required type="tel" name="phone" maxlength="25" autocomplete="tel"></label><label>Investment firm (optional)<input name="firm" maxlength="86" autocomplete="organization"></label><button type="submit" hidden></button></form><p class="note">We’ll fill in your NDA with these details. Have a photo of your driver’s license or state ID ready for the signature page.</p><p class="hint" id="connection" role="status">Checking the private inbox…</p>',[['Back',calendar],['Sign NDA',submitForm]])
 const connection=$('#connection'),session=state
 fetch(intakeURL+'/api/ticket',{credentials:'omit',cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)}).then(async res=>{
  const data=await res.json()
  if(!res.ok||!data.ticket)throw Error()
  if(session===state&&!session.ticket)session.ticket=data.ticket
  connection.textContent='Private inbox connected.'
 }).catch(()=>{connection.className='error';connection.textContent='Connection unavailable. We’ll retry when you send your request.'})
 const f=$('dialog form'),inputs=f.elements
 for(const [k,v] of Object.entries(state.values))inputs[k].value=v
 function collect(){state.values=Object.fromEntries([...new FormData(f)].map(([k,v])=>[k,v.trim()]))}
 f.oninput=e=>{e.target.setCustomValidity('');collect()}
 f.onsubmit=e=>{
  e.preventDefault();collect()
  const {person,email,phone,firm}=state.values
  if(!validate(inputs.person,person.length>1&&printable.test(person),'Enter your full name using Latin letters for the PDF.'))return
  if(!validate(inputs.email,/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email),'Enter a complete email address.'))return
  if(!validate(inputs.phone,/^\+?[0-9(). \-]{7,25}$/.test(phone)&&/^\d{7,15}$/.test(phone.replace(/\D/g,'')),'Enter a phone number with 7 to 15 digits.'))return
  if(!validate(inputs.firm,printable.test(firm),'Use Latin letters for the firm name in the PDF.'))return
  const basis=JSON.stringify([state.values,when()])
  if(basis!==state.basis){
   if(state.preview)URL.revokeObjectURL(state.preview)
   Object.assign(state,{basis,initials:['','','',''],firmInitials:firm?['','','','']:[],signature:'',firmSignature:'',title:'',authorized:false,consent:false,kind:'Driver’s license',photo:null,preview:null,ticket:state.basis?null:state.ticket})
  }
  review(0)
 }
}
function prefill(){
 const {person,email,phone,firm}=state.values
 return '<div class="note prefill">'+[['Full name',person],['Email address',email],['Phone number',phone],['Investment firm',firm||'Individual investor']].map(([k,v])=>'<b>'+k+'</b><span>'+escapeText(v)+'</span>').join('')+'</div>'
}
function review(i){
 const [title,terms]=agreement[i],firm=!!state.values.firm,last=i===4
 const text=terms.map(([heading,p])=>(heading?'<h3>'+heading+'</h3>':'')+p.split('\n').map(line=>'<p>'+line+'</p>').join('')).join('')
 const steps='<div class="sheetmark" aria-hidden="true">'+agreement.map((a,n)=>'<span class="'+(n<=i?'read':'')+'"></span>').join('')+'</div>'
 const init='<label>Your initials · Page '+(i+1)+'<input id="initial" required maxlength="8" autocapitalize="characters"></label>'+(firm?'<label>Firm representative’s initials<input id="firmInitial" required maxlength="8" autocapitalize="characters"></label>':'')
 panel('Sign NDA  /  Page '+(i+1)+' of 5',title,steps+(i===0||last?'<p>'+when()+'</p>'+prefill():'')+'<article class="sheet">'+text+'</article><form class="signline" method="post" autocomplete="off">'+(last?signatureBlock():init)+'<button type="submit" hidden></button></form><p id="result" role="status"></p>',[['Back',()=>i===0?details():review(i-1)],[last?'Send Request':i===3?'Continue to sign':'Next page',submitForm]])
 const f=$('dialog form')
 if(last){wireSignature(f);return}
 const fields=[['#initial',state.initials]]
 if(firm)fields.push(['#firmInitial',state.firmInitials])
 for(const [id,list] of fields){
  const input=$(id);input.value=list[i]
  input.oninput=()=>{list[i]=input.value.trim();input.setCustomValidity('')}
 }
 f.onsubmit=e=>{
  e.preventDefault()
  for(const [id,list] of fields){
   list[i]=$(id).value.trim()
   if(!validate($(id),letters.test(list[i]),'Enter your initials using letters only.'))return
  }
  review(i+1)
 }
}
function signatureBlock(){
 return '<h3>Personal signature</h3><label>Type your full name to sign<input required id="signature" class="ink" maxlength="70"></label>'+
 (state.values.firm?'<h3>Firm signature</h3><label>Your title at '+escapeText(state.values.firm)+'<input id="titleAtFirm" required maxlength="45"></label><label>Type your full name to sign for the firm<input required id="firmSignature" class="ink" maxlength="70"></label><label class="check"><input type="checkbox" id="authorized" required>I am authorized to sign for this firm.</label>':'')+
 '<label class="check"><input type="checkbox" id="consent" required>I have read the NDA, agree to its terms and adopt my typed name as my electronic signature in each capacity shown above.</label>'+
 '<div class="idphoto"><label>Driver’s license or state ID<select id="kind"><option>Driver’s license</option><option>State ID</option></select></label><label>Upload a photo of the front<input id="photo" type="file" accept="image/jpeg,image/png,image/webp"></label><p class="hint">JPG, PNG or WebP · Up to 12 MB</p><img id="preview" alt="Selected ID" hidden><p class="hint" id="imageStatus" role="status"></p></div>'+
 '<p class="legal">Your signed PDF, including your uploaded ID, goes to NuStack’s private inbox and is emailed to info@nustackenergy.com and nick@nustackenergy.com. NuStack will review and countersign separately. <a href="'+intakeURL+'/signudoc-license.txt" target="_blank" rel="noopener">SignuDoc license</a></p>'
}
async function compressPhoto(file){
 if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error()
 const image=await createImageBitmap(file)
 try{
  const ratio=Math.min(1,1600/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
  canvas.width=Math.round(image.width*ratio);canvas.height=Math.round(image.height*ratio)
  if(Math.min(canvas.width,canvas.height)<160)throw Error()
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height)
  const jpeg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.88))
  if(!jpeg||jpeg.size>2100000)throw Error()
  return jpeg
 }finally{image.close()}
}
function wireSignature(f){
 const s=state,button=actions.lastChild
 const controls={signature:'signature',firmSignature:'firmSignature',titleAtFirm:'title',authorized:'authorized',consent:'consent',kind:'kind'}
 const photo=$('#photo'),preview=$('#preview'),msg=$('#imageStatus')
 function refresh(){
  button.disabled=!!s.controller||!s.photo||!s.consent||!s.signature||(!!s.values.firm&&(!s.authorized||!s.title||!s.firmSignature))
  if(s.preview){preview.src=s.preview;preview.hidden=false;msg.textContent='Photo ready to attach.'}
 }
 for(const [id,k] of Object.entries(controls)){
  const el=$('#'+id);if(!el)continue
  const prop=el.type==='checkbox'?'checked':'value'
  el[prop]=s[k]
  el.oninput=()=>{el.setCustomValidity('');s[k]=prop==='checked'?el.checked:el.value.trim();refresh()}
 }
 photo.onchange=async()=>{
  if(!photo.files.length)return
  if(s.preview)URL.revokeObjectURL(s.preview)
  s.preview=s.photo=null;preview.hidden=true;preview.removeAttribute('src')
  msg.className='hint';msg.textContent='Preparing image…';refresh()
  const file=photo.files[0]
  try{
   const blob=await compressPhoto(file)
   if(state!==s||!f.isConnected||photo.files[0]!==file)return
   s.photo=blob;s.preview=URL.createObjectURL(blob);refresh()
  }catch{
   if(photo.files[0]!==file)return
   photo.value='';msg.className='error';msg.textContent='Choose a clear JPG, PNG or WebP photo up to 12 MB with both sides at least 160 pixels.'
  }
 }
 f.onsubmit=e=>{
  e.preventDefault()
  if(button.disabled||s!==state)return
  for(const id of ['#signature','#firmSignature'])if($(id)&&!validate($(id),$(id).value.trim()===s.values.person,'Type your full name exactly as it appears above.'))return
  if(s.values.firm&&!validate($('#titleAtFirm'),printable.test(s.title),'Enter your title using Latin letters.'))return
  sendMeeting(s,f)
 }
 refresh()
}
async function sendMeeting(s,f){
 if(s.controller)return
 const ctrl=s.controller=new AbortController(),timer=setTimeout(()=>ctrl.abort(),45000)
 const disabled=[...actions.children,...f.elements]
 disabled.forEach(el=>el.disabled=true)
 const action=actions.lastChild,status=$('#result')
 action.textContent='Sending…';status.className='';status.textContent='Saving your signed agreement…'
 const opts={credentials:'omit',redirect:'error',signal:ctrl.signal,cache:'no-store'}
 let reason='We couldn’t confirm receipt. Please try again. For help, contact '+inbox+' without attaching ID or documents.'
 try{
  if(!s.ticket||+s.ticket.split('.')[1]<Date.now()+1000){
   const res=await fetch(intakeURL+'/api/ticket',opts)
   if(!res.ok)throw Error()
   s.ticket=(await res.json()).ticket
  }
  const {person:name,email,phone,firm}=s.values
  const {title,initials,firmInitials,signature,firmSignature,authorized,consent,time,kind,ticket}=s
  const day=[s.day.getFullYear(),s.day.getMonth()+1,s.day.getDate()].map(n=>String(n).padStart(2,'0')).join('-')
  const body=new FormData()
  body.set('details',JSON.stringify({name,email,phone,firm,title,initials,firmInitials,signature,firmSignature,authorized,consent,attach:!!s.photo,day,time,kind,ticket,offset:new Date().getTimezoneOffset(),version:'NuStack-20261213-1'}))
  body.set('photo',s.photo,'identification.jpg')
  const res=await fetch(intakeURL+'/api/submit',{...opts,method:'POST',body})
  const result=await res.json()
  if(!res.ok||!result.received||result.id!==ticket.split('.')[0]){
   if(result.error==='expired')s.ticket=null
   reason=({date:'This date is no longer available. Reopen the calendar and choose a future weekday.',image:'Please select a different ID photo.',fields:'Check your contact details, initials and signatures.',limit:'Too many attempts. Please try again later.',changed:'This request was already received with different details. Contact NuStack before sending again.'})[result.error]||reason
   throw Error()
  }
  if(state===s)finish()
 }catch{
  if(state!==s)return
  disabled.forEach(el=>el.disabled=false);action.textContent='Send Request'
  status.className='error';status.textContent=reason;status.scrollIntoView({block:'nearest'})
 }finally{clearTimeout(timer);s.controller=null}
}
function finish(){
 const date=when()
 clear()
 state.meeting=true
 panel('Meeting request received','Thank you!','<p>One of our team members is looking forward to connecting with you soon!</p><div class="success">'+date+' · 30 minutes</div><p class="hint">We’ll follow up to confirm your time.</p>',[])
}
