/* مدخل بصيرة خارج Claude.
   هذا المستودع عام، فلا توضع فيه أي بيانات. الصفحة وبياناتها تُقرأ من Drive صاحب الحساب بعد دخوله،
   والاتصال مباشر بين المتصفح وGoogle دون خادم وسيط. */
(function(){
'use strict';
var CLIENT_ID='269785427820-j3qme3vt83orqsl9713djustimu4d5um.apps.googleusercontent.com'; /* معرّف OAuth من نوع Web application. ليس سرًا. */
var PRE='basira13-';
var SCOPE='https://www.googleapis.com/auth/drive https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/gmail.send';
var DRV='https://www.googleapis.com/drive/v3/files',UPL='https://www.googleapis.com/upload/drive/v3/files',SHT='https://sheets.googleapis.com/v4/spreadsheets/',CAL='https://www.googleapis.com/calendar/v3/calendars/',GML='https://gmail.googleapis.com/gmail/v1/users/me/messages/send';
var F=window.fetch.bind(window),here=location.origin+location.pathname,tok=null,app='';
var ss={get:function(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},set:function(k,v){try{sessionStorage.setItem(k,v);}catch(e){}},del:function(k){try{sessionStorage.removeItem(k);}catch(e){}}};

/* الحساب الذي نجح دخوله يُحفظ في هذا الجهاز فقط، فلا يُسأل عنه كل مرة. قبل ذلك تظهر قائمة الحسابات */
function acct(v){try{if(v)localStorage.setItem('b_ac',v);return localStorage.getItem('b_ac')||'';}catch(e){return '';}}
function login(e){var other=e===true,h=other?'':acct();var a=new Uint8Array(16);crypto.getRandomValues(a);var st=Array.prototype.map.call(a,function(x){return ('0'+x.toString(16)).slice(-2);}).join('');ss.set('b_st',st);ss.set('b_app',app);
 location.assign('https://accounts.google.com/o/oauth2/v2/auth?'+new URLSearchParams({client_id:CLIENT_ID,redirect_uri:here,response_type:'token',scope:SCOPE,state:st,include_granted_scopes:'false',...(h?{login_hint:h}:{prompt:'select_account'})}));}
/* يقرأ رد Google من الرابط ثم يمسحه فورًا. يرجع نص خطأ أو فراغًا. */
function takeReply(){if(!/[#&](access_token|error)=/.test(location.hash))return '';
 var q=new URLSearchParams(location.hash.slice(1)),want=ss.get('b_st');app=ss.get('b_app')==='jadwa'?'jadwa':'';history.replaceState(null,'',here+(app?'?app='+app:''));ss.del('b_st');
 if(!want||q.get('state')!==want)return 'تعذّر التحقق من الدخول. حاول مرة أخرى.';
 if(q.get('error'))return 'لم يكتمل الدخول.';
 var got=(q.get('scope')||'').split(' ');if(SCOPE.split(' ').some(function(s){return got.indexOf(s)<0;}))return 'لم تُمنح كل الصلاحيات المطلوبة. ادخل مرة أخرى وحدّدها كلها.';
 ss.set('b_tk',JSON.stringify({t:q.get('access_token'),x:Date.now()+(+q.get('expires_in')-60)*1000}));return '';}
function readTok(){try{var o=JSON.parse(ss.get('b_tk'));return o&&o.x>Date.now()?o:null;}catch(e){return null;}}
function fail(code,msg){var e=new Error(msg||code);e.code=code;return e;}
function expired(){tok=null;ss.del('b_tk');if(document.getElementById('b_re')||!document.body)return;var b=document.createElement('button');b.id='b_re';b.textContent='انتهت الجلسة. اضغط لتجديد الدخول';b.style.cssText='position:fixed;inset-inline:12px;bottom:14px;z-index:99999;min-height:52px;border:0;border-radius:14px;background:#b8962e;color:#fff;font:700 17px/1.4 inherit';b.onclick=login;document.body.appendChild(b);}
function api(url,o){o=o||{};if(!tok||tok.x<=Date.now()){expired();return Promise.reject(fail('needs_reauth'));}
 o.headers=Object.assign({},o.headers,{Authorization:'Bearer '+tok.t});
 return F(url,o).then(function(r){if(r.ok)return r;if(r.status===401){expired();throw fail('needs_reauth');}
  if(r.status===429)throw fail('rate_limited');if(r.status>=500)throw fail('upstream_error');throw fail('tool_error','HTTP '+r.status);},function(){throw fail('server_unavailable');});}
function js(url,o){return api(url,o).then(function(r){return r.json();});}
function send(url,m,b){return js(url,{method:m,headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});}

/* الملفات الخاصة: الأحدث بالاسم المطلوب، ومملوكة لصاحب الحساب فقط */
function driveFile(name){return js(DRV+'?'+new URLSearchParams({q:"name = '"+name.replace(/['\\]/g,'\\$&')+"' and 'me' in owners and trashed = false",orderBy:'modifiedTime desc',pageSize:'1',fields:'files(id)'})).then(function(r){var f=r.files&&r.files[0];if(!f)throw fail('missing');return api(DRV+'/'+f.id+'?alt=media');});}

function b64(u8){var s='';for(var i=0;i<u8.length;i+=8192)s+=String.fromCharCode.apply(null,u8.subarray(i,i+8192));return btoa(s);}
function utf(s){return new TextEncoder().encode(String(s));}
function hdr(s){s=String(s).replace(/[\r\n]+/g,' ');return /^[\x20-\x7e]*$/.test(s)?s:'=?UTF-8?B?'+b64(utf(s))+'?=';}
function lines(s){return s.replace(/.{76}/g,'$&\r\n');}
function at(t){return {dateTime:/(Z|[+-]\d\d:\d\d)$/.test(t)?t:t+'+03:00',timeZone:'Asia/Riyadh'};}
function evBody(i){var b={};if(i.summary!=null)b.summary=i.summary;if(i.description!=null)b.description=i.description;if(i.startTime)b.start=at(i.startTime);if(i.endTime)b.end=at(i.endTime);if(i.attendees)b.attendees=i.attendees;return b;}
function su(i){return '?sendUpdates='+(i.notificationLevel==='NONE'?'none':'all');}
function cal(i){return CAL+encodeURIComponent(i.calendarId||'primary')+'/events';}
var T={
 'Google Sheets/get_values':function(i){return js(SHT+i.spreadsheetId+'/values/'+encodeURIComponent(i.range));},
 'Google Sheets/update_values':function(i){return send(SHT+i.spreadsheetId+'/values/'+encodeURIComponent(i.range)+'?valueInputOption=USER_ENTERED','PUT',{range:i.range,majorDimension:'ROWS',values:i.values});},
 'Google Calendar/list_events':function(i){var p={timeMin:at(i.startTime).dateTime,timeMax:at(i.endTime).dateTime,maxResults:String(i.pageSize||50),singleEvents:'true',orderBy:'startTime'};return js(cal(i)+'?'+new URLSearchParams(p)).then(function(r){return {events:r.items||[]};});},
 'Google Calendar/create_event':function(i){return send(cal(i)+su(i),'POST',evBody(i));},
 'Google Calendar/update_event':function(i){return send(cal(i)+'/'+encodeURIComponent(i.eventId)+su(i),'PATCH',evBody(i));},
 'Google Drive/search_files':function(i){var q=String(i.query).replace(/\btitle (contains|=)/g,'name $1').replace(/\bparentId = ('[^']*')/g,'$1 in parents');if(!/\btrashed\b/.test(q))q='('+q+') and trashed = false';
  return js(DRV+'?'+new URLSearchParams({q:q,pageSize:String(i.pageSize||20),fields:'files(id,name,webViewLink,modifiedTime,mimeType)'})).then(function(r){return {files:(r.files||[]).map(function(f){return {id:f.id,title:f.name,viewUrl:f.webViewLink,modifiedTime:f.modifiedTime,mimeType:f.mimeType};})};});},
 'Google Drive/create_file':function(i){var b='b'+Date.now()+Math.random().toString(36).slice(2),m={name:i.title};if(i.parentId)m.parents=[i.parentId];
  return js(UPL+'?uploadType=multipart&fields=id,name,webViewLink',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+b},body:'--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(m)+'\r\n--'+b+'\r\nContent-Type: '+(i.contentMimeType||'application/octet-stream')+'\r\nContent-Transfer-Encoding: base64\r\n\r\n'+i.base64Content+'\r\n--'+b+'--'}).then(function(f){return {id:f.id,title:f.name,viewUrl:f.webViewLink};});},
 'Gmail/send_message':function(i){var b='m'+Date.now(),L=function(x){return [].concat(x||[]).filter(Boolean).join(', ').replace(/[\r\n]+/g,' ');};
  var part=function(t,c){return '--'+b+'\r\nContent-Type: '+t+'; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n'+lines(b64(utf(c)))+'\r\n';};
  var raw='To: '+L(i.to)+'\r\n'+(L(i.cc)?'Cc: '+L(i.cc)+'\r\n':'')+'Subject: '+hdr(i.subject||'')+'\r\nMIME-Version: 1.0\r\nContent-Type: multipart/alternative; boundary='+b+'\r\n\r\n'+part('text/plain',i.body||'')+(i.htmlBody?part('text/html',i.htmlBody):'')+'--'+b+'--';
  return send(GML,'POST',{raw:b64(utf(raw)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')});}
};
function call(s,t,i){var f=T[s+'/'+t];return f?f(i||{}):Promise.reject(fail('not_in_manifest'));}
var W=[];
var mcp={
 callTool:function(s,t,i){return call(s,t,i).then(function(p){return {payload:p};});},
 watchTool:function(s,t,i,cb,o){var w={s:s,t:t,on:1,run:function(){if(!w.on)return Promise.resolve();return call(s,t,i).then(function(p){if(w.on)cb({type:'data',result:{payload:p,cache:{storedAt:Date.now()}}});},function(e){if(w.on)cb({type:'error',error:{code:e.code||'upstream_error'}});});}};
  W.push(w);w.run();var ms=o&&o.refetchInterval;if(ms)w.h=setInterval(function(){if(!document.hidden&&tok)w.run();},ms);return function(){w.on=0;clearInterval(w.h);};},
 invalidate:function(s,t){return Promise.all(W.filter(function(w){return (!s||w.s===s)&&(!t||w.t===t);}).map(function(w){return w.run();}));}
};
var downloads={save:function(o){var b=o.data instanceof Blob?o.data:new Blob([o.data]),f;try{f=new File([b],o.filename,{type:b.type||'application/pdf'});}catch(e){}
 if(f&&navigator.standalone&&navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(function(e){throw fail(e&&e.name==='AbortError'?'declined':'upstream_error');});
 var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=o.filename;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},60000);return Promise.resolve();}};

/* القفل: رقم سري يختاره صاحب الحساب أول مرة. تُحفظ بصمته المملّحة في ملف خاص بـDrive، ولا يُحفظ الرقم نفسه ولا بصمته هنا. */
var PIN=PRE+'pin.json',pin=null,locked=false,away=0,IDLE=5*60000;
var ls={get:function(k){try{return +localStorage.getItem(k)||0;}catch(e){return 0;}},set:function(k,v){try{localStorage.setItem(k,v);}catch(e){}}};
function digits(v){return String(v).replace(/[٠-٩]/g,function(c){return c.charCodeAt(0)-1632;}).replace(/\D/g,'');}
function derive(p,salt,n){return crypto.subtle.importKey('raw',utf(p),'PBKDF2',false,['deriveBits']).then(function(k){return crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:Uint8Array.from(atob(salt),function(c){return c.charCodeAt(0);}),iterations:n},k,256);}).then(function(b){return b64(new Uint8Array(b));});}
function loadPin(){return driveFile(PIN).then(function(r){return r.json();}).then(function(o){if(!o||!o.salt||!o.hash||!(o.n>=1e5))throw fail('bad_pin');pin=o;},function(e){if(e.code==='missing')pin=null;else throw e;});}
function savePin(p){var a=new Uint8Array(16);crypto.getRandomValues(a);var o={salt:b64(a),n:310000};
 return derive(p,o.salt,o.n).then(function(h){o.hash=h;return T['Google Drive/create_file']({title:PIN,contentMimeType:'application/json',base64Content:b64(utf(JSON.stringify(o)))});}).then(function(){pin=o;});}
/* الجهاز الذي كُتب فيه الرقم صحيحًا يُحفظ، فلا يُسأل مرة أخرى. العلامة هي ملح الرقم الحالي وليست الرقم، فتغيير الرقم يلغي حفظ كل الأجهزة */
function known(){try{return !!pin&&localStorage.getItem('b_dev')===pin.salt;}catch(e){return false;}}
function remember(){try{localStorage.setItem('b_dev',pin.salt);}catch(e){}}
function lock(){if(locked)return Promise.resolve();if(known()){away=0;return Promise.resolve();}locked=true;
 return new Promise(function(done){
  var d=document.createElement('dialog'),setup=!pin,first='';d.id='b_lock';d.dir='rtl';
  d.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;margin:0;border:0;padding:24px;box-sizing:border-box;background:#0a2a1c;color:#e8d29b;font:18px/1.7 "Noto Naskh Arabic","Geeza Pro",Tahoma,serif;text-align:center';
  d.innerHTML='<form style="max-width:320px;margin:18vh auto 0"><h1 style="font-size:24px;margin:0 0 6px;color:inherit"></h1><label for="b_pin" style="display:block"></label><input id="b_pin" type="password" inputmode="numeric" autocomplete="off" maxlength="6" style="display:block;width:100%;box-sizing:border-box;min-height:54px;margin:12px 0;border:1px solid #e8d29b;border-radius:14px;background:#fff;color:#0a2a1c;font-size:26px;letter-spacing:.3em;text-align:center;direction:ltr"><button style="width:100%;min-height:50px;border:0;border-radius:14px;background:#e8d29b;color:#0a2a1c;font:inherit;font-weight:700"></button><p role="alert" style="min-height:1.7em;margin:12px 0"></p></form>';
  var f=d.querySelector('form'),h=d.querySelector('h1'),l=d.querySelector('label'),i=d.querySelector('input'),b=d.querySelector('button'),m=d.querySelector('p');
  function ui(){h.textContent=setup?(first?'أعد كتابة الرقم':'اختر رقمك السري'):'الرقم السري';l.textContent=setup?'ستة أرقام تكتبها مرة واحدة في كل جهاز':'اكتب ستة أرقام';b.textContent=setup?(first?'حفظ':'التالي'):'فتح';i.value='';try{i.focus();}catch(e){}}
  function wait(){var t=ls.get('b_until')-Date.now();return t>0?'محاولات كثيرة. انتظر '+Math.ceil(t/60000)+' د ثم حاول.':'';}
  function open(){remember();d.close();d.remove();locked=false;away=0;done();}
  d.addEventListener('cancel',function(e){e.preventDefault();});d.addEventListener('close',function(){if(locked&&d.isConnected)d.showModal();});
  f.onsubmit=function(e){e.preventDefault();if(b.disabled)return;var p=digits(i.value);m.textContent=wait();if(m.textContent)return;
   if(p.length!==6){m.textContent='الرقم ستة أرقام.';return;}
   if(setup){if(!first){if(/^(\d)\1+$/.test(p)||'0123456789'.indexOf(p)>=0||'9876543210'.indexOf(p)>=0){m.textContent='اختر رقمًا أصعب من هذا.';i.value='';return;}first=p;ui();return;}
    if(p!==first){first='';ui();m.textContent='الرقمان غير متطابقين. ابدأ من جديد.';return;}
    b.disabled=true;savePin(p).then(open,function(e){b.disabled=false;m.textContent=e.code==='needs_reauth'?'انتهت الجلسة. أغلق الصفحة وادخل من جديد.':'لم يُحفظ الرقم. حاول مرة أخرى.';});return;}
   b.disabled=true;derive(p,pin.salt,pin.n).then(function(x){b.disabled=false;
    if(x===pin.hash){ls.set('b_bad',0);open();return;}
    var n=ls.get('b_bad')+1;i.value='';if(n>=5){ls.set('b_bad',0);ls.set('b_until',Date.now()+IDLE);m.textContent=wait();}else{ls.set('b_bad',n);m.textContent='الرقم غير صحيح. بقي '+(5-n)+' من المحاولات.';}
   },function(){b.disabled=false;m.textContent='تعذّر التحقق. حاول مرة أخرى.';});};
  (document.body||document.documentElement).appendChild(d);d.showModal();ui();m.textContent=wait();
 });}
/* في جهاز غير محفوظ يُقفل من جديد إذا غاب التطبيق عن الشاشة خمس دقائق، دون إعادة تحميل حتى لا يضيع ما كُتب */
function guard(){document.addEventListener('visibilitychange',function(){if(document.hidden){if(!away)away=Date.now();}else{if(away&&Date.now()-away>=IDLE)lock();else away=0;}});}

function boot(){
 window.claude={use:function(k){return k==='mcp'?Promise.resolve(mcp):k==='downloads'?Promise.resolve(downloads):Promise.reject(fail('capability_disabled'));}};
 window.fetch=function(u,o){var m=typeof u==='string'&&u.match(/^(?:\.\/)?data\/([\w.\/-]+)$/);if(!m)return F(u,o);var g=m[1].match(/^id\/([\w-]{20,})$/);if(g)return api(DRV+'/'+g[1]+'?alt=media');return driveFile(PRE+m[1].split('/').pop()).catch(function(e){if(e.code==='missing')return new Response('',{status:404});throw e;});};
 return loadPin().then(lock).then(function(){return driveFile(PRE+(app||'index')+'.html');}).then(function(r){return r.text();}).then(function(h){return document.readyState==='complete'?h:new Promise(function(ok){addEventListener('load',function(){setTimeout(function(){ok(h);},0);});});}).then(function(h){document.open();document.write(h);document.close();guard();js('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)').then(function(o){acct(o.user&&o.user.emailAddress);}).catch(function(){});});}

var msg=document.getElementById('msg'),go=document.getElementById('go'),alt=document.createElement('button');alt.textContent='الدخول بحساب آخر';alt.hidden=true;alt.style.cssText='background:none;border:0;color:inherit;font:inherit;text-decoration:underline;min-height:44px';alt.onclick=function(){login(true);};go.insertAdjacentElement('afterend',alt);
function show(t,b){msg.textContent=t;go.hidden=!b;go.onclick=login;alt.hidden=!b||!acct();}
app=new URLSearchParams(location.search).get('app')==='jadwa'?'jadwa':'';if(app)document.querySelector('h1').textContent=document.title='جدوى أرض';
if(location.hash==='#week')ss.set('b_go','week'); /* رابط دائم للتقرير الأسبوعي */
var er=takeReply();
if(!CLIENT_ID){show('النقل قيد التجهيز. افتح بصيرة من مكانها الحالي.',false);return;}
if(er){show(er,true);return;}
tok=readTok();
if(!tok){show(acct()?'ادخل بحسابك لتُقرأ بياناتك من Drive مباشرة.':'اختر الحساب الذي أنشأت به بصيرة وفيه ملفاتها. أي حساب آخر سيرفضه Google.',true);return;}
boot().catch(function(e){show(e.code==='missing'?'لم أجد ملف التطبيق في Drive هذا الحساب.':e.code==='needs_reauth'?'انتهت الجلسة. ادخل مرة أخرى.':'تعذّر الاتصال بـGoogle. حاول بعد قليل.',true);});
})();
