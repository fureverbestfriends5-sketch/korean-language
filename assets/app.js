
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function speak(t){try{let u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function norm(s){return String(s||'').replace(/[\s.!?]/g,'')}
function shuffleSeed(arr,seed){let a=arr.slice();let x=seed*997+13;for(let i=a.length-1;i>0;i--){x=(x*9301+49297)%233280;let j=Math.floor(x/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function saveProgress(key,score){try{let d=JSON.parse(localStorage.getItem('sumanProgress')||'{}');d[key]={score:score,date:new Date().toISOString().slice(0,10)};localStorage.setItem('sumanProgress',JSON.stringify(d));
let days=JSON.parse(localStorage.getItem('sumanDays')||'[]');let today=new Date().toISOString().slice(0,10);if(!days.includes(today))days.push(today);localStorage.setItem('sumanDays',JSON.stringify(days))}catch(e){}}
function speakSpeed(t,r){try{let u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=r;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
function submitRecord(name,level,score,result,answers,btn,note){
 btn.disabled=true;btn.textContent='Sending…';
 fetch(BACKEND_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},
 body:JSON.stringify({name:name,level:level,score:score,result:result,answers:answers})})
 .then(()=>{btn.textContent='✅ Submitted to Yuwaraj';saveProgress(name,score);try{let d=JSON.parse(localStorage.getItem('sumanDone')||'[]');if(!d.includes(name))d.push(name);localStorage.setItem('sumanDone',JSON.stringify(d))}catch(e){};document.querySelectorAll('.locked-answer').forEach(b=>{b.disabled=false;b.textContent=b.textContent.replace('🔒 ','')});note.innerHTML='✅ Done! Record sent directly to Yuwaraj.'})
 .catch(()=>{btn.disabled=false;btn.textContent='✅ Submit to Yuwaraj';note.textContent='⚠️ Sending failed. Try again.'});
}
function record(btn,status,box){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR){status.textContent='Speech recognition not supported here — type what you said.';return}
 const r=new SR();r.lang='ko-KR';r.interimResults=false;status.textContent='🎙️ Listening… speak Korean now';
 r.onresult=e=>{let t=e.results[0][0].transcript;box.value=t;status.textContent='✅ Recorded: '+t;box.dispatchEvent(new Event('speaking-recorded',{bubbles:true}))};
 r.onerror=()=>status.textContent='Recording failed — type what you said.';
 r.start();
}
// Scan notebook + Roman writing help
function romanToHangul(input){
 const ini={'g':0,'kk':1,'k':15,'n':2,'d':3,'tt':4,'t':16,'r':5,'l':5,'m':6,'b':7,'pp':8,'p':17,'s':9,'ss':10,'j':12,'jj':13,'ch':14,'h':18,'':11};
 const vow={'a':0,'ae':1,'ya':2,'yae':3,'eo':4,'e':5,'yeo':6,'ye':7,'o':8,'yo':12,'u':13,'yu':17,'eu':18,'ui':19,'i':20,'wa':9,'wae':10,'oe':11,'wo':14,'we':15,'wi':16};
 const fin={'':0,'g':1,'k':1,'n':4,'d':7,'t':7,'r':8,'l':8,'m':16,'b':17,'p':17,'s':19,'ss':20,'ng':21,'j':22,'ch':23,'h':27};
 let dict={'haksaeng':'학생','jeoneun':'저는','gamsahamnida':'감사합니다','annyeonghaseyo':'안녕하세요','eoseo oseyo':'어서 오세요'};let low=input.toLowerCase().trim();if(dict[low])return dict[low];let s=input.toLowerCase().replace(/[^a-z ]/g,' '),out='';
 s.split(' ').forEach(word=>{
  let i=0;
  while(i<word.length){
   let rest=word.slice(i),im='',vm='',fm='';
   for(let k of ['kk','tt','pp','ss','jj','ch','g','k','n','d','t','r','l','m','b','p','s','j','h']) if(rest.startsWith(k)&&/[aeiou]/.test(rest[k.length]||'')){im=k;break}
   rest=rest.slice(im.length);
   for(let k of ['yae','yeo','wae','ae','ya','eo','ye','yo','yu','eu','ui','wa','oe','wo','we','wi','a','e','o','u','i']) if(rest.startsWith(k)){vm=k;break}
   if(!vm){out+=rest[0]||'';i++;continue}
   rest=rest.slice(vm.length);
   // final consonant if next is not vowel-start syllable
   for(let k of ['ng','ss','ch','g','k','n','d','t','r','l','m','b','p','s','j','h']) if(rest.startsWith(k)&&!/[aeiou]/.test(rest[k.length]||'')){fm=k;break}
   out+=String.fromCharCode(0xAC00+((ini[im]??11)*21+vow[vm])*28+(fin[fm]||0));
   i+=im.length+vm.length+fm.length;
  }
  out+=' ';
 });
 return out.trim();
}
async function scanNotebook(file,target,status){
 status.textContent='📷 Scanning notebook… please wait';
 try{
  if(!window.Tesseract){await new Promise((res,rej)=>{let sc=document.createElement('script');sc.src='https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc)})}
  const r=await Tesseract.recognize(file,'kor+eng');
  let text=(r.data.text||'').trim();
  if(text){target.value=text;target.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='✅ Scanned and filled in writing bar. Please check spelling.'}
  else status.textContent='⚠️ Could not read photo. Take clear close photo, or write Roman and convert.';
 }catch(e){status.textContent='⚠️ Scan failed. Check internet, or write Roman and convert.'}
}
document.addEventListener('DOMContentLoaded',()=>{
 document.querySelectorAll('input.write,#write').forEach(inp=>{
  let box=document.createElement('div');
  box.innerHTML='<button type="button" class="ghost">📷 Scan notebook</button> <button type="button" class="ghost">🔤 Roman → Korean</button> <span class="small"></span><input type="file" accept="image/*" capture="environment" style="display:none">';
  inp.insertAdjacentElement('afterend',box);
  let btns=box.querySelectorAll('button'),file=box.querySelector('input[type=file]'),status=box.querySelector('span');
  btns[0].onclick=()=>file.click();
  file.onchange=()=>{if(file.files[0])scanNotebook(file.files[0],inp,status)};
  btns[1].onclick=()=>{let r=prompt('Write in Roman language (example: mul juseyo)');if(r){inp.value=romanToHangul(r);inp.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='✅ Roman converted to Korean. Please check.'}};
 });
});

// Speaking correction help
function analyseSpeaking(text,model){
 let said=String(text||'').trim(), target=String(model||'').trim();
 if(!said) return {html:'⚠️ No speaking yet. Record first, then analyse.<br><b>Correct answer:</b> <span class="kr">'+esc(target)+'</span>'};
 let tw=target.replace(/[.!?]/g,'').split(/\s+/), sw=said.replace(/[.!?]/g,'').split(/\s+/);
 let missing=tw.filter(w=>!sw.includes(w)), extra=sw.filter(w=>!tw.includes(w));
 let score=Math.max(0,Math.round((tw.length-missing.length)/tw.length*100));
 return {score:score,html:'<b>Speaking score: '+score+'%</b><br>'+
  '<b>You said:</b> <span class="kr">'+esc(said)+'</span><br>'+
  '<b>Correct answer:</b> <span class="kr">'+esc(target)+'</span><br>'+
  (missing.length?'<b>What you missed / spoiled:</b> <span class="kr">'+esc(missing.join(' '))+'</span><br>':'✅ No missing words. Very good!<br>')+
  (extra.length?'<b>Extra / wrong words:</b> <span class="kr">'+esc(extra.join(' '))+'</span><br>':'')+
  '<b>Reason:</b> Polite customer sentences need correct words and ending 요/니다/세요. Missing words change meaning.<br>'+
  '<b>Similar speaking question:</b> Say the correct answer out loud 3 times, record again, and try to reach 90%+.'};
}
document.addEventListener('DOMContentLoaded',()=>{
 let box=document.querySelector('textarea#speak'); if(!box) return;
 let wrap=document.createElement('div');
 wrap.innerHTML='<button type="button" class="ghost">🎙️ Analyse my speaking — what did I spoil?</button> <button type="button" class="ghost">🔊 Hear correct answer</button><div></div>';
 box.insertAdjacentElement('afterend',wrap);
 let btns=wrap.querySelectorAll('button'),out=wrap.querySelector('div');
 btns[0].onclick=()=>{let model=(typeof modelText!=='undefined')?modelText:'';out.innerHTML='<div class="card">'+analyseSpeaking(box.value,model).html+'</div>'};
 btns[1].onclick=()=>{if(typeof modelText!=='undefined')speak(modelText)};
});


// Improve her own speaking answer, speak it, record again
function improveAnswer(said,model){
 let t=String(said||'').trim();
 if(!t) return model;
 // if close to model, corrected version is model
 let tw=model.replace(/[.!?]/g,'').split(/\s+/), sw=t.replace(/[.!?]/g,'').split(/\s+/);
 let hit=tw.filter(w=>sw.includes(w)).length;
 if(hit>=Math.max(1,tw.length*0.4)) return model;
 // otherwise polish her own words: polite ending
 let out=t.replace(/[.!?]+$/,'');
 if(!/(요|니다|세요)$/.test(out)) out+='요';
 return out+'.';
}
document.addEventListener('DOMContentLoaded',()=>{
 let box=document.querySelector('textarea#speak'); if(!box) return;
 box.addEventListener('speaking-recorded',()=>{
  let model=(typeof modelText!=='undefined')?modelText:'';
  let improved=improveAnswer(box.value,model);
  let old=document.getElementById('improveBox'); if(old)old.remove();
  let div=document.createElement('div'); div.id='improveBox'; div.className='card';
  div.innerHTML='<h3>🎙️ Your speaking, corrected</h3>'+
   '<p><b>You said:</b> <span class="kr">'+esc(box.value)+'</span></p>'+
   '<div>'+analyseSpeaking(box.value,model).html+'</div>'+
   '<p><b>Improved answer (your answer, corrected):</b><br><span class="kr">'+esc(improved)+'</span></p>'+
   '<button type="button">🔊 Listen improved answer</button> '+
   '<button type="button" class="ghost">🎙️ Record again</button>'+
   '<p class="small">Listen, repeat out loud, then record again. Aim 90%+.</p>';
  box.insertAdjacentElement('afterend',div);
  let btns=div.querySelectorAll('button');
  btns[0].onclick=()=>speak(improved);
  speak(improved);
  btns[1].onclick=()=>{let r=document.getElementById('rec'); if(r)r.click();};
 });
});

