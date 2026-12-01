/* Medan Ahlam - Coach mode. Egyptian pyramid (4 tiers), seasons, job offers, gift codes. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var KEY='de-coach',CODES='de-codes';
var DATA={clubs:[],real:[]},C=null,tab='home',byId={},realBy={};
var NAT={EGY:'مصر',MAR:'المغرب',ALG:'الجزائر',TUN:'تونس',NGA:'نيجيريا',GHA:'غانا',SEN:'السنغال',CIV:'كوت ديفوار',CMR:'الكاميرون',SDN:'السودان',LBY:'ليبيا'};
var TIERN=['','الدوري الممتاز','الدرجة الثانية أ','الدرجة الثانية ب','الدرجة الثالثة'];
var TMEAN=[0,66,58,52,46];
var PLAN=['GK','GK','GK','LB','LB','RB','RB','CB','CB','CB','CB','CDM','CDM','CM','CM','CM','CM','LW','LW','RW','RW','ST','ST','ST'];
var SLOT=['GK','LB','CB','CB','RB','CDM','CM','CM','LW','ST','RW'];
var FIRST=['أحمد','محمد','محمود','مصطفى','عمر','يوسف','كريم','طارق','سامح','هشام','وليد','إسلام','حسام','ياسر','عادل','رامي','شريف','خالد','أيمن','سيد','عبدالله','إبراهيم','حسن','علي','ماجد','فادي','باسم','مروان','زياد','تامر','أشرف','صلاح','نبيل','رضا','ممدوح','جمال'];
var FAM=['السيد','حسن','علي','عبدالعزيز','فتحي','الشناوي','منصور','سلامة','عيسى','بدوي','زكريا','الجمال','عوض','شحاتة','مرسي','خليل','النجار','الدسوقي','رمضان','حجازي','الباز','عثمان','سعد','فرج','غانم','مبروك','قنديل','الصاوي'];
function mul(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hs(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function gauss(r){return (r()+r()+r()+r()-2)*1.7}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function pick(r,a){return a[Math.floor(r()*a.length)]}
function cname(c){return c.name_ar||AR.tr(c.name)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(C))}catch(e){}}
function load(){try{C=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){C=null}}
var PID=0;
function mkPl(r,pos,s,age,gen){
  var rt=clamp(Math.round(s+gauss(r)*4+(pos==='GK'?-1:0)),30,92);
  age=age||(18+Math.floor(r()*17));
  var v=Math.max(20,Math.round(Math.pow(rt-35,2)*1.2*(age<24?1.4:age>31?0.5:1)));
  return {id:'c'+Date.now().toString(36)+(PID++),n:pick(r,FIRST)+' '+pick(r,FAM),pos:pos,r:rt,age:age,inj:0,v:v,gen:gen===undefined?1:gen,no:1+Math.floor(r()*30),nat:'مصر',sk:Math.floor(r()*5),hr:Math.floor(r()*5)};
}
function genSquad(r,s){return PLAN.map(function(p){return mkPl(r,p,s)})}
var DFC=['CB','LB','CB','RB','CB','LB','RB'],MFC=['CM','CDM','CM','CM','CDM'],FWC=['ST','LW','RW','ST','LW','RW'];
function realSquad(id,s,r){
  var L=(realBy[id]||[]).filter(function(p){return p.squad_source==='club_published_squad_list'&&p.position});
  if(L.length<11)return null;
  var cnt={DF:0,MF:0,FW:0},out=[];
  L.forEach(function(p){
    var pos=p.position==='GK'?'GK':p.position==='DF'?DFC[cnt.DF++%DFC.length]:p.position==='MF'?MFC[cnt.MF++%MFC.length]:FWC[cnt.FW++%FWC.length];
    var age=p.birth_date?clamp(2026-(+p.birth_date.slice(0,4)),16,42):18+Math.floor(r()*17);
    var q=mkPl(r,pos,s,age,0);q.n=p.name_ar||AR.tr(p.name);q.id='e'+hs(id+p.name);if(+p.shirt_number)q.no=+p.shirt_number;q.nat=NAT[p.nationality]||'مصر';out.push(q);
  });
  /* top up missing positions with generated players (labeled generated) */
  var need={};PLAN.forEach(function(p){need[p]=(need[p]||0)+1});
  out.forEach(function(p){if(need[p.pos])need[p.pos]--});
  Object.keys(need).forEach(function(p){for(var i=0;i<need[p];i++)out.push(mkPl(r,p,s-3))});
  return out;
}
function squadFor(id){ /* deterministic squad for AI clubs */
  var r=mul(hs(id+':'+C.year)),s=C.str[id];
  return realSquad(id,s,r)||genSquad(r,s);
}
function userSquad(){return C.sq}
function bestXI(sq){
  var pool=sq.filter(function(p){return !p.inj}),out=[],used={};
  SLOT.forEach(function(pos){
    var b=null;pool.forEach(function(p){if(!used[p.id]&&p.pos===pos&&(!b||p.r>b.r))b=p});
    if(b){used[b.id]=1}out.push(b);
  });
  return out;
}
function xiOf(){
  var sq=C.sq,by={};sq.forEach(function(p){by[p.id]=p});
  var auto=bestXI(sq),used={},out=[];
  slots().forEach(function(pos,i){
    var p=C.xi&&by[C.xi[i]];
    if(p&&p.pos===pos&&!p.inj&&!used[p.id]){out.push(p);used[p.id]=1;return}
    var b=null;sq.forEach(function(q){if(!used[q.id]&&!q.inj&&q.pos===pos&&(!b||q.r>b.r))b=q});
    if(b)used[b.id]=1;out.push(b);
  });
  return out;
}
function avgXI(x){var t=0,n=0;x.forEach(function(p){if(p){t+=p.r;n++}});return n?t/n:30}
function strOf(id){return id===C.club?avgXI(xiOf()):C.str[id]}
/* ---------- league structure ---------- */
function key(t,g){return t+'|'+(g||'')}
function groups(){
  var g={};Object.keys(C.div).forEach(function(id){var d=C.div[id],k=key(d.t,d.g);(g[k]=g[k]||[]).push(id)});
  Object.keys(g).forEach(function(k){g[k].sort()});return g;
}
function roundsOf(ids){
  var a=ids.slice();if(a.length%2)a.push(null);var n=a.length,R=[],h=n/2;
  for(var r=0;r<n-1;r++){var m=[];
    for(var i=0;i<h;i++){var x=a[i],y=a[n-1-i];if(x&&y)m.push(r%2?[y,x]:[x,y])}
    R.push(m);a.splice(1,0,a.pop());
  }
  var R2=R.map(function(m){return m.map(function(p){return [p[1],p[0]]})});
  return R.concat(R2);
}
function setupSeason(){
  C.G=groups();C.tbl={};C.rounds={};
  Object.keys(C.G).forEach(function(k){C.rounds[k]=roundsOf(C.G[k]);C.G[k].forEach(function(id){C.tbl[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0}})});
  C.ukey=key(C.div[C.club].t,C.div[C.club].g);
  C.R=C.rounds[C.ukey].length;C.mid=Math.floor(C.R/2);C.week=0;C.log=[];C.phase='play';C.offers=[];
  C.sq.forEach(function(p){p.inj=0});
  C.market=genMarket();
  var all=Object.keys(C.div),lg=C.G[C.ukey].slice();
  function mk(ids,name){var rr=Math.max(1,Math.ceil(Math.log(ids.length)/Math.LN2)),at=[];for(var k=0;k<rr;k++)at.push(Math.floor((k+(name==='lc'?0.5:1))*C.R/(rr+1)));return {name:name,alive:shuffle(ids),k:0,rounds:rr,at:at,out:false,champ:null,fx:null}}
  C.comp={cup:mk(all,'cup'),lc:mk(lg,'lc')};
}
var CN={cup:'كأس مصر',lc:'كأس الرابطة'};
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var k=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[k];a[k]=t}return a}
function simTie(a,b){
  var g=simMatch(a,b),w=g[0]>g[1]?a:g[0]<g[1]?b:(Math.random()<0.5+(strOf(a)-strOf(b))/200?a:b);
  return {g:g,w:w,pens:g[0]===g[1]};
}
function compDue(c){return c.champ===null&&c.k<c.rounds&&c.at[c.k]<=C.week}
function compStep(c,userFx){ /* play one round: everything except the user's tie; returns winners */
  var al=c.alive,pairs=[],next=[],bye=null;
  for(var i=0;i+1<al.length;i+=2)pairs.push([al[i],al[i+1]]);
  if(al.length%2)next.push(al[al.length-1]);
  pairs.forEach(function(p){
    if(userFx&&(p[0]===C.club||p[1]===C.club))return;
    next.push(simTie(p[0],p[1]).w);
  });
  return next;
}
function userTie(c){
  var al=c.alive;for(var i=0;i+1<al.length;i+=2)if(al[i]===C.club||al[i+1]===C.club)return [al[i],al[i+1]];return null;
}
function compFinish(c,winners){
  c.alive=winners;c.k++;
  if(winners.length===1||c.k>=c.rounds){c.champ=winners[0];C.news.unshift({h:CN[c.name]+': البطل '+cname(byId[winners[0]]),b:'اتحسمت البطولة.'})}
}
function runComps(){ /* auto-play due rounds where the user has no tie */
  ['cup','lc'].forEach(function(n){var c=C.comp[n];
    while(compDue(c)){
      if(c.out||c.alive.indexOf(C.club)<0||!userTie(c)){compFinish(c,compStep(c,false));continue}
      break;
    }
  });
}
function poisson(l){var L=Math.exp(-l),k=0,p=1;do{k++;p*=Math.random()}while(p>L&&k<12);return k-1}
function simMatch(h,a){
  var d=(strOf(h)-strOf(a))/26;
  return [poisson(1.35*Math.exp(d)*1.08),poisson(1.15*Math.exp(-d)*0.95)];
}
function record(h,a,g){
  var H=C.tbl[h],A=C.tbl[a];
  H.p++;A.p++;H.gf+=g[0];H.ga+=g[1];A.gf+=g[1];A.ga+=g[0];
  if(g[0]>g[1]){H.w++;A.l++;H.pts+=3}else if(g[0]<g[1]){A.w++;H.l++;A.pts+=3}else{H.d++;A.d++;H.pts++;A.pts++}
}
function userPair(w){var m=C.rounds[C.ukey][w];for(var i=0;i<m.length;i++)if(m[i][0]===C.club||m[i][1]===C.club)return m[i];return null}
function nextFixture(){
  runComps();
  var names=['cup','lc'];
  for(var q=0;q<2;q++){var c=C.comp[names[q]];
    if(compDue(c)){var t=userTie(c);if(t){var home=t[0]===C.club;return {comp:names[q],home:home,opp:home?t[1]:t[0]}}}}
  if(C.week>=C.R)return null;var p=userPair(C.week);if(!p)return null;
  var home=p[0]===C.club;return {home:home,opp:home?p[1]:p[0]};
}
function advance(ug,og,fx){
  if(fx&&fx.comp){
    var c=C.comp[fx.comp],win=ug>og?C.club:ug<og?fx.opp:(Math.random()<0.5+(strOf(C.club)-strOf(fx.opp))/200?C.club:fx.opp);
    var nx=compStep(c,true);nx.push(win);
    if(win!==C.club)c.out=true;
    C.log.push({w:C.week+1,opp:fx.opp,home:fx.home,ug:ug,og:og,comp:fx.comp,pens:ug===og});
    C.news.unshift({h:CN[fx.comp]+': '+(ug>og?'فوز ':ug<og?'خسارة ':'تعادل ')+ug+' - '+og+' '+(fx.home?'على ':'قدام ')+cname(byId[fx.opp]),b:ug===og?(win===C.club?'عدّيت بالترجيح.':'خرجت بالترجيح.'):(win===C.club?'عدّيت للدور الجاي.':'خرجت من البطولة.')});
    compFinish(c,nx);
    afterMatch(ug,og,fx,fx.home);tick();save();return;
  }
  var w=C.week;
  if(fx){record(fx.home?C.club:fx.opp,fx.home?fx.opp:C.club,fx.home?[ug,og]:[og,ug]);
    C.log.push({w:w+1,opp:fx.opp,home:fx.home,ug:ug,og:og});
    news(C.log[C.log.length-1]);}
  Object.keys(C.rounds).forEach(function(k){
    var m=C.rounds[k][w];if(!m)return;
    m.forEach(function(p){if(p[0]===C.club||p[1]===C.club)return;record(p[0],p[1],simMatch(p[0],p[1]))});
  });
  tick();
  C.week++;
  if(fx)afterMatch(ug,og,fx,fx.home);else C.budget+=8;
  if(C.week>=C.R)endSeason();
  else if(C.week===C.mid||C.week===0)C.market=genMarket();
  save();
}
function tick(){C.sq.forEach(function(p){if(p.inj>0)p.inj--;else if(Math.random()<0.012){p.inj=1+Math.floor(Math.random()*5);C.news.unshift({h:'إصابة '+p.n,b:'خارج الحسابات '+p.inj+' جولات ('+p.pos+')'})}})}
function news(l){
  var o=byId[l.opp];var res=l.ug>l.og?'فوز':l.ug<l.og?'خسارة':'تعادل';
  C.news.unshift({h:res+' '+l.ug+' - '+l.og+' '+(l.home?'على ':'قدام ')+cname(o),b:'الجولة '+l.w+' من '+C.R+'.'});
  if(C.news.length>60)C.news.length=60;
}
function sortTable(ids){
  return ids.slice().sort(function(a,b){var A=C.tbl[a],B=C.tbl[b];
    return B.pts-A.pts||(B.gf-B.ga)-(A.gf-A.ga)||B.gf-A.gf||(a<b?-1:1)});
}
function ppg(id){var t=C.tbl[id];return t.p?t.pts/t.p:0}
function endSeason(){
  /* finish remaining rounds for other groups */
  Object.keys(C.rounds).forEach(function(k){for(var w=C.week;w<C.rounds[k].length;w++)C.rounds[k][w].forEach(function(p){record(p[0],p[1],simMatch(p[0],p[1]))})});
  var ord={};Object.keys(C.G).forEach(function(k){ord[k]=sortTable(C.G[k])});
  var uo=ord[C.ukey],upos=uo.indexOf(C.club)+1,un=uo.length,ut=C.div[C.club].t;
  var swaps=[];
  function down(k,n){return ord[k].slice(-n)}
  var D1=down(key(1,''),3),U2=ord[key(2,'')].slice(0,3),D2=down(key(2,''),3);
  var T3k=Object.keys(C.G).filter(function(k){return k[0]==='3'}),T4k=Object.keys(C.G).filter(function(k){return k[0]==='4'});
  var win3=T3k.map(function(k){return ord[k][0]}).sort(function(a,b){return ppg(b)-ppg(a)}).slice(0,3);
  var last3=T3k.map(function(k){var o=ord[k];return o[o.length-1]}).sort(function(a,b){return ppg(a)-ppg(b)}).slice(0,3);
  var win4=T4k.map(function(k){return ord[k][0]}).sort(function(a,b){return ppg(b)-ppg(a)}).slice(0,3);
  var old={};Object.keys(C.div).forEach(function(id){old[id]={t:C.div[id].t,g:C.div[id].g}});
  function sw(a,b){C.div[a]={t:old[b].t,g:old[b].g};C.div[b]={t:old[a].t,g:old[a].g}}
  for(var i=0;i<3;i++){sw(U2[i],D1[i]);sw(win3[i],D2[i]);sw(win4[i],last3[i])}
  var promoted=[U2,win3,win4].some(function(L){return L.indexOf(C.club)>=0});
  var relegated=[D1,D2,last3].some(function(L){return L.indexOf(C.club)>=0});
  var champ=upos===1&&(ut===1||un>0);
  ['cup','lc'].forEach(function(n){var c=C.comp[n];while(c.champ===null&&c.k<c.rounds)compFinish(c,compStep(c,false))});
  var h={year:C.year,club:C.club,tier:ut,pos:upos,n:un,pts:C.tbl[C.club].pts,res:champ?(ut===1?'بطل الدوري':'بطل المجموعة'):'',cup:C.comp.cup.champ===C.club,lc:C.comp.lc.champ===C.club};
  h.promoted=promoted;h.relegated=relegated;C.hist.push(h);
  C.news.unshift({h:'نهاية الموسم '+C.year,b:'المركز '+upos+' من '+un+' في '+TIERN[ut]+(promoted?' - صعود!':relegated?' - هبوط':'')});
  C.phase='offers';
  C.offers=makeOffers(h);
  C.pendingMove=false;
}
function seasonScore(h){
  var s=h.n>1?1-(h.pos-1)/(h.n-1):0.5;
  s=0.45+0.4*(s-0.5)*2*0.5+0.3*(s-0.5);
  s=s*0.6+(h.res?0.18:0)+(h.cup?0.12:0)+(h.lc?0.05:0)+(h.promoted?0.2:0)-(h.relegated?0.3:0)+(5-h.tier)*0.02;
  return clamp(s,0,1);
}
function makeOffers(h){
  var sc=seasonScore(h);C.hist[C.hist.length-1].score=Math.round(sc*100);
  var last=C.hist.slice(-3),journey=0;last.forEach(function(x){journey+=x.score/100});journey/=last.length;
  var tit=C.hist.filter(function(x){return x.res}).length,pro=C.hist.filter(function(x){return x.promoted}).length;
  var L=clamp(sc*0.65+journey*0.25+Math.min(0.1,tit*0.03+pro*0.02),0,1);
  C.L=Math.round(L*100);
  var n=L<0.28?0:L<0.4?1:L<0.55?2:L<0.7?3:L<0.85?4:5;
  var ut=C.div[C.club].t,offers=[],used={};used[C.club]=1;
  var top=clamp(ut-Math.round(L*2.6),1,4),bot=clamp(ut+(L<0.5?0:-0),top,4);
  for(var i=0;i<n;i++){
    var tier=clamp(Math.round(top+(bot-top)*Math.random()*(1-L)),1,4);
    var pool=DATA.clubs.filter(function(c){return !used[c.id]&&C.div[c.id].t===tier});
    if(!pool.length)continue;
    var c=pool[Math.floor(Math.random()*pool.length)];used[c.id]=1;
    var bud=Math.round((6-tier)*(6-tier)*60*(0.7+L)+120);
    offers.push({club:c.id,tier:tier,budget:bud,sal:Math.round(bud/12)});
  }
  offers.sort(function(a,b){return a.tier-b.tier||b.budget-a.budget});
  return offers;
}
function newYear(){
  ensure();academy();C.sOff=genSpons();
  C.year++;
  Object.keys(C.str).forEach(function(id){var t=C.div[id].t;C.str[id]=clamp(C.str[id]+(TMEAN[t]-C.str[id])*0.12+gauss(Math.random)*1.6,34,84)});
  /* age and refresh the user squad */
  var r=Math.random,sq=C.sq,tn=C.div[C.club].t,s=Math.max(C.str[C.club],avgXI(xiOf())-1);
  sq.forEach(function(p){
    p.age++;var d=p.age<=22?3:p.age<=25?2:p.age<=29?0:p.age<=32?-2:-3;
    p.r=clamp(p.r+d+Math.round(gauss(r)),28,92);p.v=Math.max(15,Math.round(Math.pow(p.r-35,2)*1.2*(p.age<24?1.4:p.age>31?0.5:1)));
  });
  C.sq=sq.filter(function(p){return !(p.age>=35&&Math.random()<(p.age-33)*0.25)});
  var need={};PLAN.forEach(function(p){need[p]=(need[p]||0)+1});
  C.sq.forEach(function(p){if(need[p.pos])need[p.pos]--});
  Object.keys(need).forEach(function(p){for(var i=0;i<need[p];i++)C.sq.push(mkPl(r,p,s-2,17+Math.floor(r()*3)))});
  C.xi=null;
  setupSeason();save();
}
/* ---------- transfers ---------- */
function windowOpen(){return C.phase==='play'&&(C.week===0||C.week===C.mid)}
function genMarket(){
  var r=Math.random,t=C.div[C.club].t,s=TMEAN[t]+2,out=[];
  for(var i=0;i<14;i++){var q=mkPl(r,pick(r,PLAN),s+gauss(r)*2);q.price=Math.round(q.v*(0.9+r()*0.4));out.push(q)}
  return out;
}
/* ---------- match bridge ---------- */
function toMatchPlayer(p,i,club){
  var r=mul(hs(p.id+club)),b=p.r,g=function(x){return clamp(Math.round(x+(r()-0.5)*10),20,95)};
  var def=['CB','LB','RB','CDM'].indexOf(p.pos)>=0,att=['ST','LW','RW'].indexOf(p.pos)>=0,gk=p.pos==='GK';
  return {id:p.id,name:p.n,position:p.pos,overall:b,pace:g(b+(att?4:0)-(gk?15:0)),shooting:g(b+(att?6:def?-14:-4)-(gk?25:0)),passing:g(b+(def?-4:2)),dribbling:g(b+(att?4:def?-8:0)-(gk?25:0)),defending:g(b+(def?8:att?-18:-6)),physical:g(b+(def?3:0))};
}
function squadForMatch(id){return id===C.club?xiOf():bestXI(squadFor(id))}
function livePl(p){return {id:p.id,n:p.n,pos:p.pos,r:p.r,age:p.age,inj:p.inj||0,fit:p.fit==null?100:p.fit}}
function playMatch(){
  var fx=nextFixture();if(!fx)return;
  var me=xiOf();if(me.some(function(p){return !p})){alert('التشكيلة ناقصة، مفيش لاعب كفاية في مركز.');return}
  var osq=squadFor(fx.opp),opp=bestXI(osq);
  if(opp.some(function(p){return !p})){opp=osq.slice(0,11)}
  var oc=byId[fx.opp],uc=byId[C.club];
  var pkg={me:{id:uc.id,name:cname(uc),squad:C.sq.map(livePl),xi:me.map(function(p){return p.id}),form:C.form||'4-3-3',tac:C.tac,cap:C.cap,pk:C.pk},
           opp:{id:oc.id,name:cname(oc),squad:osq.map(livePl),xi:opp.map(function(p){return p.id})},
           ts:Date.now(),back:'coach.html',fin:matchFin(fx.home)};
  C.pending={w:C.week,opp:fx.opp,home:fx.home,comp:fx.comp||null,k:fx.comp?C.comp[fx.comp].k:0};save();
  try{localStorage.setItem('de-live',JSON.stringify(pkg))}catch(e){}
  location.href='live.html';
}
function consumeResult(){
  var rs;try{rs=JSON.parse(localStorage.getItem('de-result')||'null')}catch(e){}
  if(!rs||rs.used||!rs.custom||!C||!C.pending)return;
  rs.used=true;try{localStorage.setItem('de-result',JSON.stringify(rs))}catch(e){}
  var fx={home:C.pending.home,opp:C.pending.opp,comp:C.pending.comp};
  if(C.pending.w===C.week&&C.phase==='play'&&(!fx.comp||C.comp[fx.comp].k===C.pending.k)){var p=C.pending;C.pending=null;advance(rs.hg,rs.ag,fx);if(rs.ev&&rs.ev.length){C.news.unshift({h:'تفاصيل الماتش'+(rs.star?' - نجم الماتش: '+rs.star:''),b:rs.ev.join(' | ')})}}else C.pending=null;
  save();
}
function quickSim(){
  var fx=nextFixture();
  if(!fx){advance(0,0,null);return}
  var g=fx.home?simMatch(C.club,fx.opp):simMatch(fx.opp,C.club).reverse();
  advance(g[0],g[1],fx);
}
/* ---------- UI ---------- */
var SEC=[['home','🏟️','الرئيسية'],['lineup','👕','التشكيلة'],['medical','🩺','الإصابات'],['news','📰','الأخبار'],['transfers','🤝','الانتقالات'],['table','📊','الجدول'],['career','🏆','المسيرة والعروض'],['codes','🎁','أكواد الهدايا']];
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function tag(p){return p.gen?'<span class="tag">مولّد</span>':''}
function startView(){
  var gs={};DATA.clubs.filter(function(c){return c.tier===4}).forEach(function(c){(gs[c.group]=gs[c.group]||[]).push(c)});
  var gk=Object.keys(gs).sort(function(a,b){return parseInt(a.replace(/\D/g,''))-parseInt(b.replace(/\D/g,''))});
  var h='<h2>ابدأ مسيرتك كمدرب</h2><div class="card"><div class="muted">هتبدأ مدرب في الدرجة الرابعة المصرية (آخر مستوى في الهرم اللي عندنا) وتطلع لفوق. الأندية والأسماء حقيقية، ولاعبين الدرجة الرابعة مولّدين ومكتوب عليهم كده.</div>';
  h+='<div class="row" style="margin-top:10px"><label>اسمك كمدرب <input id="cn" maxlength="24" placeholder="المدرب" style="width:130px"></label><label>السنة <input id="sy" type="number" min="1970" max="2050" value="2026" style="width:90px"></label>';
  h+='<label>المجموعة <select id="sg">'+gk.map(function(g){return '<option value="'+esc(g)+'">'+esc(AR.group(g))+'</option>'}).join('')+'</select></label>';
  h+='<label>النادي <select id="sc"></select></label></div>';
  h+='<div class="row" style="margin-top:12px"><button class="btn" data-act="start">ابدأ</button><button class="btn s" data-act="rand">نادي عشوائي</button></div></div>';
  h+='<div class="muted">السنوات قبل 2026 وبعدها: الأندية الحالية بتتولّد لها فرق جديدة (مفيش قوائم حقيقية قبل 2026 لسه).</div>';
  return h;
}
function fillClubs(){
  var g=$('sg');if(!g)return;var sc=$('sc');
  sc.innerHTML=DATA.clubs.filter(function(c){return c.tier===4&&c.group===g.value}).map(function(c){return '<option value="'+esc(c.id)+'">'+esc(cname(c))+'</option>'}).join('');
}
function startCareer(club){
  var yr=clamp(parseInt($('sy').value)||2026,1970,2050),r=Math.random;
  C={cname:($('cn')&&$('cn').value.trim())||'المدرب',year:yr,club:club,div:{},str:{},hist:[],news:[],budget:300,sq:null,xi:null,codesUsed:[]};
  DATA.clubs.forEach(function(c){C.div[c.id]={t:c.tier,g:c.group};C.str[c.id]=clamp(TMEAN[c.tier]+gauss(r)*3,34,80)});
  C.sq=genSquad(r,C.str[club]);
  C.news.unshift({h:'تم تعيينك مدرب '+cname(byId[club]),b:'الإدارة عايزة ثبات في الموسم الأول وصعود لو الحظ حالفك.'});
  setupSeason();save();
}
function homeView(){
  var d=C.div[C.club],c=byId[C.club],h='<h2>'+esc(cname(c))+' <span class="muted">'+TIERN[d.t]+(d.g?' - '+esc(AR.group(d.g)):'')+' - موسم '+C.year+'</span></h2>';
  h+='<div class="row"><div class="card">الرصيد: <b>'+C.budget+'</b> ألف</div><div class="card">الجولة: <b>'+Math.min(C.week+1,C.R)+'</b> / '+C.R+'</div><div class="card">قوة التشكيلة: <b>'+Math.round(avgXI(xiOf()))+'</b></div><div class="card">'+CN.cup+': '+(C.comp.cup.out?'خرجت':C.comp.cup.champ?'انتهت':'دور '+(C.comp.cup.k+1)+'/'+C.comp.cup.rounds)+' - '+CN.lc+': '+(C.comp.lc.out?'خرجت':C.comp.lc.champ?'انتهت':'دور '+(C.comp.lc.k+1)+'/'+C.comp.lc.rounds)+'</div></div>';
  if(C.phase==='offers')return h+offersView();
  var fx=nextFixture(),t=sortTable(C.G[C.ukey]),pos=t.indexOf(C.club)+1;
  h+='<div class="card">ترتيبك: <b>'+pos+'</b> من '+t.length+' - نقاط '+C.tbl[C.club].pts+'</div>';
  if(windowOpen())h+='<div class="card" style="border:1px solid var(--acc)">باب الانتقالات مفتوح '+(C.week===0?'(الصيف: يوليو - أغسطس)':'(الشتاء: يناير)')+'. ادخل على الانتقالات.</div>';
  if(fx){var o=byId[fx.opp];
    h+='<div class="card"><b>الماتش الجاي'+(fx.comp?' ('+CN[fx.comp]+')':' (الدوري)')+':</b> '+(fx.home?'':'(بره) ')+esc(cname(o))+' <span class="muted">قوته '+Math.round(strOf(fx.opp))+'</span>';
    h+='<div class="row" style="margin-top:10px"><button class="btn" data-act="play">ادخل الماتش كمدرب</button><button class="btn s" data-act="sim">محاكاة الماتش</button><button class="btn s" data-act="simseason">محاكاة لحد آخر الموسم</button></div></div>';
  }else h+='<div class="card">الجولة دي فاضية ليك (راحة).<div class="row"><button class="btn s" data-act="sim">كمّل</button></div></div>';
  h+='<div class="card list"><b>آخر النتايج</b>'+C.log.slice(-5).reverse().map(function(l){return '<div class="it"><span class="pos">ج'+(l.comp?'🏆':l.w)+'</span><span style="flex:1">'+esc(cname(byId[l.opp]))+'</span><b>'+l.ug+' - '+l.og+'</b></div>'}).join('')+'</div>';
  return h;
}
function offersView(){
  var h='<div class="card"><b>نهاية الموسم '+C.year+'</b><div class="muted">تقييم الإدارة لمسيرتك: '+C.L+' / 100 (نتيجة الموسم وكل مسيرتك: الترتيب والصعود والألقاب).</div></div>';
  h+='<div class="card list"><b>عروض العمل</b>';
  if(!C.offers.length)h+='<div class="it muted">مفيش عروض السنة دي. موسم ضعيف. كمّل في ناديك.</div>';
  C.offers.forEach(function(o,i){var c=byId[o.club];
    h+='<div class="it"><span class="pos">'+TIERN[o.tier]+'</span><span style="flex:1">'+esc(cname(c))+'<div class="muted">ميزانية '+o.budget+' ألف - راتب '+o.sal+' ألف</div></span><button class="btn s" data-act="accept" data-i="'+i+'">اقبل</button></div>';
  });
  h+='</div><button class="btn" data-act="stay">كمّل مع '+esc(cname(byId[C.club]))+' للموسم الجاي</button>';
  return h;
}
function tableView(){
  var h='<h2>الجدول</h2><div class="row"><select id="tk">'+Object.keys(C.G).sort().map(function(k){var ii=k.split('|');return '<option value="'+k+'"'+((C.tk||C.ukey)===k?' selected':'')+'>'+TIERN[+ii[0]]+(ii[1]?' - '+esc(AR.group(ii[1])):'')+'</option>'}).join('')+'</select></div>';
  var k=C.tk||C.ukey,t=sortTable(C.G[k]);
  h+='<div class="card list"><div class="it muted"><span class="pos">#</span><span style="flex:1">النادي</span><span>لعب</span><span>+/-</span><b>نقط</b></div>';
  t.forEach(function(id,i){var r=C.tbl[id];h+='<div class="it" style="'+(id===C.club?'background:rgba(209,182,133,.12)':'')+'"><span class="pos">'+(i+1)+'</span><span style="flex:1">'+esc(cname(byId[id]))+'</span><span>'+r.p+'</span><span>'+(r.gf-r.ga)+'</span><b>'+r.pts+'</b></div>'});
  return h+'</div>';
}
function lineupView(){
  var x=xiOf(),h='<h2>التشكيلة 4-3-3</h2><div class="muted">كل لاعب بيلعب مركزه بس. البدل بعد كارت أحمر أو إصابة قبل الماتش بنفس المركز.</div><div class="card list">';
  SLOT.forEach(function(pos,i){
    var opts=C.sq.filter(function(p){return p.pos===pos&&!p.inj});
    h+='<div class="it"><span class="pos">'+pos+'</span><button class="btn s" data-card="'+(x[i]?x[i].id:'')+'">ℹ</button><select data-slot="'+i+'" style="flex:1">'+opts.map(function(p){return '<option value="'+p.id+'"'+(x[i]&&x[i].id===p.id?' selected':'')+'>'+esc(p.n)+' ('+p.r+')'+(p.gen?' - مولّد':'')+'</option>'}).join('')+'</select></div>';
  });
  h+='</div><div class="muted">المتوسط: '+Math.round(avgXI(x))+'</div><button class="btn s" data-act="auto">اختيار تلقائي</button>';
  h+='<div class="card list"><b>الفريق كله ('+C.sq.length+')</b>'+C.sq.slice().sort(function(a,b){return b.r-a.r}).map(function(p){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1" class="tap" data-card="'+p.id+'">'+esc(p.n)+' '+tag(p)+'</span><span class="muted">'+p.age+' سنة</span><span class="rt">'+p.r+'</span></div>'}).join('')+'</div>';
  return h;
}
function medView(){
  var inj=C.sq.filter(function(p){return p.inj>0});
  return '<h2>الإصابات والطاقم الطبي</h2><div class="card list">'+(inj.length?inj.map(function(p){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1">'+esc(p.n)+'</span><span class="tag">'+p.inj+' جولات</span></div>'}).join(''):'<div class="it muted">مفيش مصابين.</div>')+'</div>';
}
function newsView(){return '<h2>الأخبار والجرايد</h2><div class="news">'+C.news.slice(0,40).map(function(n){return '<div class="n"><b>'+esc(n.h)+'</b><div class="muted">'+esc(n.b)+'</div></div>'}).join('')+'</div>'}
/* ---------- player search ---------- */
var TQ={q:'',pos:'',lg:''},SDB=null,SLOAD=false,SR=[];
function nrm(t){return String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^a-z0-9\u0600-\u06ff ]+/g,' ').replace(/\s+/g,' ').trim()}
function posMap(p){return p==='CAM'?'CM':p==='DF'?'CB':p==='MF'?'CM':p==='FW'?'ST':p}
function sval(r,age){return Math.max(20,Math.round(Math.pow(r-35,2)*1.2*(age<24?1.4:age>31?0.5:1)))}
function buildSDB(v3){
  var out=[],cl={};
  fetch('data/clubs.json').then(function(r){return r.json()}).catch(function(){return []}).then(function(cs){
    cs.forEach(function(c){cl[c.id]=c});
    v3.forEach(function(p){var c=cl[p.club_id]||{},ca=c.id?AR.club(c):'',en=p.name,ar=AR.player(p).replace(/\s*\(.*?\)\s*/g,' ').trim(),tr=AR.tr(p.name);
      out.push({id:'v'+hs(p.id),n:ar,pos:posMap(p.position),r:p.overall,age:p.age||25,lg:p.id.split('-')[0],club:ca,nat:p.nationality,est:p.ratings_estimated,h:nrm(en+' '+ar+' '+tr+' '+(c.name||'')+' '+ca)})});
    DATA.real.forEach(function(p){var c=byId[p.club_id];if(!c||!p.position)return;var r0=mul(hs(p.club_id+p.name)),rt=clamp(Math.round(TMEAN[c.tier]+gauss(r0)*3),30,80),ar=p.name_ar||AR.tr(p.name),age=p.birth_date?clamp(2026-(+p.birth_date.slice(0,4)),16,42):20+Math.floor(r0()*14);
      out.push({id:'g'+hs(p.club_id+p.name),n:ar,pos:posMap(p.position),r:rt,age:age,lg:'eg',club:cname(c),nat:NAT[p.nationality]||'مصر',est:1,h:nrm(p.name+' '+ar+' '+(c.name||'')+' '+cname(c))})});
    fetch('data/stars.json').then(function(r){return r.json()}).catch(function(){return []}).then(function(st){
    st.forEach(function(p){var ex=out.filter(function(q){return q.h.indexOf(nrm(p.en))>=0})[0];
      if(ex){ex.h+=' '+nrm(p.ar);return}
      var ar=p.ar.split(' ')[0];if(p.nat==='Egypt'&&p.club==='أسطورة')return;
      out.push({id:'s'+hs(p.en),n:p.ar.split(' ').slice(0,2).join(' '),pos:p.pos,r:p.r,age:p.age,lg:'st',club:p.club+' (آخر معلومة)',nat:p.nat,est:1,h:nrm(p.en+' '+p.ar+' '+p.club)})});
    SDB=out;SLOAD=false;runSearch();});
  });
}
function ensureSDB(){
  if(SDB||SLOAD)return;SLOAD=true;
  fetch('data/players-real-v3.json').then(function(r){return r.json()}).then(buildSDB).catch(function(){SLOAD=false;var e=$('tres');if(e)e.textContent='مش قادر أحمّل قاعدة اللاعيبة.'});
}
function runSearch(){
  var el=$('tres');if(!el)return;
  if(!SDB){el.innerHTML='<div class="muted">جاري تحميل قاعدة اللاعيبة...</div>';ensureSDB();return}
  var toks=nrm(TQ.q).split(' ').filter(Boolean);
  if(!toks.length&&!TQ.pos&&!TQ.lg){el.innerHTML='<div class="muted">اكتب اسم عشان تدوّر.</div>';SR=[];return}
  SR=SDB.filter(function(p){
    if(TQ.pos&&p.pos!==TQ.pos)return false;if(TQ.lg&&p.lg!==TQ.lg)return false;
    for(var i=0;i<toks.length;i++)if(p.h.indexOf(toks[i])<0)return false;return true;
  }).sort(function(a,b){return b.r-a.r}).slice(0,40);
  var open=windowOpen(),have={};C.sq.forEach(function(p){have[p.id]=1});
  el.innerHTML=SR.length?SR.map(function(p,i){var pr=Math.round(sval(p.r,p.age)*1.15),has=have[p.id];
    return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1">'+esc(p.n)+' <span class="muted">'+p.age+' سنة - '+esc(p.club)+'</span>'+(p.est?' <span class="tag">تقييم تقديري</span>':'')+'</span><span class="rt">'+p.r+'</span><button class="btn s" '+(open&&!has&&C.budget>=pr&&C.sq.length<32?'':'disabled')+' data-act="buy2" data-i="'+i+'">'+(has?'عندك':pr+' ألف')+'</button></div>'}).join(''):'<div class="muted">مفيش نتيجة.</div>';
}
function buySearch(i){
  var p=SR[i];if(!p||!windowOpen())return;var pr=Math.round(sval(p.r,p.age)*1.15);
  if(C.budget<pr||C.sq.length>=32||C.sq.some(function(q){return q.id===p.id}))return;
  C.budget-=pr;C.sq.push({id:p.id,n:p.n,pos:p.pos,r:p.r,age:p.age,inj:0,v:sval(p.r,p.age),gen:0,no:1+Math.floor(Math.random()*30),nat:p.nat&&NAT[p.nat]||p.nat||'',sk:Math.floor(Math.random()*5),hr:Math.floor(Math.random()*5)});
  C.news.unshift({h:'صفقة جديدة: '+p.n,b:p.pos+' من '+p.club+' بمبلغ '+pr+' ألف'});save();render();
}
function trView(){
  var open=windowOpen(),h='<h2>الانتقالات والمفاوضات</h2><div class="card">الرصيد: <b>'+C.budget+'</b> ألف - '+(open?'<span style="color:var(--g)">الباب مفتوح</span>':'<span class="tag">الباب مقفول (يفتح يوليو - أغسطس ويناير)</span>')+'</div>';
  h+='<div class="card"><b>دوّر على لاعب</b><div class="muted">اكتب الاسم عربي أو إنجليزي (جزء من الاسم يكفي)، أو اسم النادي.</div><div class="row" style="margin-top:6px"><input id="ts" type="search" value="'+esc(TQ.q)+'" placeholder="مثال: صلاح، محمد، Rodri" style="flex:1;min-width:140px"><select id="tpos"><option value="">كل المراكز</option>'+['GK','CB','LB','RB','CDM','CM','LW','RW','ST'].map(function(x){return '<option'+(TQ.pos===x?' selected':'')+'>'+x+'</option>'}).join('')+'</select><select id="tlg"><option value="">كل الدوريات</option><option value="eg"'+(TQ.lg==='eg'?' selected':'')+'>الدوري المصري</option>'+[['eng.1','الإنجليزي'],['es.1','الإسباني'],['it.1','الإيطالي'],['de.1','الألماني'],['fr.1','الفرنسي']].map(function(x){return '<option value="'+x[0]+'"'+(TQ.lg===x[0]?' selected':'')+'>'+x[1]+'</option>'}).join('')+'</select></div><div id="tres" class="list" style="margin-top:8px"></div></div>';
  h+='<div class="card list"><b>لاعيبة في السوق</b>'+C.market.map(function(p,i){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1" class="tap" data-card="'+p.id+'">'+esc(p.n)+' <span class="muted">'+p.age+' سنة</span> '+tag(p)+'</span><span class="rt">'+p.r+'</span><button class="btn s" '+(open&&C.budget>=p.price&&C.sq.length<32?'':'disabled')+' data-act="buy" data-i="'+i+'">'+p.price+' ألف</button></div>'}).join('')+'</div>';
  h+='<div class="card list"><b>بيع لاعب</b>'+C.sq.slice().sort(function(a,b){return b.v-a.v}).map(function(p){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1" class="tap" data-card="'+p.id+'">'+esc(p.n)+'</span><span class="rt">'+p.r+'</span><button class="btn s" '+(open&&C.sq.length>20?'':'disabled')+' data-act="sell" data-id="'+p.id+'">بيع '+Math.round(p.v*0.8)+' ألف</button></div>'}).join('')+'</div>';
  return h;
}
function careerView(){
  var h='<h2>المسيرة والعروض</h2>';
  if(C.phase==='offers')h+=offersView();
  h+='<div class="card list"><b>تاريخك</b>'+(C.hist.length?C.hist.slice().reverse().map(function(x){return '<div class="it"><span class="pos">'+x.year+'</span><span style="flex:1">'+esc(cname(byId[x.club]))+' - '+TIERN[x.tier]+'<div class="muted">المركز '+x.pos+'/'+x.n+' - '+x.pts+' نقطة '+(x.res?'- '+x.res:'')+(x.cup?' - بطل كأس مصر':'')+(x.lc?' - بطل كأس الرابطة':'')+(x.promoted?' - صعود':'')+(x.relegated?' - هبوط':'')+'</div></span><span class="rt">'+x.score+'</span></div>'}).join(''):'<div class="it muted">لسه موسمك الأول.</div>')+'</div>';
  return h;
}
function loadCodes(){try{return JSON.parse(localStorage.getItem(CODES)||'[]')}catch(e){return []}}
function codesView(){
  var t=loadCodes();
  return '<h2>أكواد الهدايا</h2><div class="card"><div class="muted">اكتب الكود واضغط استخدم، والمبلغ بيتضاف على رصيد ناديك.</div><div class="row" style="margin-top:8px"><input id="cin" placeholder="الكود" style="flex:1"><button class="btn s" data-act="redeem">استخدم</button></div><div id="cmsg" class="muted"></div></div>'+
  '<div class="card"><b>جدول الأكواد (JSON قابل للتعديل)</b><div class="muted">كل سطر: code = الكود، amount = المبلغ بالألف، once = true لو يستخدم مرة واحدة. بيتخزن على الجهاز.</div><textarea id="ctx" rows="10" style="width:100%;direction:ltr;margin-top:6px">'+esc(JSON.stringify(t,null,1))+'</textarea><div class="row" style="margin-top:8px"><button class="btn s" data-act="csave">احفظ الجدول</button><span id="cs" class="muted"></span></div></div>';
}

/* ---------- player card ---------- */
var POSN={GK:'حارس مرمى',LB:'ظهير أيسر',RB:'ظهير أيمن',CB:'قلب دفاع',CDM:'وسط مدافع',CM:'وسط',LW:'جناح أيسر',RW:'جناح أيمن',ST:'مهاجم'};
var SKIN=['#f1c9a5','#e0ac82','#c68c5f','#a8704a','#7a4e32'],HAIR=['#1b1410','#3a2a1c','#5a4028','#12100e','#6b5a3a'];
function face(p){
  var sk=SKIN[p.sk||0],hr=HAIR[p.hr||0];
  return '<svg width="84" height="84" viewBox="0 0 80 80"><circle cx="40" cy="40" r="38" fill="#223d33"/><path d="M14 80 C16 58 64 58 66 80Z" fill="#4f7f9a"/><rect x="34" y="46" width="12" height="12" rx="4" fill="'+sk+'"/><ellipse cx="40" cy="34" rx="14" ry="17" fill="'+sk+'"/><path d="M25 32 C25 16 55 16 55 32 C50 24 30 24 25 32Z" fill="'+hr+'"/><circle cx="34" cy="36" r="1.6" fill="#1b1410"/><circle cx="46" cy="36" r="1.6" fill="#1b1410"/><path d="M35 44 Q40 47 45 44" stroke="#7a4e32" stroke-width="1.5" fill="none"/></svg>';
}
function findPl(id){var a=C.sq.concat(C.market||[]);for(var i=0;i<a.length;i++)if(a[i].id===id)return a[i];return null}
function cardOpen(p){
  var m=toMatchPlayer(p,0,'x'),at=[['السرعة',m.pace],['التسديد',m.shooting],['التمرير',m.passing],['المراوغة',m.dribbling],['الدفاع',m.defending],['القوة',m.physical]];
  var h='<div class="sheet"><button class="x" data-act="cclose" aria-label="إغلاق">✕</button><div class="ch">'+face(p)+'<div><b style="font-size:17px">'+esc(p.n)+'</b><div class="muted">'+(POSN[p.pos]||p.pos)+' - '+esc(p.nat||'مصر')+'</div><div class="muted">رقم القميص '+(p.no||'-')+' - '+p.age+' سنة</div></div><div class="big">'+p.r+'</div></div>';
  h+='<div class="bars">'+at.map(function(a){return '<div class="b"><span>'+a[0]+'</span><i><u style="width:'+a[1]+'%"></u></i><em>'+a[1]+'</em></div>'}).join('')+'</div>';
  h+='<div class="muted" style="margin-top:6px">القيمة: '+p.v+' ألف'+(p.inj?' - مصاب '+p.inj+' جولات':'')+'</div><div class="muted">'+(p.gen?'لاعب مولّد (مش حقيقي). الشكل والأرقام تقديرية.':'اسم حقيقي. الأرقام والشكل تقديرية.')+'</div></div>';
  var bd=document.createElement('div');bd.className='modal';bd.id='modal';bd.innerHTML=h;bd.onclick=function(e){if(e.target===bd)cardClose(true)};
  document.body.appendChild(bd);
  try{history.pushState({card:1},'')}catch(e){}
}
function cardClose(back){var m=$('modal');if(m)m.remove();if(back&&history.state&&history.state.card)try{history.back()}catch(e){}}
window.addEventListener('popstate',function(){cardClose(false)});
/* ---------- shell: top bar, bottom tabs, More menu, finance, inbox, training, tactics ---------- */
var FORMS={
 '4-3-3':['GK','LB','CB','CB','RB','CDM','CM','CM','LW','ST','RW'],
 '4-4-2':['GK','LB','CB','CB','RB','CM','CM','LW','RW','ST','ST'],
 '4-5-1':['GK','LB','CB','CB','RB','CDM','CM','CM','LW','RW','ST'],
 '4-2-3-1':['GK','LB','CB','CB','RB','CDM','CDM','CM','LW','RW','ST'],
 '3-5-2':['GK','CB','CB','CB','LW','RW','CDM','CM','CM','ST','ST'],
 '5-3-2':['GK','LB','CB','CB','CB','RB','CM','CDM','CM','ST','ST']
};
var FXY={ /* x across (0..1 left to right), y from top (attack) to bottom (goal) */
 '4-3-3':[[.5,.92],[.12,.72],[.36,.75],[.64,.75],[.88,.72],[.5,.55],[.28,.45],[.72,.45],[.14,.2],[.5,.12],[.86,.2]],
 '4-4-2':[[.5,.92],[.12,.72],[.36,.75],[.64,.75],[.88,.72],[.35,.48],[.65,.48],[.1,.4],[.9,.4],[.36,.14],[.64,.14]],
 '4-5-1':[[.5,.92],[.12,.72],[.36,.75],[.64,.75],[.88,.72],[.5,.58],[.3,.45],[.7,.45],[.1,.3],[.9,.3],[.5,.12]],
 '4-2-3-1':[[.5,.92],[.12,.72],[.36,.75],[.64,.75],[.88,.72],[.36,.58],[.64,.58],[.5,.38],[.14,.3],[.86,.3],[.5,.12]],
 '3-5-2':[[.5,.92],[.25,.75],[.5,.78],[.75,.75],[.08,.45],[.92,.45],[.5,.58],[.3,.4],[.7,.4],[.36,.14],[.64,.14]],
 '5-3-2':[[.5,.92],[.08,.7],[.3,.77],[.5,.8],[.7,.77],[.92,.7],[.3,.45],[.5,.55],[.7,.45],[.36,.14],[.64,.14]]
};
function slots(){return FORMS[C&&C.form]||FORMS['4-3-3']}
var TIERP={sp:[0,300,120,50,20],wc:[0,900,400,160,70],tk:[0,150,60,25,10],cap:[0,30000,12000,5000,2000],sal:[0,40,18,8,3]};
var MORE=[['rank','🌍','التصنيف العالمي','ترتيب الأندية وسمعتك'],['transfers','🔁','الانتقالات','شراء وبيع وبحث عن لاعيبة'],['training','🏋️','التدريب','تطوير اللاعيبة والناشئين'],['club','🏛️','النادي','المالية والاستاد والمنشآت والرعاة'],['career','👤','مسيرتي','إنجازات وسمعة ورخص التدريب'],['inbox','✉️','الوارد','رسائل الإدارة والجماهير والعروض'],['news','📰','الأخبار والصحافة','الأخبار وتفاصيل الماتشات'],['medical','🩺','الإصابات','الطاقم الطبي'],['codes','🎁','أكواد الهدايا','أكواد بتزوّد الرصيد'],['menu','⬅️','القائمة الرئيسية','رجوع لاختيار المود']];
var TABS=[['home','🏠','الرئيسية'],['tactics','🎚️','التكتيك'],['squad','👕','التشكيلة'],['matches','⚔️','المباريات'],['league','🏆','الدوري'],['more','⋯','المزيد']];
var sub=null,ttab='pitch';
function ensure(){
  if(!C)return;
  if(C.form===undefined)C.form='4-3-3';
  if(!C.tac)C.tac={m:2,p:1,t:1,v:5};
  if(C.tac.v!==5){C.tac.m=[1,2,3][C.tac.m]||2;C.tac.v=5}
  if(C.xp===undefined)C.xp=0;
  if(C.sav===undefined)C.sav=65;
  if(!C.inbox)C.inbox=[];
  if(!C.stad)C.stad={lvl:1,tp:1};
  if(!C.fac)C.fac={tr:1,ac:1};
  if(!C.train)C.train='tech';
  if(!C.spon)C.spon=null;
  if(!C.sOff)C.sOff=genSpons();
  if(!C.cf)C.cf={tk:0,sp:0,wg:0,n:0};
  if(!C.cname)C.cname='المدرب';
  if(!C.ach)C.ach={};
}
function tierOf(){return C.div[C.club].t}
function lvl(){return Math.floor(Math.sqrt(C.xp/40))+1}
function lvlPct(){var l=lvl(),a=40*(l-1)*(l-1),b=40*l*l;return Math.round((C.xp-a)/(b-a)*100)}
function wageOf(p){return Math.round(p.v/80)+1}
function wageBill(){return C.sq.reduce(function(s,p){return s+wageOf(p)},0)}
function stadCap(){return Math.round(TIERP.cap[tierOf()]*(1+.35*(C.stad.lvl-1)))}
function upCost(){return Math.round(60*Math.pow(1.9,C.stad.lvl-1)*(5-tierOf()))}
function facCost(k){return Math.round(40*Math.pow(1.8,C.fac[k]-1)*(5-tierOf()))}
function priceMult(){return [.7,1,1.35][C.stad.tp]}
function attMult(){return [1.1,1,.8][C.stad.tp]}
function ticketIncome(){
  var t=tierOf(),ppg=C.tbl&&C.tbl[C.club]&&C.tbl[C.club].p?C.tbl[C.club].pts/C.tbl[C.club].p:1;
  var fill=clamp(.5+ppg*.15,.4,.98)*attMult(),cap=stadCap(),att=Math.round(cap*Math.min(1,fill));
  return {att:att,fill:Math.round(Math.min(1,fill)*100),inc:Math.round(TIERP.tk[t]*priceMult()*(cap/TIERP.cap[t])*Math.min(1,fill)/.7)}
}
function genSpons(){
  var t=tierOf?(C&&C.div&&C.club?C.div[C.club].t:4):4,b=TIERP.sp[t],n=['شركة النيل للاتصالات','بنك الدلتا الوطني','مجموعة المحروسة','مصانع الصعيد','شركة الأهرام للطاقة','مصر للتأمين الذهبي'];
  return [0,1,2].map(function(i){return {n:n[(Math.random()*n.length)|0],amt:Math.round(b*(0.8+i*.25)),mon:[6,12,24][i]}});
}
function msg(k,h,b){if(!C.inbox)C.inbox=[];C.inbox.unshift({k:k,h:h,b:b,w:C.week,y:C.year,r:0});if(C.inbox.length>60)C.inbox.length=60}
function unread(){return (C.inbox||[]).filter(function(m){return !m.r}).length+(C.phase==='offers'?1:0)}
function matchFin(home){var t=ticketIncome();return {home:!!home,tk:t.inc,att:t.att,sp:C.spon?Math.round(C.spon.amt/4):0,wg:Math.round(wageBill()/4)+C.fac.tr*2}}
function afterMatch(ug,og,fx,home){
  var win=ug>og,dr=ug===og;
  C.xp+=win?30:dr?12:5;
  var t=ticketIncome(),inc=home?t.inc:0,sp=C.spon?Math.round(C.spon.amt/4):0,wg=Math.round(wageBill()/4),tr=C.fac.tr*2;
  C.budget+=inc+sp-wg-tr;
  C.sav+=Math.round(TIERP.sal[tierOf()]/4*10)/10;
  C.cf={tk:inc,sp:sp,wg:wg+tr,n:C.cf.n+1,att:home?t.att:0,fill:t.fill};
  if(C.spon){C.spon.left-=.25;if(C.spon.left<=0){msg('board','انتهى عقد الراعي '+C.spon.n,'اختار راعي جديد من النادي.');C.spon=null}}
  var o=byId[fx&&fx.opp];
  if(Math.random()<.6){
    if(win)msg('fans','الجماهير فرحانة','فوز '+ug+' - '+og+(o?' على '+cname(o):'')+'. الجمهور مبسوط، كمّل.');
    else if(!dr&&C.stad.tp===2&&Math.random()<.6)msg('fans','شكاوي من سعر التذاكر','الجماهير شايفة الأسعار عالية والحضور بيقل بعد الخسارة.');
    else if(!dr)msg('fans','الجماهير غاضبة','خسارة '+ug+' - '+og+'. الجمهور مستني رد فعل.');
  }
  if(C.budget<0)msg('board','تحذير مالي','الرصيد بالسالب. بيع لاعب أو خفّض المصاريف.');
  if(wageBill()>TIERP.wc[tierOf()])msg('board','الرواتب فوق السقف','فاتورة الرواتب أعلى من السقف المسموح. الإدارة مش مرتاحة.');
  /* fitness and training */
  var xi=xiOf(),ids={};xi.forEach(function(p){if(p)ids[p.id]=1});
  C.sq.forEach(function(p){
    var f=p.fit==null?100:p.fit;f+=ids[p.id]?-(6+Math.random()*8):6;p.fit=clamp(Math.round(f),30,100);
  });
  trainStep();
  checkAch();
}
var TRG={tech:['CM','CDM','LW','RW'],phys:null,def:['CB','LB','RB','GK'],att:['ST','LW','RW'],youth:null};
function trainStep(){
  var g=TRG[C.train],fl=1+.3*(C.fac.tr-1);
  C.sq.forEach(function(p){
    var base=p.age<24?.03:p.age<30?.015:.005,f=1;
    if(C.train==='phys')f=.6;else if(C.train==='youth'){f=p.age<=21?1.8:.2}else if(g&&g.indexOf(p.pos)>=0)f=1.4;else f=.3;
    if(Math.random()<base*f*fl&&p.r<92){p.r++;p.gain=(p.gain||0)+1;p.v=Math.round(p.v*1.04)+1}
  });
}
function academy(){
  var L=C.fac.ac,n=L>=3?2:1;
  for(var i=0;i<n;i++){if(C.sq.length>=32)break;var r=Math.random,q=mkPl(r,pick(r,PLAN),TMEAN[tierOf()]-8+L*2,16+Math.floor(r()*2));q.acad=1;C.sq.push(q);msg('board','الأكاديمية طلّعت موهبة',q.n+' ('+q.pos+') '+q.r+' - لاعب ناشئ مولّد (مش حقيقي).')}
}
var ACH=[['w1','أول فوز',function(){return C.log.some(function(l){return l.ug>l.og})}],['w10','10 انتصارات',function(){return C.log.filter(function(l){return l.ug>l.og}).length>=10}],['w25','25 انتصار',function(){return wins()>=25}],['s1','موسم كامل',function(){return C.hist.length>=1}],['s3','3 مواسم',function(){return C.hist.length>=3}],['pr','صعود درجة',function(){return C.hist.some(function(x){return x.promoted})}],['cup','بطل كأس مصر',function(){return C.hist.some(function(x){return x.cup})}],['l5','المستوى 5',function(){return lvl()>=5}],['sp','أول راعي',function(){return !!C.spon||C.ach.sp}]];
function wins(){return (C.ach.w||0)+C.log.filter(function(l){return l.ug>l.og}).length}
function checkAch(){ACH.forEach(function(a){if(!C.ach[a[0]]&&a[2]()){C.ach[a[0]]=1;msg('board','إنجاز جديد: '+a[1],'اتسجّل في مسيرتك.')}})}
/* top bar and nav */
function topbar(){
  var el=$('top');if(!C){el.style.display='none';return}
  el.style.display='flex';
  var u=unread();
  el.innerHTML='<div class="av">'+esc((C.cname||'م').charAt(0))+'</div><div class="who"><b>'+esc(C.cname)+'</b><span class="muted">'+esc(cname(byId[C.club]))+'</span></div><div class="lv"><span>مستوى '+lvl()+'</span><i><u style="width:'+lvlPct()+'%"></u></i></div><div class="tr">💰 '+fmt(C.budget)+'</div><button class="bell" data-act="inbox">🔔'+(u?'<em>'+u+'</em>':'')+'</button>';
}
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,',')+' ألف'}
function nav(){
  var el=$('nav');if(!C){el.style.display='none';topbar();return}
  el.style.display='flex';
  el.innerHTML=TABS.map(function(s){return '<button data-k="'+s[0]+'" class="'+(s[0]===tab?'on':'')+'"><span class="ic">'+s[1]+'</span>'+s[2]+'</button>'}).join('');
  el.querySelectorAll('button').forEach(function(b){b.onclick=function(){tab=b.dataset.k;sub=null;render();$('main').scrollTop=0}});
  topbar();
}
function backBar(t){return '<div class="row" style="margin-bottom:8px"><button class="btn s" data-act="subback">رجوع</button><h2 style="margin:0">'+t+'</h2></div>'}
function homeView2(){
  var d=C.div[C.club],c=byId[C.club],fx=nextFixture(),t=sortTable(C.G[C.ukey]),pos=t.indexOf(C.club)+1;
  var h='<div class="card hero"><div class="muted">'+TIERN[d.t]+(d.g?' - '+esc(AR.group(d.g)):'')+' - موسم '+C.year+'</div><h2 style="margin:4px 0">'+esc(cname(c))+'</h2><div class="row"><span class="chip">الترتيب '+pos+'/'+t.length+'</span><span class="chip">نقاط '+C.tbl[C.club].pts+'</span><span class="chip">القوة '+Math.round(avgXI(xiOf()))+'</span><span class="chip">الجولة '+Math.min(C.week+1,C.R)+'/'+C.R+'</span></div></div>';
  if(C.phase==='offers')return h+offersView();
  if(windowOpen())h+='<div class="card warn">باب الانتقالات مفتوح '+(C.week===0?'(الصيف)':'(الشتاء)')+'. <button class="btn s" data-act="goto" data-k="transfers">الانتقالات</button></div>';
  if(fx){var o=byId[fx.opp];h+='<div class="card"><b>الماتش الجاي'+(fx.comp?' ('+CN[fx.comp]+')':' (الدوري)')+'</b><div class="vs"><span>'+esc(cname(c))+'</span><b>ضد</b><span>'+(fx.home?'':'(بره) ')+esc(cname(o))+'</span></div><div class="muted">قوته '+Math.round(strOf(fx.opp))+' | قوتك '+Math.round(avgXI(xiOf()))+'</div><div class="row" style="margin-top:8px"><button class="btn" data-act="play">ادخل الماتش كمدرب</button><button class="btn s" data-act="sim">محاكاة</button></div></div>'}
  else h+='<div class="card">الجولة دي فاضية ليك.<div class="row"><button class="btn s" data-act="sim">كمّل</button></div></div>';
  var m=(C.inbox||[]).slice(0,3);
  h+='<div class="card"><b>الوارد</b>'+(m.length?m.map(function(x){return '<div class="msg'+(x.r?'':' un')+'"><b>'+esc(x.h)+'</b><div class="muted">'+esc(x.b)+'</div></div>'}).join(''):'<div class="muted">مفيش رسايل.</div>')+'<button class="btn s" data-act="goto" data-k="inbox" style="margin-top:6px">كل الرسايل</button></div>';
  h+='<div class="row"><div class="card">💰 الرصيد <b>'+fmt(C.budget)+'</b></div><div class="card">👤 مستوى <b>'+lvl()+'</b></div></div>';
  return h;
}
function matchesView(){
  var fx=nextFixture(),h='<h2>المباريات</h2>';
  if(fx){var o=byId[fx.opp];h+='<div class="card"><b>الماتش الجاي'+(fx.comp?' ('+CN[fx.comp]+')':' (الدوري)')+'</b><div class="vs"><span>'+esc(cname(byId[C.club]))+'</span><b>ضد</b><span>'+(fx.home?'':'(بره) ')+esc(cname(o))+'</span></div><div class="row" style="margin-top:8px"><button class="btn" data-act="play">ادخل الماتش كمدرب</button><button class="btn s" data-act="sim">محاكاة الماتش</button><button class="btn s" data-act="simseason">محاكاة لحد آخر الموسم</button></div></div>'}
  h+='<div class="card"><b>آخر دخل ماتش</b><div class="muted">تذاكر +'+fmt(C.cf.tk)+' | رعاة +'+fmt(C.cf.sp)+' | رواتب ومصاريف -'+fmt(C.cf.wg)+(C.cf.att?' | حضور '+C.cf.att+' ('+C.cf.fill+'%)':'')+'</div></div>';
  h+='<div class="card list"><b>آخر النتايج</b>'+C.log.slice(-12).reverse().map(function(l){return '<div class="it"><span class="pos">ج'+(l.comp?'🏆':l.w)+'</span><span style="flex:1">'+esc(cname(byId[l.opp]))+'</span><b>'+l.ug+' - '+l.og+'</b></div>'}).join('')+'</div>';
  return h;
}
function leagueView(){
  var h=tableView();
  h+='<div class="card">'+CN.cup+': '+(C.comp.cup.out?'خرجت':C.comp.cup.champ?'انتهت':'دور '+(C.comp.cup.k+1)+'/'+C.comp.cup.rounds)+'<br>'+CN.lc+': '+(C.comp.lc.out?'خرجت':C.comp.lc.champ?'انتهت':'دور '+(C.comp.lc.k+1)+'/'+C.comp.lc.rounds)+'</div>';
  return h;
}
function squadView(){
  var x=xiOf(),h='<h2>التشكيلة '+C.form+'</h2><div class="muted">كل لاعب بيلعب مركزه بس.</div><div class="card list">',S=slots();
  S.forEach(function(pos,i){
    var opts=C.sq.filter(function(p){return p.pos===pos&&!p.inj});
    h+='<div class="it"><span class="pos">'+pos+'</span><button class="btn s" data-card="'+(x[i]?x[i].id:'')+'">ℹ</button><select data-slot="'+i+'" style="flex:1">'+opts.map(function(p){return '<option value="'+p.id+'"'+(x[i]&&x[i].id===p.id?' selected':'')+'>'+esc(p.n)+' ('+p.r+')'+(p.gen?' - مولّد':'')+'</option>'}).join('')+'</select></div>';
  });
  h+='</div><div class="row"><button class="btn s" data-act="best">أفضل تشكيلة</button><span class="muted">المتوسط '+Math.round(avgXI(x))+'</span></div>';
  h+='<div class="card list"><b>الفريق كله ('+C.sq.length+') | فاتورة الرواتب '+fmt(wageBill())+' / سقف '+fmt(TIERP.wc[tierOf()])+'</b>'+C.sq.slice().sort(function(a,b){return b.r-a.r}).map(function(p){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1" class="tap" data-card="'+p.id+'">'+esc(p.n)+' '+tag(p)+(p.acad?'<span class="tag">ناشئ</span>':'')+'<div class="muted">'+p.age+' سنة | لياقة '+(p.fit==null?100:p.fit)+'% | راتب '+wageOf(p)+'</div></span><span class="rt">'+p.r+'</span></div>'}).join('')+'</div>';
  return h;
}
function tacticsView(){
  var h='<h2>الخطة والتكتيك</h2><div class="row" style="margin-bottom:8px">'+[['pitch','الملعب والتشكيل'],['instr','النهج والتعليمات'],['lead','القيادة والكرات الثابتة']].map(function(s){return '<button class="btn s'+(ttab===s[0]?' on':'')+'" data-act="ttab" data-k="'+s[0]+'">'+s[1]+'</button>'}).join('')+'<button class="btn" data-act="best">التشكيل الأفضل</button></div>';
  if(ttab==='pitch'){
    h+='<div class="row" style="margin-bottom:8px">'+Object.keys(FORMS).map(function(f){return '<button class="btn s'+(C.form===f?' on':'')+'" data-act="form" data-f="'+f+'"'+(canForm(f)?'':' disabled')+'>'+f+'</button>'}).join('')+'</div>';
    var x=xiOf(),S=slots(),XY=FXY[C.form]||FXY['4-3-3'];
    h+='<div class="pitch">'+x.map(function(p,i){if(!p)return '<div class="slot" style="left:'+XY[i][0]*100+'%;top:'+XY[i][1]*100+'%"><div class="pc empty">'+S[i]+'</div></div>';var f=p.fit==null?100:p.fit;
      return '<div class="slot" style="left:'+XY[i][0]*100+'%;top:'+XY[i][1]*100+'%" data-card="'+p.id+'"><div class="pc"><b>'+p.r+'</b><small>#'+(p.no||i+1)+'</small>'+(C.cap===p.id?'<em>C</em>':'')+'</div><i>'+esc(p.n.split(' ').slice(-1)[0])+'</i><s class="'+(f<60?'lo':f<80?'mid':'')+'">'+f+'%</s></div>'}).join('')+'</div>';
    h+='<div class="muted" style="margin-top:6px">التشكيل اللي مفيش فيه لاعيبة كفاية في مراكزهم بيتقفل.</div>';
  }else if(ttab==='instr'){
    h+='<div class="card"><b>طريقة اللعب الأساسية</b><div class="row">'+['دفاعي جداً','دفاعي','متوازن','هجومي','هجومي جداً'].map(function(n,i){return '<button class="btn s'+(C.tac.m===i?' on':'')+'" data-act="tac" data-k="m" data-v="'+i+'">'+n+'</button>'}).join('')+'</div></div>';
    h+='<div class="card"><b>الضغط</b><div class="row">'+['واطي','متوسط','عالي'].map(function(n,i){return '<button class="btn s'+(C.tac.p===i?' on':'')+'" data-act="tac" data-k="p" data-v="'+i+'">'+n+'</button>'}).join('')+'</div></div>';
    h+='<div class="card"><b>الإيقاع</b><div class="row">'+['هادي','عادي','سريع'].map(function(n,i){return '<button class="btn s'+(C.tac.t===i?' on':'')+'" data-act="tac" data-k="t" data-v="'+i+'">'+n+'</button>'}).join('')+'</div></div><div class="muted">الإعدادات دي بتبدأ بيها الماتش، وتقدر تغيّرها وانت بتلعب.</div>';
  }else{
    var x=xiOf().filter(Boolean);
    h+='<div class="card"><b>الكابتن</b><select id="capsel" style="width:100%;margin-top:6px">'+x.map(function(p){return '<option value="'+p.id+'"'+(C.cap===p.id?' selected':'')+'>'+esc(p.n)+' ('+p.pos+' '+p.r+')</option>'}).join('')+'</select></div>';
    h+='<div class="card"><b>منفّذ ضربات الجزاء</b><select id="pksel" style="width:100%;margin-top:6px">'+x.filter(function(p){return p.pos!=='GK'}).map(function(p){return '<option value="'+p.id+'"'+(C.pk===p.id?' selected':'')+'>'+esc(p.n)+' ('+p.pos+' '+p.r+')</option>'}).join('')+'</select></div>';
  }
  return h;
}
function canForm(f){var by={};C.sq.forEach(function(p){if(!p.inj)by[p.pos]=(by[p.pos]||0)+1});var need={};FORMS[f].forEach(function(p){need[p]=(need[p]||0)+1});return Object.keys(need).every(function(p){return (by[p]||0)>=need[p]})}
function moreView(){
  if(sub){switch(sub){
    case 'rank':return rankView();case 'transfers':return backBar('الانتقالات')+trView();case 'training':return trainView();case 'club':return clubView();
    case 'career':return backBar('مسيرتي')+careerView2();case 'inbox':return inboxView();case 'news':return backBar('الأخبار والصحافة')+newsView();case 'medical':return backBar('الإصابات')+medView();case 'codes':return backBar('أكواد الهدايا')+codesView();
  }}
  return '<h2>الأقسام الإدارية</h2><div class="grid">'+MORE.map(function(m){var b=m[0]==='inbox'&&unread()?'<em class="bd">'+unread()+'</em>':'';return '<button class="gc" data-act="goto" data-k="'+m[0]+'"><span class="gi">'+m[1]+'</span><span><b>'+m[2]+'</b><small>'+m[3]+'</small></span>'+b+'</button>'}).join('')+'</div>';
}
function rankView(){
  var l=DATA.clubs.map(function(c){return {id:c.id,s:strOf(c.id)}}).sort(function(a,b){return b.s-a.s}),me=l.findIndex(function(x){return x.id===C.club})+1;
  return backBar('التصنيف العالمي')+'<div class="card">ترتيب ناديك: <b>'+me+'</b> من '+l.length+' <span class="tag">تقدير حسب قوة التشكيلة</span></div><div class="card list">'+l.slice(0,40).map(function(x,i){return '<div class="it'+(x.id===C.club?' me':'')+'"><span class="pos">'+(i+1)+'</span><span style="flex:1">'+esc(cname(byId[x.id]))+'</span><span class="rt">'+Math.round(x.s)+'</span></div>'}).join('')+'</div><div class="card muted">تصنيف المدربين مش متاح لأن مفيش بيانات حقيقية لمدربي الأندية دي. هتتضاف لما تتوفر.</div>';
}
function trainView(){
  var opts=[['tech','فني (وسط وأجنحة)'],['phys','بدني (الكل)'],['def','دفاعي'],['att','هجومي'],['youth','تطوير الناشئين']];
  var gains=C.sq.filter(function(p){return p.gain}).sort(function(a,b){return b.gain-a.gain}).slice(0,6);
  return backBar('التدريب')+'<div class="card"><b>تركيز التدريب الحالي</b><div class="row" style="margin-top:6px">'+opts.map(function(o){return '<button class="btn s'+(C.train===o[0]?' on':'')+'" data-act="trainset" data-k="'+o[0]+'">'+o[1]+'</button>'}).join('')+'</div><div class="muted" style="margin-top:6px">التدريب بيزوّد تقييم اللاعيبة بالتدريج (الصغيرين أسرع). مستوى مركز التدريب '+C.fac.tr+'.</div></div><div class="card list"><b>تقرير التطوير</b>'+(gains.length?gains.map(function(p){return '<div class="it"><span class="pos">'+p.pos+'</span><span style="flex:1">'+esc(p.n)+'</span><span class="rt">+'+p.gain+'</span></div>'}).join(''):'<div class="it muted">لسه مفيش تطوير.</div>')+'</div>';
}
function clubView(){
  var t=tierOf(),tk=ticketIncome(),wb=wageBill(),net=Math.round((tk.inc*2+(C.spon?C.spon.amt:0))-wb);
  var h=backBar('النادي والمالية');
  h+='<div class="row"><div class="card">الرصيد<br><b>'+fmt(C.budget)+'</b></div><div class="card">رواتب اللاعيبة<br><b style="color:var(--red)">-'+fmt(wb)+'</b></div><div class="card">السقف<br><b>'+fmt(TIERP.wc[t])+'</b></div><div class="card">الراعي (شهري)<br><b>'+(C.spon?'+'+fmt(C.spon.amt):'مفيش')+'</b></div><div class="card">صافي شهري (تقدير)<br><b>'+(net>=0?'+':'')+fmt(net)+'</b></div></div>';
  h+='<div class="card"><b>الاستاد</b> - مستوى '+C.stad.lvl+' - سعة '+stadCap()+' - حضور متوقع '+tk.att+'<div class="row" style="margin-top:6px"><button class="btn s" data-act="upg" data-k="stad"'+(C.budget>=upCost()&&C.stad.lvl<5?'':' disabled')+'>طوّر الاستاد '+fmt(upCost())+'</button></div><div style="margin-top:8px">سعر التذكرة</div><div class="row">'+['مخفض','عادي','مرتفع'].map(function(n,i){return '<button class="btn s'+(C.stad.tp===i?' on':'')+'" data-act="tprice" data-k="'+i+'">'+n+'</button>'}).join('')+'</div><div class="muted">السعر العالي بيزوّد الدخل بس بيقلل الحضور وبيجيب شكاوي.</div></div>';
  h+='<div class="card"><b>المنشآت</b><div class="row" style="margin-top:6px"><button class="btn s" data-act="upg" data-k="tr"'+(C.budget>=facCost('tr')&&C.fac.tr<5?'':' disabled')+'>مركز التدريب (م'+C.fac.tr+') '+fmt(facCost('tr'))+'</button><button class="btn s" data-act="upg" data-k="ac"'+(C.budget>=facCost('ac')&&C.fac.ac<5?'':' disabled')+'>الأكاديمية (م'+C.fac.ac+') '+fmt(facCost('ac'))+'</button></div><div class="muted">الأكاديمية بتطلّع ناشئين كل موسم (مولّدين، مش حقيقيين).</div></div>';
  h+='<div class="card"><b>الرعاة</b>'+(C.spon?'<div class="muted">'+esc(C.spon.n)+' - '+fmt(C.spon.amt)+' شهرياً - باقي '+Math.ceil(C.spon.left)+' شهر</div>':C.sOff.map(function(o,i){return '<div class="it"><span style="flex:1">'+esc(o.n)+'<div class="muted">'+fmt(o.amt)+' شهرياً لمدة '+o.mon+' شهر</div></span><button class="btn s" data-act="sponsor" data-i="'+i+'">وقّع</button></div>'}).join(''))+'</div>';
  h+='<div class="card"><b>دعم الميزانية من محفظتك الشخصية</b><div class="muted">محفظتك: '+fmt(C.sav)+' (بتزيد براتبك كمدرب)</div><div class="row" style="margin-top:6px">'+[10,25,50].map(function(a){return '<button class="btn s" data-act="donate" data-k="'+a+'"'+(C.sav>=a?'':' disabled')+'>'+a+' ألف</button>'}).join('')+'</div></div>';
  return h;
}
function careerView2(){
  var lic=[[1,'رخصة مبتدئ'],[4,'رخصة B'],[8,'رخصة A'],[12,'رخصة Pro']],l=lvl();
  var h='<div class="card"><b>المستوى '+l+'</b> - خبرة '+C.xp+'<div class="muted">الرخص: '+lic.filter(function(x){return l>=x[0]}).map(function(x){return x[1]}).join(' / ')+(lic.filter(function(x){return l<x[0]})[0]?' | الجاية: '+lic.filter(function(x){return l<x[0]})[0][1]+' عند مستوى '+lic.filter(function(x){return l<x[0]})[0][0]:'')+'</div></div>';
  h+='<div class="card list"><b>الإنجازات</b>'+ACH.map(function(a){return '<div class="it"><span class="pos">'+(C.ach[a[0]]?'✔':'○')+'</span><span style="flex:1">'+a[1]+'</span></div>'}).join('')+'</div>';
  return h+careerView();
}
function inboxView(){
  (C.inbox||[]).forEach(function(m){m.r=1});save();
  var h=backBar('الوارد');
  if(C.phase==='offers')h+=offersView();
  h+='<div class="card list">'+(C.inbox.length?C.inbox.map(function(m){var ic={board:'🏛️',fans:'📣',press:'📰'}[m.k]||'✉️';return '<div class="it"><span class="pos">'+ic+'</span><span style="flex:1"><b>'+esc(m.h)+'</b><div class="muted">'+esc(m.b)+'</div></span></div>'}).join(''):'<div class="it muted">مفيش رسايل.</div>')+'</div>';
  setTimeout(topbar,0);
  return h;
}
function view(){
  if(!C)return startView();
  ensure();
  switch(tab){case 'home':return homeView2();case 'tactics':return tacticsView();case 'squad':return squadView();case 'matches':return matchesView();case 'league':return leagueView();case 'more':return moreView()}
  return '';
}
document.addEventListener('change',function(e){var t=e.target;if(!C)return;
  if(t.id==='capsel'){C.cap=t.value;save();render()}
  if(t.id==='pksel'){C.pk=t.value;save()}
});
document.addEventListener('click',function(e){
  var b=e.target.closest('[data-act]');if(!b||!C)return;var a=b.dataset.act,k=b.dataset.k,v=b.dataset.v;
  if(a==='goto'){if(k==='menu'){location.href='index.html';return}tab='more';sub=k;render();$('main').scrollTop=0}
  else if(a==='inbox'){tab='more';sub='inbox';render()}
  else if(a==='subback'){sub=null;render()}
  else if(a==='ttab'){ttab=k;render()}
  else if(a==='form'){if(canForm(b.dataset.f)){C.form=b.dataset.f;C.xi=null;save();render()}}
  else if(a==='best'){C.xi=null;save();render()}
  else if(a==='tac'){C.tac[k]=+v;save();render()}
  else if(a==='trainset'){C.train=k;save();render()}
  else if(a==='tprice'){C.stad.tp=+k;save();render()}
  else if(a==='upg'){
    if(k==='stad'){var c=upCost();if(C.budget>=c&&C.stad.lvl<5){C.budget-=c;C.stad.lvl++;msg('board','الاستاد اتطوّر','السعة بقت '+stadCap()+'.');save();render()}}
    else{var c2=facCost(k);if(C.budget>=c2&&C.fac[k]<5){C.budget-=c2;C.fac[k]++;msg('board','المنشآت اتطوّرت',(k==='tr'?'مركز التدريب':'الأكاديمية')+' بقى مستوى '+C.fac[k]+'.');save();render()}}
  }
  else if(a==='sponsor'){var o=C.sOff[+b.dataset.i];if(o&&!C.spon){C.spon={n:o.n,amt:o.amt,left:o.mon};C.ach.sp=1;msg('board','عقد رعاية جديد',o.n+' هيدفع '+fmt(o.amt)+' شهرياً.');save();render()}}
  else if(a==='donate'){var d=+k;if(C.sav>=d){C.sav-=d;C.budget+=d;msg('board','شكر من الإدارة','تبرعك بـ'+d+' ألف وصل لخزنة النادي.');save();render()}}
});

function render(){ensure();
  nav();$('main').innerHTML=view();
  if(!C)fillClubs();
  if(C&&tab==='transfers')runSearch();
}
document.addEventListener('input',function(e){var t=e.target;if(t.id==='ts'){TQ.q=t.value;runSearch()}});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.id==='sg')fillClubs();
  if(t.id==='tk'){C.tk=t.value;render()}
  if(t.id==='tpos'){TQ.pos=t.value;runSearch()}
  if(t.id==='tlg'){TQ.lg=t.value;runSearch()}
  if(t.dataset&&t.dataset.slot!==undefined&&C){var x=xiOf().map(function(p){return p&&p.id});x[+t.dataset.slot]=t.value;C.xi=x;save();render()}
});
document.addEventListener('click',function(e){
  var cd=e.target.closest('[data-card]');if(cd){var pp=findPl(cd.dataset.card);if(pp)cardOpen(pp);return}
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act,i=+b.dataset.i;
  if(a==='cclose'){cardClose(true);return}
  if(a==='start'){startCareer($('sc').value);tab='home';render()}
  else if(a==='rand'){var l=DATA.clubs.filter(function(c){return c.tier===4});startCareer(l[Math.floor(Math.random()*l.length)].id);tab='home';render()}
  else if(a==='play')playMatch();
  else if(a==='sim'){quickSim();render()}
  else if(a==='simseason'){var n=0;while(C.phase==='play'&&n++<80)quickSim();tab='career';render()}
  else if(a==='auto'){C.xi=null;save();render()}
  else if(a==='buy'){var p=C.market[i];if(p&&windowOpen()&&C.budget>=p.price){C.budget-=p.price;var q=Object.assign({},p);delete q.price;C.sq.push(q);C.market.splice(i,1);C.news.unshift({h:'صفقة جديدة: '+p.n,b:p.pos+' بمبلغ '+p.price+' ألف'});save();render()}}
  else if(a==='buy2')buySearch(i);
  else if(a==='sell'){var id=b.dataset.id,k=C.sq.findIndex(function(p){return p.id===id});if(k>=0&&windowOpen()&&C.sq.length>20){var pp=C.sq[k];C.budget+=Math.round(pp.v*0.8);C.sq.splice(k,1);C.news.unshift({h:'بيع '+pp.n,b:'اتباع بـ'+Math.round(pp.v*0.8)+' ألف'});save();render()}}
  else if(a==='accept'){var o=C.offers[i];if(o){C.club=o.club;C.budget=o.budget;C.news.unshift({h:'مدرب جديد لـ'+cname(byId[o.club]),b:'قبلت العرض.'});var r=mul(hs(o.club+C.year));C.sq=squadFor(o.club).map(function(p){p.inj=0;return p});newYear();tab='home';render()}}
  else if(a==='stay'){newYear();tab='home';render()}
  else if(a==='redeem'){var code=($('cin').value||'').trim(),t=loadCodes(),f=t.filter(function(x){return String(x.code).toLowerCase()===code.toLowerCase()})[0],m=$('cmsg');
    if(!code)m.textContent='اكتب الكود.';
    else if(!f)m.textContent='الكود غلط.';
    else if(f.once&&(f.used||C.codesUsed.indexOf(f.code)>=0))m.textContent='الكود ده اتستخدم قبل كده.';
    else{C.budget+=(+f.amount||0);if(f.once){C.codesUsed.push(f.code);f.used=true;localStorage.setItem(CODES,JSON.stringify(t))}save();m.textContent='اتضاف '+f.amount+' ألف للرصيد.'}}
  else if(a==='csave'){try{var v=JSON.parse($('ctx').value);if(!Array.isArray(v))throw 0;localStorage.setItem(CODES,JSON.stringify(v));$('cs').textContent='اتحفظ ('+v.length+' كود)'}catch(er){$('cs').textContent='JSON غلط، راجع الشكل.'}}
});
function boot(){
  Promise.all([fetch('data/egypt-clubs.json').then(function(r){return r.json()}),fetch('data/egypt-players-real.json').then(function(r){return r.json()}),AR.load()]).then(function(a){
    DATA.clubs=a[0];DATA.real=a[1];
    DATA.clubs.forEach(function(c){byId[c.id]=c});
    DATA.real.forEach(function(p){(realBy[p.club_id]=realBy[p.club_id]||[]).push(p)});
    load();if(C&&(!C.G||!C.comp))setupSeason();
    consumeResult();render();
  }).catch(function(e){$('main').textContent='مشكلة في تحميل البيانات: '+e.message});
}
window.__c={get:function(){return C},quick:quickSim,end:function(){var n=0;while(C.phase==='play'&&n++<80)quickSim()},accept:function(i){var o=C.offers[i];if(o){C.club=o.club;C.budget=o.budget;C.sq=squadFor(o.club);newYear()}},stay:newYear,groups:function(){return Object.keys(C.G).map(function(k){return [k,C.G[k].length]})},reset:function(){localStorage.removeItem(KEY);C=null;render()}};
boot();
})();
