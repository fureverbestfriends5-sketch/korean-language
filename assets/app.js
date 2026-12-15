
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
 .then(()=>{btn.textContent='✅ Submitted to Yuwaraj';saveProgress(name,score);try{let d=JSON.parse(localStorage.getItem('sumanDone')||'[]');if(!d.includes(name))d.push(name);localStorage.setItem('sumanDone',JSON.stringify(d))}catch(e){};document.querySelectorAll('.locked-answer').forEach(b=>{b.disabled=false;b.textContent=b.textContent.replace('🔒 ','')});note.innerHTML='🎉 Ramro garyau! ✅ Done! Record sent directly to Yuwaraj. Bholi ko Day Hub bata Continue gara.'})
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
 let dict={'haksaeng':'학생','jeoneun':'저는','gamsahamnida':'감사합니다','annyeonghaseyo':'안녕하세요','eoseo oseyo':'어서 오세요','jeoneun haksaengieyo':'저는 학생이에요','haksaengieyo':'학생이에요','mul juseyo':'물 주세요'};let low=input.toLowerCase().trim();if(dict[low])return dict[low];let s=input.toLowerCase().replace(/[^a-z ]/g,' '),out='';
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


// ===== P1/P2 helpers =====
const ROM_I=['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
const ROM_V=['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
const ROM_F=['','k','k','ks','n','nj','nh','t','l','lg','lm','lb','ls','lt','lp','lh','m','p','ps','t','t','ng','t','t','k','t','p','h'];
function romanize(ko){return String(ko||'').split('').map(c=>{let n=c.charCodeAt(0)-0xAC00;if(n<0||n>11171)return c;
 let i=Math.floor(n/588),v=Math.floor((n%588)/28),f=n%28;return ROM_I[i]+ROM_V[v]+ROM_F[f]}).join('').replace(/\s+/g,' ').trim()}
const CUSTOMER_SAYS=new Set(['물 주세요.','얼마예요?','콜라 하나 주세요.','두 개 주세요.','조금만 맵게 해 주세요.','아주 맵게 해 주세요.','고추 빼 주세요.','땅콩 들어가요?','해산물 빼 주세요.','밥 하나 추가해 주세요.','수저 하나 더 주세요.','휴지 주세요.','포장해 주세요.','너무 짜요.','이거 맵지 않게 해 주세요.','주문이 잘못 나왔어요.','영수증 있으세요?']);
function sentTag(ko,dayIdx){if(CUSTOMER_SAYS.has(ko))return '<span class="tag cust">🗣️ Customer says — bujhne</span>';
 if([6,47,48].includes(dayIdx))return '<span class="tag out">🌍 Outside life</span>';
 return '<span class="tag">🙋 You say</span>'}
const GLOSS={'물':'water/pani','주세요.':'please give/dinus','얼마예요?':'how much/kati','저는':'I/ma','학생이에요.':'student/ bidyarthi','어서':'welcome','오세요!':'come/aunus','감사합니다.':'thank you/dhanyabad','죄송합니다.':'sorry/mafi','잠시만':'a moment/ekchin','기다려':'wait/parkhanus','메뉴판':'menu','여기':'here/yaha','있습니다.':'is/cha','주문하시겠어요?':'order?','뭐':'what/ke','드릴까요?':'shall I bring?','괜찮으세요?':'okay?/thik cha?','확인해':'check','드리겠습니다.':'I will (polite)','사장님께':'to boss','여쭤보겠습니다.':'I will ask','천천히':'slowly/bistari','말씀해':'speak','다시':'again/feri','한번':'once','계산해':'payment/hisab','카드세요,':'card?','현금이세요?':'cash?','예약하셨어요?':'reservation?','몇':'how many/kati','분이세요?':'people (polite)','알겠습니다.':'understood/bujhye','맛있게':'deliciously','드세요!':'eat/khanus','음식':'food/khana','나왔습니다.':'came out/ayo','더':'more/thap','필요하신':'needed','거':'thing','있으세요?':'have?','불러':'call/bolaunus','바로':'right away/turant','조금만':'a little/ali','이해':'understand','못':'cannot','해요.':'do','학교에':'to school','대학교':'university','공부해요.':'study','일해요.':'work','서빙':'serving','배우고':'learn','싶어요.':'want to','네팔에서':'from Nepal','왔어요.':'came','주방에서':'in kitchen','지금':'now/ahile','오늘':'today/aja','내일':'tomorrow/bholi','어제':'yesterday/hijo','친구':'friend/sathi','밥':'rice/food','원입니다.':'won is','개':'counter (things)','분':'counter (people polite)','시':'o clock','분':'minutes','테이블':'table','주방에':'to kitchen','음료':'drink','반찬':'side dishes','포장':'takeout/packing','영수증':'receipt','거스름돈':'change/firta paisa','전화번호':'phone number','이름':'name','성함과':'name (polite) and','연락처를':'contact','알레르기':'allergy','재료':'ingredients','돼지고기는':'pork','해산물':'seafood','매워요.':'spicy/piro','짜요.':'salty/nunilo','달아요.':'sweet/guliyo','뜨거워요.':'hot/tato','조심하세요.':'be careful','맛있어요.':'delicious/mitho','인기':'popular','추천':'recommendation','자리':'seat','창가':'window','의자':'chair','아기':'baby','순서대로':'in order','안내해':'guide','수저':'spoon+chopsticks','휴지':'tissue','앞치마':'apron','설거지':'dishes','마감':'closing','쓰레기':'trash','환불':'refund','할인':'discount','취소':'cancel','배달':'delivery','주소':'address','주문':'order','번호':'number','라이더님':'rider','스케줄':'schedule','월급':'salary','시험':'exam','주말에':'on weekend','수업':'class','전공':'major','컴퓨터공학':'computer engineering','가천대학교':'Gachon University','한국어':'Korean language','열심히':'hard/diligently','연습':'practice','기회':'chance','생각':'thought','중요해요.':'important','그리워요.':'miss','생활':'life','병원':'hospital','약국':'pharmacy','버스':'bus','지하철':'subway','길':'road/way','가게':'shop/pasal'};
function breakdown(ko){return String(ko||'').split(/\s+/).map(w=>esc(w)+(GLOSS[w]?' <span class="small">('+esc(GLOSS[w])+')</span>':'')).join(' · ')}
function saveMistake(ko,en){try{let m=JSON.parse(localStorage.getItem('sumanMistakes')||'[]');
 if(!m.find(x=>x.ko===ko))m.push({ko:ko,en:en,date:new Date().toISOString().slice(0,10),due:Date.now()+864e5});
 localStorage.setItem('sumanMistakes',JSON.stringify(m))}catch(e){}}
function toggleBookmark(ko,en,btn){try{let b=JSON.parse(localStorage.getItem('sumanBookmarks')||'[]');
 let i=b.findIndex(x=>x.ko===ko);if(i>=0){b.splice(i,1);btn.textContent='☆ Save'}else{b.push({ko:ko,en:en});btn.textContent='★ Saved'}
 localStorage.setItem('sumanBookmarks',JSON.stringify(b))}catch(e){}}
function streak(){try{let d=JSON.parse(localStorage.getItem('sumanDays')||'[]').sort();if(!d.length)return 0;
 let n=0,t=new Date();for(;;){let key=t.toISOString().slice(0,10);if(d.includes(key)){n++;t.setDate(t.getDate()-1)}else if(n===0){t.setDate(t.getDate()-1);if(!d.includes(t.toISOString().slice(0,10)))break}else break}return n}catch(e){return 0}}
function applyPrefs(){try{if(localStorage.getItem('sumanDark')==='1')document.body.classList.add('dark');
 if(localStorage.getItem('sumanBig')==='1')document.body.classList.add('big')}catch(e){}}
document.addEventListener('DOMContentLoaded',applyPrefs);
function toggleDark(){document.body.classList.toggle('dark');try{localStorage.setItem('sumanDark',document.body.classList.contains('dark')?'1':'0')}catch(e){}}
function toggleFont(){document.body.classList.toggle('big');try{localStorage.setItem('sumanBig',document.body.classList.contains('big')?'1':'0')}catch(e){}}
function toggleRom(cb){document.querySelectorAll('.rom').forEach(e=>e.style.display=cb.checked?'':'none');
 try{localStorage.setItem('sumanRom',cb.checked?'1':'0')}catch(e){}}
function speakVoice(t){try{let vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ko'));
 let idx=parseInt(localStorage.getItem('sumanVoice')||'0');let u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';u.rate=.85;
 if(vs.length)u.voice=vs[idx%vs.length];speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){speak(t)}}
function cycleVoice(){let vs=speechSynthesis.getVoices().filter(v=>v.lang.startsWith('ko'));
 let idx=(parseInt(localStorage.getItem('sumanVoice')||'0')+1);try{localStorage.setItem('sumanVoice',idx)}catch(e){}
 alert(vs.length>1?'Voice changed ('+(idx%vs.length+1)+' of '+vs.length+' Korean voices — male/female if your phone has both). Tap Listen to hear.':'This phone has only one Korean voice.');}
const NEPALI_EN={"Please give me water.": "Malai pani dinus.", "How much is this?": "Yo kati ho?", "I am a student.": "Ma bidyarthi hu.", "I don't understand. Please speak slowly.": "Maile bujhina. Bistari bolnus.", "Welcome!": "Swagat cha!", "It is 5,000 won.": "5,000 won ho.", "It is 12,000 won.": "12,000 won ho.", "Please give me two.": "Dui ota dinus.", "One person. (polite counter for customers)": "Ek jana hunuhuncha.", "Four people?": "Char jana hunuhuncha?", "What time is it?": "Kati bajyo?", "I start work at 5 p.m.": "Ma beluka 5 baje kaam suru garchu.", "Today is Tuesday.": "Aja Mangalbar ho.", "I am off tomorrow.": "Bholi mero bida cha.", "I work on weekends.": "Ma weekend ma kaam garchu.", "This is spicy.": "Yo piro cha.", "It is salty.": "Nunilo cha.", "It is sweet.": "Guliyo cha.", "It is hot. Be careful.": "Tato cha. Hos garnus.", "It is delicious.": "Mitho cha.", "Thank you.": "Dhanyabad.", "Thank you!": "Dhanyabad!", "I am sorry.": "Mafi garnus.", "Please wait a moment.": "Ekchin parkhanus.", "Are you okay?": "Thik hunuhuncha?", "Shall I help you?": "Ma sahayog garu?", "I worked yesterday.": "Hijo maile kaam gare.", "I study today.": "Aja ma padhchu.", "I go to school tomorrow. (학교 = school; university = 대학교)": "Bholi ma school janchu (학교=school, 대학교=university).", "I rested at home.": "Ghar ma aaram gare.", "I ate with a friend.": "Sathi sanga khana khaye.", "How many people?": "Kati jana hunuhuncha?", "Please sit here. I will guide you.": "Yaha basnus. Ma liera janchu.", "Here is the menu.": "Menu yaha cha.", "I will bring water.": "Ma pani lyaidinchu.", "Hello.": "Namaste / Hello.", "Do you have a reservation?": "Reservation garnu bhako cha?", "This way.": "Yeta bata.", "Is this seat okay?": "Yo seat thik cha?", "There is also a window seat.": "Jhyal tira ko seat pani cha.", "Please sit here.": "Yaha basnus.", "Shall I bring one more chair?": "Arko euta kursi lyaidiu?", "Do you need a baby chair?": "Baby chair chahinchha?", "Sorry, there are no seats.": "Mafi garnus, seat chaina.", "Please wait about 10 minutes.": "Karib 10 minute parkhanus.", "Please write your name.": "Afnno naam lekhnus.", "I will seat you in order.": "Ma palo anusar basauchu.", "Please wait a little.": "Ali parkhanus.", "Here is water.": "Pani yaha cha.", "Shall I bring drinks first?": "Pahila drink lyaidiu?", "This is the recommended menu.": "Yo sifaris gareko menu ho.", "Please look slowly.": "Bistari hernus.", "Would you like to order?": "Order garnu huncha?", "What shall I bring you?": "Ke lyaidiu?", "Do you need anything else?": "Arko kei chahinchha?", "Is everything okay?": "Sabai thik cha?", "Shall I process your payment?": "Hisab garidiu?", "Hello, boss.": "Namaste, boss.", "Until what time should I work today? (polite to boss)": "Kati baje samma kaam garne ho?", "How do I do this?": "Yo kasari garne?", "I understand.": "Bujhe.", "Good work today.": "Aja ramro kaam garnu bhayo.", "Good work.": "Ramro kaam garnu bhayo.", "Welcome! How many people?": "Swagat cha! Kati jana?", "Please call me when you order.": "Order garda malai bolaunus.", "What would you like?": "Ke linu huncha?", "Will you have this?": "Yo nai linu huncha?", "How many shall I bring?": "Kati ota lyaidiu?", "Yes, understood.": "Hajur, bujhe.", "Shall I make it spicy?": "Piro banaidiu?", "Shall I make it not spicy?": "Piro nabanaidiu?", "Please make it a little spicy.": "Ali matra piro banaidinus.", "Please make it very spicy.": "Dherai piro banaidinus.", "Please remove the chili.": "Khursani hataidinus.", "Do you have an allergy?": "Allergy cha?", "Any allergy?": "Allergy cha?", "Does it contain peanuts?": "Yesma badam cha?", "Is pork okay for you?": "Sungur ko masu thik cha?", "Please remove seafood.": "Samudri khana hataidinus.", "I will check the ingredients.": "Ma samagri check garchu.", "What drink shall I bring?": "Kun drink lyaidiu?", "One cola, please.": "Euta cola dinus.", "Shall I bring more side dishes?": "Thap side dish lyaidiu?", "More side dishes?": "Thap side dish?", "Please add one rice.": "Euta bhat thapidinus.", "I will bring more water.": "Ma thap pani lyaidinchu.", "Let me confirm your order.": "Order confirm garchu.", "One kimchi stew and two rice, correct?": "Euta kimchi stew, dui bhat, thik ho?", "I will prepare it right away.": "Turuntai tayar garchu.", "Anything else you need?": "Arko kei chahinchha?", "Sorry, it is sold out today.": "Mafi garnus, aja sakiyo.", "How about this menu?": "Yo menu kasto cha?", "It is a popular menu.": "Yo lokpriya menu ho.", "It will come in again tomorrow.": "Bholi feri auchha.", "Shall I recommend another menu?": "Arko menu sifaris garu?", "Not spicy?": "Piro nabanaune?", "Let me confirm.": "Confirm garchu.", "Please wait.": "Parkhanus.", "Your food is here.": "Tapai ko khana ayo.", "Enjoy your meal!": "Mitho garera khanuhos!", "Enjoy!": "Mitho garera khanuhos!", "Enjoy your meal.": "Mitho garera khanuhos.", "It is hot, be careful.": "Tato cha, hos garnus.", "I will put it here.": "Ma yaha rakhidinchu.", "Is the food okay?": "Khana thik cha?", "How is the taste?": "Swad kasto cha?", "Is anything uncomfortable?": "Kei asajilo cha?", "More water?": "Thap pani?", "Please call me if you need anything.": "Chahiyo bhane bolaunus.", "Call me if needed.": "Chahiyo bhane bolaunus.", "One more spoon and chopsticks, please.": "Arko euta chamcha-chopstick dinus.", "Please give me tissues.": "Tissue dinus.", "Shall I bring an apron?": "Apron lyaidiu?", "Please pack it to go.": "Pack garidinus.", "I will bring it right away.": "Turuntai lyaidinchu.", "The order is in.": "Order gayo.", "How many minutes will it take?": "Kati minute lagchha?", "Please make this not spicy.": "Yo piro nabanaidinus.", "Is the food ready?": "Khana tayar bhayo?", "This is table 3's food.": "Yo table 3 ko khana ho.", "Yes, right away!": "Hajur, turuntai!", "One moment!": "Ekchin!", "Coming now!": "Ahile auchhu!", "Confirmed!": "Confirm bhayo!", "Please wait a little!": "Ali parkhanus!", "Shall I clean the table?": "Table safa garu?", "Shall I help with dishes?": "Bhada majhna sahayog garu?", "We prepare to close.": "Banda garne tayari garchau.", "Shall I throw the trash?": "Fohor falu?", "Sorry. I will check.": "Mafi garnus. Ma check garchu.", "Sorry, I will check.": "Mafi garnus, ma check garchu.", "The order came out wrong.": "Order galat ayo.", "I will change it right away.": "Turuntai badlidinchu.", "I will change it now.": "Ahile badlidinchu.", "I am really sorry.": "Sanchchai mafi garnus.", "Sorry, it is a little delayed.": "Mafi garnus, ali dhilo bhayo.", "Please wait 5 more minutes.": "Thap 5 minute parkhanus.", "It is being made now.": "Ahile banaudai cha.", "I will check with the kitchen.": "Kitchen ma check garchu.", "Thank you for waiting.": "Parkhanu bhayeko ma dhanyabad.", "Sorry. How was the taste?": "Mafi garnus. Swad kasto thiyo?", "It is too salty.": "Dherai nunilo cha.", "Shall I remake it?": "Feri banaidiu?", "I will tell the boss.": "Ma boss lai bhanchu.", "Sorry for the inconvenience.": "Asajilo bhayeko ma mafi garnus.", "Are you okay? Are you hurt?": "Thik hunuhuncha? Chot lagyo?", "I will clean it up.": "Ma safa garidinchu.", "Please be careful.": "Hos garnus.", "I will bring a new one.": "Naya lyaidinchu.", "Sorry. I will solve it right away.": "Mafi garnus. Turuntai milauchhu.", "I will call the boss.": "Ma boss lai bolaidinchu.", "Thank you for understanding.": "Bujhidinu bhayeko ma dhanyabad.", "Sorry once again.": "Feri mafi garnus.", "I will ask the boss. (do not promise refund/discount yourself)": "Ma boss lai sodhchu (refund/discount afai bacha nagarne).", "I will check the bill again.": "Hisab feri check garchu.", "Shall I cancel the card payment?": "Card payment cancel garu?", "Do you have the receipt?": "Receipt cha?", "Card or cash?": "Card ki cash?", "Total is 15,000 won.": "Jamma 15,000 won ho.", "Do you want the receipt?": "Receipt chahinchha?", "Thank you. Come again!": "Dhanyabad. Feri aunu hola!", "Thank you, come again!": "Dhanyabad, feri aunu hola!", "Will you pay separately?": "Chhuttai tirnu huncha?", "Here is your change.": "Firta paisa yaha cha.", "Shall I split into two cards?": "Dui card ma badidiu?", "Do you need a cash receipt?": "Cash receipt chahinchha?", "Please check.": "Check garnus.", "Hello, this is the restaurant.": "Namaste, restaurant bata ho.", "Hello, restaurant.": "Namaste, restaurant ho.", "How can I help you?": "Ke sahayog garu?", "Please say it again.": "Feri ekchoti bhannus.", "Please speak slowly.": "Bistari bolnus.", "Would you like a reservation?": "Reservation garnu huncha?", "What time will you come?": "Kati baje aunu huncha?", "Could you tell me your name and contact number?": "Naam ra samparka number bhannu huncha?", "Your reservation is complete.": "Reservation bhayo.", "Is it to go?": "Pack garne ho?", "It takes about 10 minutes. Is that okay?": "Karib 10 minute lagchha. Thik cha?", "Eat here or takeout?": "Yaha khane ki pack garne?", "Your takeout is ready.": "Pack tayar bhayo.", "A delivery order came in.": "Delivery order ayo.", "Please check the address.": "Thegana check garnus.", "The rider is here.": "Rider aunu bhayo.", "Please check the order number.": "Order number check garnus.", "Packing is done.": "Packing sakiyo.", "How many people, what time?": "Kati jana, kati baje ko reservation?", "I will do it right now.": "Ahile nai garchu.", "I finished it.": "Sakye.", "Where do I put this?": "Yo kaha rakhne?", "Please tell me this week's schedule.": "Yo hapta ko schedule bhannus.", "I can work on Saturday.": "Ma Shanibar kaam garna sakchhu.", "I want to rest because of exams.": "Exam le garda bida chahiyo.", "When could I receive my pay? (polite)": "Talab kahile pauna sakchhu?", "Can I change my time?": "Samaya badalna milchha?", "Boss, I want to learn serving too.": "Boss, ma serving pani sikna chahanchhu.", "Boss, I want to learn serving.": "Boss, ma serving sikna chahanchhu.", "I am studying Korean hard.": "Ma mehenat garera Korean padhdai chhu.", "Can I help with serving little by little?": "Ali ali serving ma sahayog garna milchha?", "I want to practice serving customers.": "Grahak sewa ko abhyas garna chahanchhu.", "I would be grateful for a chance.": "Mauka dinu bhayo bhane aabhari hunechhu.", "I didn't hear well.": "Ramrari sunina.", "I don't understand.": "Maile bujhina.", "One moment, I will check.": "Ekchin, ma check garchu.", "I study at Gachon University.": "Ma Gachon University ma padhchhu.", "My major is computer engineering.": "Mero major computer engineering ho.", "Classes are interesting.": "Class ramailo cha.", "I am busy during exams.": "Exam ko bela byasta hunchhu.", "I like life in Korea.": "Malai Korea ko jivan man parchha.", "I want to do serving work next year.": "Arko barsa serving kaam garna chahanchhu.", "I want to speak Korean well.": "Ma ramrari Korean bolna chahanchhu.", "I think practice is important.": "Mero bichar ma abhyas mahatwapurna cha.", "I meet friends on weekends.": "Weekend ma sathi haru bhetchhu.", "I miss Nepali food.": "Malai Nepali khana ko samjhana auchha.", "Welcome! How many?": "Swagat cha! Kati jana?", "Sit this way.": "Yeta basnus.", "Anything else?": "Arko kei?", "Hello, I am Suman Sapkota.": "Namaste, ma Suman Sapkota hu.", "I came from Nepal.": "Ma Nepal bata aayeko hu.", "I am a Gachon University student.": "Ma Gachon University ko bidyarthi hu.", "I work in a restaurant kitchen now.": "Ahile ma restaurant ko kitchen ma kaam garchu.", "I want to do serving work.": "Ma serving kaam garna chahanchhu.", "I can work weekends.": "Weekend ma kaam garna sakchhu.", "Afternoon time is okay.": "Diuso ko samaya thik cha.", "I am studying Korean.": "Ma Korean padhdai chhu.", "I will work hard.": "Ma mehenat garchu.", "From when can I work?": "Kahile dekhi kaam garna sakchhu?", "I can do serving.": "Ma serving garna sakchhu.", "I can serve customers in Korean.": "Ma Korean ma grahak sewa garna sakchhu.", "I studied hard.": "Maile mehenat garera padhe.", "I will check.": "Ma check garchu.", "Until what time should I work? (polite to boss)": "Kati baje samma kaam garne ho?"};
function nepaliFor(en){return NEPALI_EN[en]||''}
function dayScore(n){try{let pr=JSON.parse(localStorage.getItem('sumanProgress')||'{}');for(let k in pr){if(k.endsWith('Day '+n))return parseInt(pr[k].score)||0}return -1}catch(e){return -1}}
function lockCheck(){let p=location.pathname;let m=p.match(/lessons\/day-(\d+)\.html/);let t=p.match(/tests\/week-(\d+)\.html/);
 let need=0,label='',href='';
 if(m&&+m[1]>1){need=+m[1]-1;label='Day '+need;href='day-'+need+'.html'}
 if(t){need=+t[1]*7;label='Day '+need;href='../lessons/day-'+need+'.html'}
 if(need&&dayScore(need)<80){document.body.innerHTML='<main><section class="card"><h1>🔒 Locked</h1><p>First finish <b>'+label+'</b> with <b>80% or more</b>, then this opens.</p><p>Your '+label+' score: <b>'+(dayScore(need)<0?'not done yet':dayScore(need)+'%')+'</b></p><p><a href="'+href+'"><button>▶ Go to '+label+'</button></a> <a href="../index.html"><button>Hub</button></a></p></section></main>';return}
 // Hub: lock day/test cards beyond unlocked
 document.querySelectorAll('a.day,a.test').forEach(a=>{let h=a.getAttribute('href')||'';let dm=h.match(/day-(\d+)/),tm=h.match(/week-(\d+)/);let req=dm?+dm[1]-1:(tm?+tm[1]*7:0);
  if(req>0&&dayScore(req)<80){a.style.opacity=.45;a.innerHTML='🔒 '+a.innerHTML+'<br><small>Finish Day '+req+' with 80%+ first</small>';a.addEventListener('click',e=>{e.preventDefault();alert('🔒 Locked. First finish Day '+req+' with 80% or more.')})}})}
document.addEventListener('DOMContentLoaded',lockCheck);
function hideAnswerSetup(){document.querySelectorAll('.sent').forEach(function(card){let inp=card.querySelector('input.write');if(!inp||card.querySelector('.hideBtn'))return;
 let btn=document.createElement('button');btn.className='ghost hideBtn';btn.textContent='👁 Show Korean + roman';card.classList.add('answerHidden');card.querySelectorAll('.kr,.rom').forEach(e=>e.style.display='none');card.querySelectorAll('.small').forEach(e=>{if(e.textContent.includes('Word by word'))e.style.display='none'});inp.placeholder='Memory bata lekha… meaning herera Korean lekha / notebook scan gara';
 btn.onclick=function(){let hid=card.classList.toggle('answerHidden');card.querySelectorAll('.kr,.rom').forEach(e=>e.style.display=hid?'none':'');
  card.querySelectorAll('.small').forEach(e=>{if(e.textContent.includes('Word by word'))e.style.display=hid?'none':''});
  btn.textContent=hid?'👁 Show Korean + roman':'🙈 Hide Korean + roman';
  if(hid)inp.placeholder='Memory bata lekha… English/Nepali meaning herera Korean lekha'};
 let chk=card.querySelector('button[onclick^="checkWrite"]');if(chk)chk.addEventListener('click',function(){card.classList.remove('answerHidden');card.querySelectorAll('.kr,.rom').forEach(e=>e.style.display='');card.querySelectorAll('.small').forEach(e=>{if(e.textContent.includes('Word by word'))e.style.display=''});btn.textContent='🙈 Hide Korean + roman'});inp.parentNode.insertBefore(btn,inp);inp.parentNode.insertBefore(document.createElement('br'),inp)})}
document.addEventListener('DOMContentLoaded',function(){setTimeout(hideAnswerSetup,300)});
setTimeout(hideAnswerSetup,100);setTimeout(hideAnswerSetup,800);setTimeout(hideAnswerSetup,2000);
// Duolingo-style: XP, hearts, matching, tap-word builder, speaking gate
function xpAdd(n){try{let x=+localStorage.getItem('sumanXP')||0;x+=n;localStorage.setItem('sumanXP',x);let e=document.getElementById('xpBox');if(e)e.textContent='⭐ XP: '+x+'  ❤️❤️❤️❤️❤️'}catch(e){}}
function duoSetup(){if(typeof day==='undefined'||!day.sents)return;let host=document.getElementById('sents');if(!host||document.getElementById('duoBox'))return;
 let box=document.createElement('section');box.className='card';box.id='duoBox';
 let pairs=day.sents.slice(0,5);let rights=pairs.map((s,i)=>[s[1],i]).sort(()=>Math.random()-.5);
 box.innerHTML='<h3>🎮 Duolingo-style practice</h3><p id="xpBox">⭐ XP: '+(localStorage.getItem('sumanXP')||0)+'  ❤️❤️❤️❤️❤️</p>'+
 '<h4>1) Jodi milaune — Korean tap, ani meaning tap</h4><div id="matchL">'+pairs.map((s,i)=>'<button class="ghost matchK" data-i="'+i+'">'+esc(s[0])+'</button>').join(' ')+'</div><div id="matchR">'+rights.map(r=>'<button class="ghost matchE" data-i="'+r[1]+'">'+esc(r[0])+'</button>').join(' ')+'</div><p id="matchFb"></p>'+
 '<h4>2) Shabda tap garera sentence banaune</h4><p class="small">Meaning: '+esc(pairs[0][1])+'</p><div id="tapOut" style="min-height:28px;border:1px dashed #888;padding:6px"></div><div id="tapWords">'+pairs[0][0].split(/\s+/).sort(()=>Math.random()-.5).map(w=>'<button class="ghost tapW">'+esc(w)+'</button>').join(' ')+'</div><button class="ghost" id="tapCheck">✅ Check sentence</button> <button class="ghost" id="tapClear">Clear</button><p id="tapFb"></p>';
 host.parentNode.insertBefore(box,host.nextSibling);
 let sel=null;box.querySelectorAll('.matchK').forEach(b=>b.onclick=()=>{sel=b;box.querySelectorAll('.matchK').forEach(x=>x.style.outline='');b.style.outline='3px solid green'});
 box.querySelectorAll('.matchE').forEach(b=>b.onclick=()=>{let fb=document.getElementById('matchFb');if(!sel){fb.textContent='Pahila Korean tap gara.';return}
  if(sel.dataset.i===b.dataset.i){fb.textContent='✅ Correct jodi! +10 XP';xpAdd(10);sel.disabled=b.disabled=true;sel=null}else{fb.textContent='❌ Milena, feri try gara.'}});
 let out=[];box.querySelectorAll('.tapW').forEach(b=>b.onclick=()=>{out.push(b.textContent);b.disabled=true;document.getElementById('tapOut').textContent=out.join(' ')});
 document.getElementById('tapClear').onclick=()=>{out=[];document.getElementById('tapOut').textContent='';box.querySelectorAll('.tapW').forEach(b=>b.disabled=false)};
 document.getElementById('tapCheck').onclick=()=>{let ok=out.join(' ')===pairs[0][0];document.getElementById('tapFb').textContent=ok?'✅ Sentence milyo! +10 XP':'❌ Milena. Sahi: '+pairs[0][0];if(ok)xpAdd(10)};
 let sub=document.getElementById('submit');if(sub)sub.addEventListener('click',function(e){let sp=document.getElementById('speak');if(sp&&!sp.value.trim()){e.stopImmediatePropagation();e.preventDefault();alert('🎙️ Speaking empty chha. Pahila record gara / boleko lekha, ani matra submit huncha. Day pass garna speaking chahinchha.')}},true);}
document.addEventListener('DOMContentLoaded',function(){setTimeout(duoSetup,500)});
function extraHide(){let box=document.getElementById('extraBox');if(!box||box.dataset.fixed)return;box.dataset.fixed=1;
 box.querySelectorAll('.sent').forEach(function(card,i){let label=i<3?'🗣️ Customer says — bujhne':'🌍 Outside life';
  card.childNodes[0].textContent=label+' ';
  card.querySelectorAll('.kr,.rom').forEach(e=>e.style.display='none');
  let btn=document.createElement('button');btn.className='ghost';btn.textContent='👁 Show Korean + roman';
  btn.onclick=function(){let hid=card.querySelector('.kr').style.display==='none';card.querySelectorAll('.kr,.rom').forEach(e=>e.style.display=hid?'':'none');btn.textContent=hid?'🙈 Hide Korean + roman':'👁 Show Korean + roman'};
  card.appendChild(btn)})}
document.addEventListener('DOMContentLoaded',function(){setTimeout(extraHide,600);setTimeout(extraHide,1500)});
