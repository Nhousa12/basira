/* محرك حساب جدوى الأرض. كل ناتج معادلة، ولا رقم مثبت خارج القيم الافتراضية القابلة للتعديل. */
(function(root){
var DEF={kind:0,la:0,lp:0,ba:0,br:60,fl:3,gs:10,an:0,rs:15,ua:145,bc:1500,ds:15000,ins:1.5,exd:1.5,exr:20,ut:5000,ct:3,sc:2.5,vat:15,tx:5,sp:4000,sl:2.5,tg:25};
var FIELDS=[
['الأرض',[['la','مساحة الأرض (م²)'],['lp','سعر الأرض الإجمالي (ريال)'],['ba','مسطح البناء القائم (م²) – للعظم']]],
['البيع والهدف',[['sp','سعر بيع المتر (ريال)'],['sl','سعي البيع %'],['tg','العائد المستهدف على التكلفة %']]],
['نظام البناء (من رخصة القطعة)',[['br','نسبة البناء %'],['fl','عدد الأدوار المتكررة'],['an','الملحق العلوي % من الدور']]],
['التصميم',[['gs','الأرضي المبني % من الأرض'],['rs','خدمات الدور المتكرر %'],['ua','مساحة الشقة (م²)']]],
['التكاليف',[['bc','تكلفة البناء للمتر (ريال)'],['ds','التصميم والإشراف (ريال)'],['ins','تأمين العيوب الخفية %'],['exd','عمق الحفر (م)'],['exr','الحفر والردم للمتر المكعب'],['ut','الرخصة والعدادات لكل شقة'],['ct','الاحتياطي % من البناء'],['sc','سعي شراء الأرض %'],['vat','ضريبة القيمة المضافة على السعي %'],['tx','ضريبة التصرفات العقارية %']]]];
function calc(inp){
 var g=function(k){var v=inp[k];v=(v===''||v==null)?DEF[k]:+v;return isFinite(v)?v:0;};
 var shell=!!g('kind'),la=g('la'),lp=g('lp'),fl=g('fl');
 var rep=la*g('br')/100,gf=la*g('gs')/100,an=rep*g('an')/100;
 var tba=shell&&g('ba')?g('ba'):gf+rep*fl+an;
 var net=rep*(1-g('rs')/100),per=g('ua')>0?Math.max(0,Math.round(net/g('ua'))):0,units=per*fl,sell=net*fl;
 var com=lp*g('sc')/100,comV=com*g('vat')/100,tax=lp*g('tx')/100;
 var bld=tba*g('bc'),ins=shell?0:bld*g('ins')/100,exc=shell?0:rep*g('exd')*g('exr'),ut=units*g('ut'),ds=g('ds'),ct=bld*g('ct')/100;
 var land=lp+com+comV+tax,other=bld+ins+exc+ut+ds+ct,cost=land+other;
 var rev=sell*g('sp'),sal=rev*g('sl')/100,profit=rev-sal-cost,ret=cost?profit/cost*100:0;
 var k=1+g('sc')/100*(1+g('vat')/100)+g('tx')/100,maxLp=(((rev-sal)/(1+g('tg')/100))-other)/k;
 var be=sell&&g('sl')<100?cost/(1-g('sl')/100)/sell:0;
 return {ok:la>0&&lp>0&&sell>0&&cost>0,shell:shell,la:la,rep:rep,gf:gf,an:an,tba:tba,net:net,per:per,units:units,sell:sell,lp:lp,com:com,comV:comV,tax:tax,land:land,bld:bld,ins:ins,exc:exc,ut:ut,ds:ds,ct:ct,cost:cost,rev:rev,sal:sal,profit:profit,ret:ret,tg:g('tg'),maxLp:maxLp,maxPpm:la?maxLp/la:0,ppm:la?lp/la:0,be:be};}
var api={DEF:DEF,FIELDS:FIELDS,calc:calc};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Jadwa=api;
})(this);
