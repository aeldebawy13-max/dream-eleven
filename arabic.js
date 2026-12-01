/* Arabic names: Wikidata Arabic label when known, otherwise an approximate transliteration. */
(function(){
var DI=[['sch','ش'],['tch','تش'],['sh','ش'],['kh','خ'],['th','ث'],['ch','تش'],['ph','ف'],['gh','غ'],['ck','ك'],['qu','كو'],['ee','ي'],['ie','ي'],['oo','و'],['ou','و'],['ei','ي'],['ai','اي'],['au','او'],['ey','ي'],['ay','اي'],['ll','ل'],['ss','س'],['tt','ت'],['nn','ن'],['mm','م'],['rr','ر'],['dd','د'],['ff','ف'],['pp','ب'],['bb','ب'],['gg','غ'],['zz','تس'],['cc','ك']];
var CO={b:'ب',c:'ك',d:'د',f:'ف',g:'غ',h:'ه',j:'ج',k:'ك',l:'ل',m:'م',n:'ن',p:'ب',q:'ق',r:'ر',s:'س',t:'ت',v:'ف',w:'و',x:'كس',z:'ز'};
var VO={a:'ا',e:'ي',i:'ي',o:'و',u:'و',y:'ي'};
var FIX={'é':'e','è':'e','ê':'e','ë':'e','á':'a','à':'a','â':'a','ä':'a','ã':'a','å':'a','í':'i','ì':'i','î':'i','ï':'i','ó':'o','ò':'o','ô':'o','ö':'o','õ':'o','ø':'o','ú':'u','ù':'u','û':'u','ü':'u','ç':'s','ñ':'n','ß':'ss','ł':'l','ć':'ch','č':'ch','š':'sh','ž':'j','đ':'d','ı':'i','ğ':'gh','ş':'sh','ń':'n','ś':'s','ź':'z','ż':'z','ý':'i','æ':'a','œ':'e'};
function word(w){
  w=w.toLowerCase().replace(/./g,function(c){return FIX[c]||c});
  var o='',i=0;
  while(i<w.length){
    var hit=false;
    for(var k=0;k<DI.length;k++){var d=DI[k][0];if(w.substr(i,d.length)===d){o+=DI[k][1];i+=d.length;hit=true;break}}
    if(hit)continue;
    var c=w[i];
    if(VO[c]){
      if(i===0)o+=(c==='a'?'أ':c==='o'||c==='u'?'أ':'إ');
      else if(c==='e'&&i<w.length-1&&!VO[w[i+1]]&&i!==w.length-1&&o.length&&/[^ايو]$/.test(o)&&w[i+1]!=='r'){/* short e is dropped */}
      else if(c==='a'&&i>0&&i<w.length-1&&!VO[w[i+1]]){o+='ا'}
      else o+=VO[c];
    }else if(CO[c])o+=CO[c];
    else if(/[a-z]/.test(c)){}else o+=c;
    i++;
  }
  return o.replace(/(.)\1\1+/g,'$1$1').replace(/ا{2,}/g,'ا');
}
var WD={mohamed:'محمد',mohammed:'محمد',muhammad:'محمد',mohamad:'محمد',mohammad:'محمد',ahmed:'أحمد',ahmad:'أحمد',ali:'علي',hassan:'حسن',hassen:'حسن',hussein:'حسين',omar:'عمر',mahmoud:'محمود',youssef:'يوسف',yousef:'يوسف',ibrahim:'إبراهيم',mostafa:'مصطفى',mustafa:'مصطفى',abdel:'عبد',abdul:'عبد',abdullah:'عبدالله',el:'ال',al:'ال',khaled:'خالد',karim:'كريم',salah:'صلاح',tarek:'طارق',amr:'عمرو',walid:'وليد',hamza:'حمزة',saad:'سعد',said:'سعيد',sayed:'السيد',samir:'سمير',sherif:'شريف',hossam:'حسام',islam:'إسلام',kamal:'كمال',nabil:'نبيل'};
function tr(name){
  if(!name)return '';
  if(/[\u0600-\u06FF]/.test(name))return name;
  return name.split(/(\s+|-)/).map(function(p){return /^[\s-]+$/.test(p)?p:(WD[p.toLowerCase()]||word(p))}).join('');
}
var AR={names:{},clubs:{}};
window.AR=AR;
AR.tr=tr;
AR.player=function(p){return p.name_ar||(p.wikidata_qid&&AR.names[p.wikidata_qid])||tr(p.name)};
AR.club=function(c){return c.name_ar||AR.clubs[c.id]||tr(c.short_name||c.name)};
AR.load=function(){
  return Promise.all([fetch('data/ar-names.json').then(function(r){return r.json()}).catch(function(){return {}}),fetch('data/clubs-ar.json').then(function(r){return r.json()}).catch(function(){return {}})]).then(function(a){AR.names=a[0];AR.clubs=a[1]});
};
var GA={A:'أ',B:'ب',C:'ج',D:'د',E:'هـ',F:'و'},GC={Luxor:'الأقصر',Sohag:'سوهاج',Asyut:'أسيوط',Fayoum:'الفيوم',Giza:'الجيزة',Cairo:'القاهرة',Said:'بورسعيد','Port Said':'بورسعيد',Sharqia:'الشرقية',Dakahlia:'الدقهلية',Gharbia:'الغربية',Alexandria:'الإسكندرية',Matrouh:'مطروح','North Sinai':'شمال سيناء'};
AR.group=function(g){
  if(!g)return '';
  var m=/^Group (\w+)(?: \(([^)]+)\))?$/.exec(g);if(!m)return g;
  var n=/^\d+$/.test(m[1])?m[1]:(GA[m[1]]||m[1]);
  return 'المجموعة '+n+(m[2]?' ('+(GC[m[2]]||tr(m[2]))+')':'');
};
})();
