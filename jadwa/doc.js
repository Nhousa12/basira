/* يبني المستند الموحد من بيانات منظمة. يعمل في المتصفح وفي Node بالملف نفسه. */
(function(root){
var SAR='M750,1119 C730,1163,716,1211,711,1262 C711,1262,1136,1172,1136,1172 C1156,1127,1169,1079,1174,1028 C1174,1028,750,1119,750,1119Z M1136,901 C1136,901,1136,901,1136,901 C1156,857,1169,809,1174,758 C1174,758,843,828,843,828 C843,828,843,693,843,693 C843,693,1136,631,1136,631 C1156,587,1169,538,1174,488 C1174,488,843,558,843,558 C843,558,843,72,843,72 C793,100,748,138,711,183 C711,183,711,586,711,586 C711,586,579,614,579,614 C579,614,579,6,579,6 C528,34,483,72,447,117 C447,117,447,642,447,642 C447,642,151,705,151,705 C131,750,117,798,112,849 C112,849,447,777,447,777 C447,777,447,948,447,948 C447,948,88,1024,88,1024 C68,1068,55,1117,50,1167 C50,1167,425,1088,425,1088 C456,1081,482,1063,499,1038 C499,1038,568,936,568,936 C568,936,568,936,568,936 C575,926,579,913,579,899 C579,899,579,749,579,749 C579,749,711,721,711,721 C711,721,711,992,711,992 C711,992,1136,901,1136,901Z';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
/* المبلغ: الرمز يسار الرقم دائمًا، وخانتان عشريتان. القيمة غير الرقمية توقف الإصدار بدل أن تُطبع خطأ. */
function money(n){if(typeof n!=='number'||!isFinite(n))throw new Error('مبلغ غير صالح: '+n);
 return '<span class="m'+(n<0?' neg':'')+'"><svg viewBox="50 6 1124 1256" role="img" aria-label="ريال"><path fill="currentColor" d="'+SAR+'"/></svg>'+(n<0?'\u2212':'')+Math.abs(n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})+'</span>';}
/* خلية: نص، أو {m: مبلغ}، أو {n: نص في الوسط} */
function cell(c){if(c&&typeof c==='object'){if('m' in c)return [money(c.m),1];if('n' in c)return [esc(c.n),1];throw new Error('خلية غير معروفة');}return [esc(c),0];}
function table(t){
 if(t.sum!=null){ /* تحقق: مجموع عمود المبالغ = الإجمالي المكتوب */
  var s=0;t.rows.forEach(function(r){var c=r[t.sum];if(!c||!('m' in c))throw new Error('خلية المجموع ليست مبلغًا');s+=Math.round(c.m*100);});
  var last=t.total&&t.total[t.total.length-1];if(!last||Math.round(last.m*100)!==s)throw new Error('الإجمالي لا يساوي مجموع البنود: '+(s/100));}
 var n=t.head.length,tr=function(r,k){var span=n-r.length+1;if(span<1||(span>1&&k!=='t'))throw new Error('عدد الخلايا لا يطابق الأعمدة');
  return '<tr'+(k?' class="'+k+'"':'')+'>'+r.map(function(c,i){var x=cell(c);return '<td'+(x[1]?' class="n"':'')+(i===0&&span>1?' colspan="'+span+'"':'')+'>'+x[0]+'</td>';}).join('')+'</tr>';};
 return '<table><thead><tr>'+t.head.map(function(h){return '<th>'+esc(h)+'</th>';}).join('')+'</tr></thead><tbody>'+t.rows.map(function(r){return r.t?tr(r.t,'t'):tr(r);}).join('')+(t.total?tr(t.total,'t'):'')+'</tbody></table>';}
/* المستند: {title, sub, brand, slogan, logo, to, intro, kpis, sections, box, ack, signer, date, letter} */
function render(d){
 ['title','date','signer'].forEach(function(k){if(!d[k])throw new Error('حقل ناقص: '+k);});
 if(!/^\d{2}\/\d{2}\/\d{4}$/.test(d.date))throw new Error('التاريخ بصيغة DD/MM/YYYY');
 var k=0,h='<article class="doc"><header><div><h1>'+esc(d.title)+'</h1>'+(d.sub?'<div class="sub">'+esc(d.sub)+'</div>':'')+'</div><div class="brand"><div><b>'+esc(d.brand||'بصيرة')+'</b><span>'+esc(d.slogan||'')+'</span></div>'+(d.logo?'<img alt="" src="'+esc(d.logo)+'">':'')+'</div></header>';
 if(d.to)h+='<p><b>'+esc(d.to)+'</b></p>';
 if(d.intro)h+='<p>'+esc(d.intro)+'</p>';
 if(d.kpis)h+='<div class="kp">'+d.kpis.map(function(x){return '<div'+(x.hl?' class="hl"':'')+'><span>'+esc(x.label)+'</span><b>'+cell(x.value)[0]+'</b></div>';}).join('')+'</div>';
 (d.sections||[]).forEach(function(s){if(s.title)h+='<h2><i>'+(++k)+'</i>'+esc(s.title)+'</h2>';
  (s.text||[]).forEach(function(p){h+='<p'+(d.letter?' class="ltr"':'')+'>'+esc(p)+'</p>';});if(s.table)h+=table(s.table);});
 if(d.box)h+='<div class="box"><b>'+esc(d.box.label)+':</b> '+esc(d.box.text)+'</div>';
 if(d.ack)h+='<div class="ack"><b>'+esc(d.ack)+'</b> &nbsp; الاسم: ........................ &nbsp; التوقيع: ........................ &nbsp; التاريخ: ................</div>';
 return h+'<footer>'+(d.close?esc(d.close)+' · ':'')+'<b>'+esc(d.signer)+'</b> · '+esc(d.date)+'</footer></article>';}
var api={render:render,money:money,esc:esc};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.NHDoc=api;
})(this);
