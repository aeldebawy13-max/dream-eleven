/* Medan Ahlam - coach-style live match. No direct control: tactics, formations, tap-to-sub. */
(function(){
'use strict';
var FORM={
 '4-3-3':[['GK',.04,.5],['LB',.2,.14],['CB',.2,.38],['CB',.2,.62],['RB',.2,.86],['CDM',.38,.5],['CM',.5,.3],['CM',.5,.7],['LW',.74,.14],['ST',.8,.5],['RW',.74,.86]],
 '4-4-2':[['GK',.04,.5],['LB',.2,.14],['CB',.2,.38],['CB',.2,.62],['RB',.2,.86],['CM',.5,.38],['CM',.5,.62],['LW',.58,.12],['RW',.58,.88],['ST',.78,.38],['ST',.78,.62]],
 '4-5-1':[['GK',.04,.5],['LB',.2,.14],['CB',.2,.38],['CB',.2,.62],['RB',.2,.86],['CDM',.4,.5],['CM',.52,.3],['CM',.52,.7],['LW',.62,.12],['RW',.62,.88],['ST',.8,.5]],
 '4-2-3-1':[['GK',.04,.5],['LB',.2,.14],['CB',.2,.38],['CB',.2,.62],['RB',.2,.86],['CDM',.38,.38],['CDM',.38,.62],['CM',.58,.5],['LW',.68,.14],['RW',.68,.86],['ST',.8,.5]],
 '3-5-2':[['GK',.04,.5],['CB',.19,.25],['CB',.19,.5],['CB',.19,.75],['LW',.46,.08],['RW',.46,.92],['CDM',.4,.5],['CM',.52,.32],['CM',.52,.68],['ST',.78,.38],['ST',.78,.62]],
 '5-3-2':[['GK',.04,.5],['LB',.22,.1],['CB',.18,.3],['CB',.18,.5],['CB',.18,.7],['RB',.22,.9],['CM',.45,.3],['CDM',.4,.5],['CM',.45,.7],['ST',.75,.38],['ST',.75,.62]]
};
var FNAMES=Object.keys(FORM);
var MENT=['دفاعي جداً','دفاعي','متوازن','هجومي','هجومي جداً'],PRESS=['ضغط واطي','ضغط متوسط','ضغط عالي'],TEMPO=['هادي','عادي','سريع'];
function clamp(v,a,b){return v<a?a:v>b?b:v}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var R=Math.random;
function pickr(a){return a[Math.floor(R()*a.length)]}

/* ---------- engine ---------- */
function mkTeam(info){
  var sq=info.squad.map(function(p){return {id:p.id,n:p.n,pos:p.pos,r:p.r,age:p.age,inj:p.inj>0,st:Math.min(1,.7+.3*(p.fit==null?100:p.fit)/100),yc:0,out:false,gl:0,sh:0,rate:6}});
  var by={};sq.forEach(function(p){by[p.id]=p});
  var tc=info.tac||{m:1,p:1,t:1};var T={id:info.id,name:info.name,sq:sq,on:[],pk:info.pk,form:FORM[info.form]?info.form:'4-3-3',ment:(tc.v===5?tc.m:[1,2,3][tc.m]),mor:0,focus:0,press:tc.p,tempo:tc.t,subs:0,stat:{xg:0,sh:0,sot:0,co:0,fo:0,yc:0,rc:0,pos:0},bestSlot:null};
  var f=FORM[T.form],used={};
  f.forEach(function(s,i){var p=by[info.xi[i]];if(!p||p.pos!==s[0]||used[p.id])p=null;
    if(!p){sq.forEach(function(q){if(!used[q.id]&&!q.inj&&q.pos===s[0]&&(!p||q.r>p.r))p=q})}
    if(p){used[p.id]=1;p.slot=i;T.on.push(p)}});
  return T;
}
function benchOf(T){return T.sq.filter(function(p){return T.on.indexOf(p)<0&&!p.out&&!p.inj&&!p.used})}
function eff(p){return p.r*(0.72+0.28*p.st)}
function grp(T,ps){var a=0,n=0;T.on.forEach(function(p){if(ps.indexOf(p.pos)>=0){a+=eff(p);n++}});return n?a/n:25}
function power(T){
  var m=(T.ment-2)*.5,k=T.on.length/11,mo=1+(T.mor||0);
  return {att:grp(T,['ST','LW','RW'])*(1+.05*m)*(.6+.4*k)*mo,mid:grp(T,['CM','CDM'])*(1+.025*(T.press-1))*(.6+.4*k)*mo,def:grp(T,['CB','LB','RB','CDM'])*(1-.045*m)*(.6+.4*k)*mo,gk:grp(T,['GK'])};
}
/* plan a formation change: returns {ok,swaps:[{out,in,slot}],on:[]} using own-position rule */
function planForm(T,fname,free){
  var f=FORM[fname],used={},on=[],swaps=[],pool=benchOf(T);
  var cur=T.on.slice();
  f.forEach(function(s,i){
    var p=null;
    cur.forEach(function(q){if(!used[q.id]&&q.pos===s[0]&&(!p||q.r>p.r))p=q});
    if(p){used[p.id]=1;on[i]=p;p.nslot=i}
  });
  var ok=true;
  f.forEach(function(s,i){
    if(on[i])return;
    var b=null;pool.forEach(function(q){if(!used[q.id]&&q.pos===s[0]&&(!b||q.r>b.r))b=q});
    if(!b){ok=false;return}
    used[b.id]=1;on[i]=b;swaps.push({inp:b,slot:i});
  });
  /* if fewer than 11 on pitch (red card), keep only the formation slots we can fill */
  var comp=on.filter(Boolean);
  if(T.on.length<11){ /* ten men: allow, fill what exists, bench not used */
    ok=true;swaps=[];comp.forEach(function(p){if(T.on.indexOf(p)<0)swaps.push({inp:p})});
  }
  var cost=swaps.length;
  return {ok:ok&&(free||T.subs+cost<=5),cost:cost,on:comp,swaps:swaps,slots:on};
}
function applyForm(T,fname,plan){
  var f=FORM[fname];
  T.on.forEach(function(p){if(plan.on.indexOf(p)<0){p.used=true}});
  plan.on.forEach(function(p){p.slot=plan.slots.indexOf(p)});
  T.on=plan.on;T.form=fname;
}
function newMatch(me,opp){
  var S={min:0,half:1,score:[0,0],t:[mkTeam(me),mkTeam(opp)],poss:0,z:.3,ev:[],over:false,sc:[],cards:[],steps:0,lastEv:null,ballY:.5,shotAnim:null,tips:{}};
  S.t[1].ment=2;
  return S;
}
function ev(S,txt,cls,team,ico){var e={m:Math.floor(S.min),txt:txt,cls:cls||'',team:team,ico:ico};S.ev.push(e);S.lastEv=e;return e}
function nm(p){return p.n}
function shooterPick(T){
  var w={ST:3.2,LW:1.9,RW:1.9,CM:.9,CDM:.35,LB:.15,RB:.15,CB:.2,GK:0},tot=0,l=[];
  T.on.forEach(function(p){var x=(w[p.pos]||.1)*Math.pow(eff(p)/60,2.2);tot+=x;l.push([p,x])});
  var r=R()*tot;for(var i=0;i<l.length;i++){r-=l[i][1];if(r<=0)return l[i][0]}
  return l[0][0];
}
function drain(T,sec){
  var rate=(.0022+.0010*T.press+.0008*T.tempo)*sec/60;
  T.on.forEach(function(p){p.st=Math.max(.15,p.st-(p.pos==='GK'?rate*.3:rate))});
}
function goalFor(S,ti,shooter,pen){
  var T=S.t[ti];S.score[ti]++;shooter.gl++;shooter.rate+=1.2;
  S.sc.push({t:ti,n:shooter.n,m:Math.floor(S.min),pen:!!pen});
  var e=ev(S,'هدف! '+shooter.n+' يسجل لـ'+T.name+(pen?' من ضربة جزاء':''),'g',ti,'⚽');
  e.big=true;e.who=shooter.n;
  S.poss=1-ti;S.z=.3;S.pause=1.6;
}
function step(S){
  if(S.over)return;
  var half=.5,A=S.t[S.poss],B=S.t[1-S.poss],pa=power(A),pb=power(B);
  S.steps++;S.min+=half;
  A.stat.pos++;
  drain(S.t[0],30);drain(S.t[1],30);
  S.shotAnim=null;
  var tA=A.tempo-1;
  /* fouls, cards, injuries */
  if(R()<.05*(B.focus?.7:1)){
    var fouler=pickr(B.on.filter(function(p){return p.pos!=='GK'}));
    if(fouler){B.stat.fo++;
      var u=R();
      if(u<.2||(fouler.yc===0&&u<.22)){
        fouler.yc++;
        if(fouler.yc>=2){redCard(S,1-S.poss,fouler,true)}
        else{B.stat.yc++;ev(S,'كارت أصفر لـ'+fouler.n+' ('+B.name+')','y',1-S.poss,'🟨');S.cards.push({n:fouler.n,m:Math.floor(S.min),c:'y',t:1-S.poss})}
      }else if(u>.988){redCard(S,1-S.poss,fouler,false)}
      else if(R()<.4)ev(S,'ضربة حرة لـ'+A.name+' بعد خطأ من '+fouler.n,'',S.poss);
      if(S.z>.8&&R()<.12){penalty(S);return}
      S.fx='foul';
    }
  }
  if(R()<.0007){
    var ip=pickr(S.t[R()<.5?0:1].on.filter(function(p){return p.pos!=='GK'}));
    if(ip){var it=S.t[0].on.indexOf(ip)>=0?0:1;ip.inj=true;ev(S,'إصابة '+ip.n+' ('+S.t[it].name+')','r',it,'🩹');S.injured=S.injured||[];S.injured.push({t:it,p:ip})}
  }
  /* ball loss */
  var loseP=clamp(.20*Math.pow(pb.mid/pa.mid,.75)*(1+.12*(B.press-1))*(1+.08*tA),.06,.5);
  if(R()<loseP){S.poss=1-S.poss;S.z=clamp(1-S.z-.05+R()*.1,.05,.88);S.fx='steal';return}
  /* advance */
  var adv=(.07+R()*.10+.03*tA)*Math.pow(pa.att/pb.def,.3);
  S.z=clamp(S.z+adv,0,.97);
  if(S.z>.72){
    var shotP=.5+.08*((A.ment-2)*.5)+.05*tA;
    if(R()<shotP){shot(S,pa,pb);return}
    S.z-=.05;
  }
  S.fx='move';
}
function redCard(S,ti,p,second){
  var T=S.t[ti];T.stat.rc++;p.out=true;p.red=true;
  T.on=T.on.filter(function(x){return x!==p});
  ev(S,(second?'إنذار تاني وطرد ':'كارت أحمر! طرد ')+p.n+' ('+T.name+')','r',ti,'🟥');S.cards.push({n:p.n,m:Math.floor(S.min),c:'r',t:ti});
  S.pause=1.2;
}
function penalty(S){
  var A=S.t[S.poss],B=S.t[1-S.poss];
  var tk=A.on.filter(function(p){return p.id===A.pk})[0]||A.on.slice().filter(function(p){return p.pos!=='GK'}).sort(function(a,b){return eff(b)-eff(a)})[0];
  ev(S,'ضربة جزاء لـ'+A.name+'!','t',S.poss,'🎯');A.stat.sh++;A.stat.sot++;
  if(R()<clamp(.76+(eff(tk)-grp(B,['GK']))*.004,.55,.9))goalFor(S,S.poss,tk,true);
  else{ev(S,'الحارس بيصد ضربة الجزاء من '+tk.n,'t',1-S.poss,'🧤');S.poss=1-S.poss;S.z=.12;S.fx='save'}
  S.pause=1.2;
}
function shot(S,pa,pb){
  var ti=S.poss,A=S.t[ti],B=S.t[1-ti],sh=shooterPick(A);
  A.stat.sh++;sh.sh++;
  var q=eff(sh);
  S.shotAnim={t:ti};
  var onT=clamp(.37+(q-60)*.003-(pb.def-pa.att)*.0012,.2,.62);
  A.stat.xg+=clamp(onT*(.25+(q-60)*.0025+(pa.att-pb.def)*.0012),.02,.5);
  if(R()>onT){
    /* off target or blocked */
    if(R()<.5){ev(S,'تسديدة من '+sh.n+' بره المرمى','',ti);S.poss=1-ti;S.z=.1;S.fx='miss'}
    else{ev(S,'دفاع '+B.name+' بيحوّل تسديدة '+sh.n+' لركنية','',ti);A.stat.co++;S.z=.8;S.fx='corner'}
    return;
  }
  A.stat.sot++;
  var gk=grp(B,['GK']);
  var pg=clamp(.25+(q-gk)*.0025+(pa.att-pb.def)*.0012,.14,.55);
  if(R()<pg){goalFor(S,ti,sh,false);S.fx='goal';return}
  var g=B.on.filter(function(p){return p.pos==='GK'})[0];if(g)g.rate+=.3;
  ev(S,(g?g.n:'الحارس')+' بيصد تسديدة '+sh.n,'',1-ti,'🧤');
  S.fx='save';
  if(R()<.45){A.stat.co++;S.z=.8}else{S.poss=1-ti;S.z=.1}
}
function aiManage(S){
  var T=S.t[1],me=S.t[0];
  var d=S.score[1]-S.score[0];
  if(S.min>=65){if(d<0)T.ment=3;else if(d>0&&S.min>=78)T.ment=1;else T.ment=2}
  if(S.min>=58&&T.subs<3&&R()<.12){
    var tired=T.on.filter(function(p){return p.pos!=='GK'&&p.st<.62}).sort(function(a,b){return a.st-b.st})[0];
    if(tired){var b=null;benchOf(T).forEach(function(q){if(q.pos===tired.pos&&(!b||q.r>b.r))b=q});if(b)doSub(S,1,tired,b,true)}
  }
}
function doSub(S,ti,outp,inp,quiet){
  var T=S.t[ti],k=T.on.indexOf(outp);if(k<0||T.subs>=5||outp.pos!==inp.pos||inp.out||inp.used)return false;
  inp.slot=outp.slot;T.on[k]=inp;outp.used=true;T.subs++;
  if(!quiet||true)ev(S,'تبديل ('+T.name+'): '+inp.n+' مكان '+outp.n,'t',ti,'🔁');
  return true;
}
function result(S){
  var all=S.t[0].sq.concat(S.t[1].sq).filter(function(p){return p.gl||p.sh}).sort(function(a,b){return b.rate-a.rate});
  return {hg:S.score[0],ag:S.score[1]};
}

if(typeof document==='undefined'){module.exports={newMatch:newMatch,step:step,FORM:FORM,planForm:planForm,aiManage:aiManage};return}

/* ---------- UI ---------- */
var $=function(id){return document.getElementById(id)};
var PK=null;try{PK=JSON.parse(localStorage.getItem('de-live')||'null')}catch(e){}
if(!PK){document.body.innerHTML='<div style="padding:30px;text-align:center">مفيش ماتش جاهز. ارجع لمود المدرب.<br><br><a style="color:#d1b685" href="coach.html">رجوع</a></div>';return}
var S=newMatch(PK.me,PK.opp);
var SPD=+localStorage.getItem('de-lspd')||1,paused=true,pausedByPanel=false,tab='ev',selId=null,started=false,assist=false;
function renderBars(){
  var a=S.t[0].stat,c=S.t[1].stat,tp=(a.pos+c.pos)||1,p0=Math.round(a.pos/tp*100);
  var dom=clamp(Math.round(50+(p0-50)*.8+(a.xg-c.xg)*25),5,95);
  function r(l,x,y,f){var s=(x+y)||1;return '<div class="bs"><span>'+l+'</span><b>'+f(x)+'</b><i><u style="width:'+Math.round(x/s*100)+'%"></u></i><b>'+f(y)+'</b></div>'}
  $('bars').innerHTML=r('استحواذ',p0,100-p0,function(v){return v+'%'})+r('xG',a.xg||.0001,c.xg||.0001,function(v){return v<.01?'0.0':v.toFixed(1)})+
   '<div class="bs"><span>السيطرة</span><i class="dm"><u style="width:'+dom+'%"></u></i><b style="min-width:70px">'+(dom>60?'مسيطرين':dom<40?'ضاغطين علينا':'متوازن')+'</b></div>'+
   '<div class="bs"><span>تبديلات</span><b>'+S.t[0].subs+'/5</b><span style="flex:1;text-align:left">'+(assist?'تبديل تلقائي: شغال':'تبديل تلقائي: مقفول')+'</span></div>';
}
function showAlert(key,txt,why,act){
  if(S.tips[key]||$('alert').style.display==='block')return;S.tips[key]=1;S.alertAct=act;
  $('alert').innerHTML='<b>💡 المدرب المساعد</b><div>'+esc(txt)+'</div><div class="muted">'+esc(why)+'</div><div class="chips" style="margin-top:6px">'+(act?'<button class="chip on" data-al="1">طبّق</button>':'')+'<button class="chip" data-al="0">تجاهل</button></div>';
  $('alert').style.display='block';ev(S,'المساعد: '+txt,'t',0,'💡');
}
function applyForm2(f){var T=S.t[0];var pl=planForm(T,f,false);if(!pl.ok)return false;swapAnnounce(T,pl,f);applyForm(T,f,pl);T.subs+=pl.cost;ev(S,'غيّرت التشكيل لـ'+f,'t',0,'📋');return true}
function checkAlerts(){
  var T=S.t[0],a=T.stat,c=S.t[1].stat,tp=(a.pos+c.pos)||1,p0=a.pos/tp,d=S.score[0]-S.score[1],m=S.min;
  if(m<20||S.over||S.halfBreak)return;
  if(d<0&&m>=60&&T.ment<3){showAlert('chase','نلعب هجومي وضغط عالي','متأخرين '+(-d)+' والوقت بيجري، محتاجين مخاطرة.',function(){T.ment=3;T.press=2;ev(S,'الطريقة: '+MENT[3]+' + ضغط عالي','t',0,'📋')});return}
  if(d<0&&m>=65&&T.form!=='4-3-3'&&FORM['4-3-3']&&planForm(T,'4-3-3',false).ok){showAlert('f433','نرجع لتشكيل 4-3-3','فيه ٣ مهاجمين، ده بيزوّد الخطورة وإحنا محتاجين هدف.',function(){applyForm2('4-3-3')});return}
  if(d>0&&m>=78&&T.ment>1){showAlert('hold','نهدّي اللعب ونقفل الماتش','متقدمين، الأحسن نحافظ على النتيجة ونوفّر الجهد.',function(){T.ment=1;T.press=0;ev(S,'الطريقة: '+MENT[1]+' + ضغط واطي','t',0,'📋')});return}
  if(d>0&&m>=75&&T.form!=='4-5-1'&&FORM['4-5-1']&&planForm(T,'4-5-1',false).ok){showAlert('f451','نقفل بتشكيل 4-5-1','وسط أكتر بيصعّب على الخصم. بس ممكن يكلّف تبديل.',function(){applyForm2('4-5-1')});return}
  if(m>=30&&p0<.4&&T.press<2){showAlert('press','نرفع الضغط','الاستحواذ عند '+Math.round(p0*100)+'% بس، الضغط بيرجّع الكورة أسرع.',function(){T.press=2;ev(S,PRESS[2],'t',0,'📋')});return}
  if(m>=35&&c.xg-a.xg>1&&d>=0&&T.ment>1){showAlert('xg','نحمي الدفاع','الخصم عنده فرص أخطر مننا (xG '+c.xg.toFixed(1)+' ضد '+a.xg.toFixed(1)+')، نخلي الطريقة دفاعي.',function(){T.ment=1;ev(S,'الطريقة: '+MENT[1],'t',0,'📋')})}
}
var cv=$('cv'),cx=cv.getContext('2d'),DPR=Math.min(2,window.devicePixelRatio||1);
$('n0').textContent=S.t[0].name;$('n1').textContent=S.t[1].name;
/* sound */
var SND=localStorage.getItem('de-vox')!=='0',FRON=localStorage.getItem('de-friend')!=='0',vEl=null,vBusy=0,vLast='',ambT=14,CR=null;
var FRD={real1:4.4,real2:4.7,real3:2.7,fr_play:1.9,fr_rodgoal:4.8,fr_hit:4.55,fr_matador:3.4};
var FRP={goal:['real1','fr_hit','fr_matador'],fullwin:['real2','real3','fr_matador'],fulldraw:['real2','real3'],fullloss:['real3'],amb:['real1','real2','real3','fr_play','fr_hit','fr_matador']};
var VOX={kickoff:3,goal:6,save:4,near:3,redcard:3,foul:2,penalty:2,halftime:3,fullwin:2,fulldraw:2,fullloss:2};
var FRok=false;fetch('audio/real1.mp3',{method:'HEAD'}).then(function(r){FRok=r.ok}).catch(function(){});
function playFile(f,dur){if(!SND)return false;try{if(vEl)vEl.pause();vEl=new Audio('audio/'+f+'.mp3');vBusy=Date.now()+dur*1000+400;vEl.onerror=function(){vBusy=0};var p=vEl.play();if(p&&p.catch)p.catch(function(){vBusy=0});return true}catch(e){return false}}
function frPick(k){var l=FRP[k].filter(function(x){return x!==vLast});if(!l.length)l=FRP[k];return pickr(l)}
function playFr(n){vLast=n;return FRok&&playFile(n,FRD[n]||4)}
function vox(k,force){
  if(!SND||!VOX[k])return;
  if(FRON&&FRP[k]&&(k!=='goal'||R()<.7)&&playFr(frPick(k)))return;
  if(vBusy>Date.now()&&!force)return;
  var n=1+Math.floor(R()*VOX[k]);playFile(k+n,3.2);
}
function crowd(){if(!SND||CR)return;try{CR=new Audio('audio/crowd.ogg');CR.loop=true;CR.volume=.14;var p=CR.play();if(p&&p.catch)p.catch(function(){CR=null})}catch(e){CR=null}}
function btn(){$('bSnd').textContent=SND?'صوت: شغال':'صوت: مقفول';$('bFr').textContent=FRON?'صوت الصاحب: شغال':'صوت الصاحب: مقفول';$('bFr').classList.toggle('on',FRON)}
$('bSnd').onclick=function(){SND=!SND;try{localStorage.setItem('de-vox',SND?'1':'0')}catch(e){}if(!SND){if(CR){CR.pause();CR=null}if(vEl)vEl.pause()}else crowd();btn()};
$('bFr').onclick=function(){FRON=!FRON;try{localStorage.setItem('de-friend',FRON?'1':'0')}catch(e){}btn()};
btn();
window.addEventListener('pointerdown',crowd);

/* canvas */
var W=0,H=0,PX=0,PY=0,PW=0,PH=0;
function resize(){var r=$('pw').getBoundingClientRect();W=r.width;H=r.height;cv.width=W*DPR;cv.height=H*DPR;cx.setTransform(DPR,0,0,DPR,0,0);
  var asp=105/68,w=W-8,h=w/asp;if(h>H-8){h=H-8;w=h*asp}PW=w;PH=h;PX=(W-w)/2;PY=(H-h)/2}
window.addEventListener('resize',resize);resize();
var ball={x:.5,y:.5,tx:.5,ty:.5};
var disp={};/* id -> {x,y} */
function slotTarget(ti,p){
  var T=S.t[ti],f=FORM[T.form],s=f[p.slot!==undefined?p.slot:0]||f[0];
  var x=ti===0?s[1]:1-s[1],y=ti===0?s[2]:1-s[2];
  var role=s[0]==='GK'?.08:(['CB','LB','RB'].indexOf(s[0])>=0?.55:(s[0]==='CDM'||s[0]==='CM'?.8:1));
  x+=(ball.x-.5)*.3*role+(ti===0?1:-1)*.035*((T.ment-2)*.5)*role;
  y+=(ball.y-.5)*.12*role;
  return [clamp(x,.02,.98),clamp(y,.05,.95)];
}
function tick(dt){
  var A=S.poss,z=S.z;
  var bx=A===0?.06+.88*z:.94-.88*z;
  var t=S.steps*.7;
  ball.tx=bx;ball.ty=clamp(.5+Math.sin(t)*.28+Math.sin(t*2.3)*.1,.1,.9);
  if(S.shotAnim){ball.tx=S.shotAnim.t===0?1:0;ball.ty=.5+(R()-.5)*.12}
  var k=1-Math.pow(.0009,dt);
  ball.x+=(ball.tx-ball.x)*k;ball.y+=(ball.ty-ball.y)*k;
  [0,1].forEach(function(ti){
    var near=null,nd=9;
    S.t[ti].on.forEach(function(p){var tg=slotTarget(ti,p),d=Math.hypot(tg[0]-ball.x,(tg[1]-ball.y)*.65);if(ti===A&&d<nd&&p.pos!=='GK'){nd=d;near=p}});
    S.t[ti].on.forEach(function(p){
      var tg=slotTarget(ti,p),d=disp[p.id]||(disp[p.id]={x:tg[0],y:tg[1]});
      if(p===near){tg=[ball.x-(ti===0?.012:-.012),ball.y]}
      else if(ti!==A){ /* pressing: nearest defender chases */ }
      var kk=1-Math.pow(.02,dt);d.x+=(tg[0]-d.x)*kk;d.y+=(tg[1]-d.y)*kk;
    });
  });
}
function draw(){
  cx.clearRect(0,0,W,H);
  cx.fillStyle='#0f1d19';cx.fillRect(0,0,W,H);
  var i;for(i=0;i<10;i++){cx.fillStyle=i%2?'#3d6b52':'#417258';cx.fillRect(PX+PW*i/10,PY,PW/10+1,PH)}
  cx.strokeStyle='rgba(234,243,236,.55)';cx.lineWidth=1.5;cx.strokeRect(PX,PY,PW,PH);
  cx.beginPath();cx.moveTo(PX+PW/2,PY);cx.lineTo(PX+PW/2,PY+PH);cx.stroke();
  cx.beginPath();cx.arc(PX+PW/2,PY+PH/2,PH*.14,0,7);cx.stroke();
  [0,1].forEach(function(s){var bx=s?PX+PW:PX,d=s?-1:1;
    cx.strokeRect(s?bx-PW*.157:bx,PY+PH*.205,PW*.157,PH*.59);
    cx.strokeRect(s?bx-PW*.052:bx,PY+PH*.37,PW*.052,PH*.26);
    cx.fillStyle='rgba(234,243,236,.25)';cx.fillRect(s?bx:bx-4,PY+PH*.44,4,PH*.12)});
  var col=['#6aa6d8','#d9a35b'],r=Math.max(7,PW*.017);
  [1,0].forEach(function(ti){
    S.t[ti].on.forEach(function(p){
      var d=disp[p.id];if(!d)return;var x=PX+d.x*PW,y=PY+d.y*PH;
      cx.fillStyle='rgba(0,0,0,.25)';cx.beginPath();cx.ellipse(x,y+r*.8,r,r*.45,0,0,7);cx.fill();
      cx.fillStyle=p.pos==='GK'?(ti?'#9bd08a':'#e1d56c'):col[ti];cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
      cx.lineWidth=p.id===selId?3:1.5;cx.strokeStyle=p.id===selId?'#f0d9a0':'rgba(10,24,20,.7)';cx.stroke();
      if(ti===0&&PW>300){cx.fillStyle='#eaf3ec';cx.font='700 '+Math.max(9,PW*.02)+'px sans-serif';cx.textAlign='center';cx.fillText(p.n.split(' ').slice(-1)[0],x,y+r+Math.max(9,PW*.02)+1)}
      if(p.yc===1){cx.fillStyle='#d8c36a';cx.fillRect(x+r*.5,y-r*1.4,4,6)}
    });
  });
  var bx=PX+ball.x*PW,by=PY+ball.y*PH;
  cx.fillStyle='rgba(0,0,0,.3)';cx.beginPath();cx.ellipse(bx,by+4,5,2.4,0,0,7);cx.fill();
  cx.fillStyle='#fff';cx.beginPath();cx.arc(bx,by,4.2,0,7);cx.fill();
}
cv.addEventListener('pointerdown',function(e){
  var rc=cv.getBoundingClientRect(),x=(e.clientX-rc.left-PX)/PW,y=(e.clientY-rc.top-PY)/PH,best=null,bd=.06;
  S.t[0].on.forEach(function(p){var d=disp[p.id];if(!d)return;var dd=Math.hypot(d.x-x,(d.y-y)*.65);if(dd<bd){bd=dd;best=p}});
  if(best){selId=best.id;openPanel('sub');renderBody()}
});

/* panel */
function pausePanel(){if(!paused&&!S.over){paused=true;pausedByPanel=true;pbtn()}}
function openPanel(t){
  tab=t;document.querySelectorAll('#tabs .bt').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});
  if((t==='tac'||t==='sub')&&started)pausePanel();
  if(t==='ev'&&pausedByPanel&&started&&!S.halfBreak){paused=false;pausedByPanel=false;pbtn()}
  renderBody();
}
document.querySelectorAll('#tabs .bt').forEach(function(b){b.onclick=function(){openPanel(b.dataset.t)}});
function pbtn(){$('bPause').textContent=!started?'ابدأ الماتش':(paused?'كمّل':'إيقاف');$('bPause').classList.toggle('on',paused)}
function spbtn(){[1,2,4].forEach(function(n){$('sp'+n).classList.toggle('on',SPD===n)})}
[1,2,4].forEach(function(n){$('sp'+n).onclick=function(){SPD=n;try{localStorage.setItem('de-lspd',n)}catch(e){}spbtn()}});
$('bPause').onclick=function(){
  if(!started){started=true;paused=false;pausedByPanel=false;ev(S,'صافرة البداية','t',0,'📢');vox('kickoff',true);crowd();pbtn();renderBody();return}
  if(S.halfBreak){startSecond();return}
  paused=!paused;pausedByPanel=false;pbtn();if(!paused)openPanel('ev');
};
$('bSkip').onclick=function(){if(!started){started=true;crowd()}paused=false;SPD=99;doSkip=true;pbtn()};
var doSkip=false;
function rowP(p,i){
  var T=S.t[0],yc=p.yc?'🟨':'';
  return '<div class="pr'+(p.id===selId?' sel':'')+'" data-id="'+p.id+'"><span class="ps">'+p.pos+'</span><span class="nm">'+esc(p.n)+' '+yc+(p.gl?'⚽'+p.gl:'')+'</span><span class="rt">'+p.r+'</span><span class="bar"><i style="width:'+Math.round(p.st*100)+'%;background:'+(p.st<.55?'#d49a9a':p.st<.75?'#d8c36a':'#8fc4aa')+'"></i></span></div>';
}
function renderBody(){
  var b=$('body'),T=S.t[0],h='';
  if(tab==='ev'){
    var l=S.ev.slice(-60).reverse();
    h=l.map(function(e){return '<div class="ev '+e.cls+'"><b>'+e.m+"'</b>"+(e.ico||'')+' '+esc(e.txt)+'</div>'}).join('')||'<div class="muted">دوس ابدأ الماتش.</div>';
  }else if(tab==='tac'){
    if(S.halfBreak){h+='<h4>كلام الاستراحة</h4>'+(S.talked?'<div class="muted">'+esc(S.talked)+'</div>':'<div class="chips"><button class="chip" data-talk="1">حمّسهم</button><button class="chip" data-talk="2">اطلب تركيز</button><button class="chip" data-talk="3">هدّي واحتفظ بالكورة</button></div><div class="muted" style="margin-top:4px">حمّسهم: قوة زيادة (ممكن يتوتروا). تركيز: أخطاء أقل. هدّي: ترجّع جزء من اللياقة.</div>')}
    h+='<h4>التشكيل</h4><div class="chips">'+FNAMES.map(function(f){var pl=planForm(T,f,!started||S.min===0||S.halfBreak&&false);var ok=pl.ok||f===T.form;
      return '<button class="chip'+(f===T.form?' on':'')+'" data-f="'+f+'"'+(ok?'':' disabled')+'>'+f+(f!==T.form&&pl.cost?' ('+pl.cost+' تبديل)':'')+'</button>'}).join('')+'</div>';
    h+='<div class="muted" style="margin-top:4px">اللاعب بيلعب مركزه بس. التشكيل اللي محتاج لاعيبة مش موجودين في مراكزهم بيتقفل.</div>';
    h+='<h4>الطريقة</h4><div class="chips">'+MENT.map(function(n,i){return '<button class="chip'+(T.ment===i?' on':'')+'" data-m="'+i+'">'+n+'</button>'}).join('')+'</div>';
    h+='<h4>الضغط</h4><div class="chips">'+PRESS.map(function(n,i){return '<button class="chip'+(T.press===i?' on':'')+'" data-p="'+i+'">'+n+'</button>'}).join('')+'</div>';
    h+='<h4>الإيقاع</h4><div class="chips">'+TEMPO.map(function(n,i){return '<button class="chip'+(T.tempo===i?' on':'')+'" data-t="'+i+'">'+n+'</button>'}).join('')+'</div>';
    h+='<div class="muted" style="margin-top:8px">هجومي وضغط عالي وإيقاع سريع بيزودوا الفرص بس بيتعّبوا اللاعيبة أسرع.</div>';
    h+='<h4>المدرب المساعد</h4><div class="chips"><button class="chip'+(assist?' on':'')+'" data-as="1">'+(assist?'بيبدّل لوحده: شغال':'بيبدّل لوحده: مقفول')+'</button></div><div class="muted" style="margin-top:4px">لما يشتغل بيبدّل المتعبين والمصابين بنفس المركز.</div>';
  }else if(tab==='sub'){
    var sel=null;T.on.forEach(function(p){if(p.id===selId)sel=p});
    h+='<div class="muted">تبديلات: '+T.subs+' من 5 - دوس على لاعب في الملعب وبعدين على بديل بنفس المركز.</div><h4>في الملعب</h4>'+T.on.map(rowP).join('');
    var bn=benchOf(T);
    h+='<h4>البدلاء</h4>'+(bn.length?bn.map(function(p){var dim=!sel||sel.pos!==p.pos||T.subs>=5;return '<div class="pr'+(dim?' dim':'')+'" data-b="'+p.id+'"><span class="ps">'+p.pos+'</span><span class="nm">'+esc(p.n)+'</span><span class="rt">'+p.r+'</span></div>'}).join(''):'<div class="muted">مفيش بدلاء.</div>');
    S.t[0].sq.filter(function(p){return p.inj&&T.on.indexOf(p)<0&&!p.used}).forEach(function(p){});
  }else{
    var a=S.t[0].stat,c=S.t[1].stat,tp=a.pos+c.pos||1;
    function row(l,x,y){var s=(x+y)||1;return '<div class="st"><span>'+l+'</span><b>'+x+'</b><i><u style="width:'+Math.round(x/s*100)+'%"></u></i><b>'+y+'</b></div>'}
    h='<div class="muted" style="text-align:center">'+esc(S.t[0].name)+' | '+esc(S.t[1].name)+'</div>'+row('استحواذ %',Math.round(a.pos/tp*100),100-Math.round(a.pos/tp*100))+row('تسديدات',a.sh,c.sh)+row('على المرمى',a.sot,c.sot)+row('ركنيات',a.co,c.co)+row('أخطاء',a.fo,c.fo)+row('كروت صفرا',a.yc,c.yc)+row('كروت حمرا',a.rc,c.rc);
    var gl=S.sc.map(function(g){return "<div class='ev g'><b>"+g.m+"'</b>⚽ "+esc(g.n)+(g.pen?' (ج)':'')+' - '+esc(S.t[g.t].name)+'</div>'}).join('');
    h+='<h4>الأهداف</h4>'+(gl||'<div class="muted">لسه مفيش.</div>');
  }
  b.innerHTML=h;
}
$('body').addEventListener('click',function(e){
  var T=S.t[0],t=e.target.closest('[data-f],[data-m],[data-p],[data-t],[data-as],[data-id],[data-b],[data-talk]');if(!t)return;
  if(t.dataset.f){var f=t.dataset.f;if(f===T.form)return;var pl=planForm(T,f,!started||S.min===0);if(!pl.ok)return;
    swapAnnounce(T,pl,f);applyForm(T,f,pl);if(started&&S.min>0)T.subs+=pl.cost;ev(S,'غيّرت التشكيل لـ'+f,'t',0,'📋')}
  else if(t.dataset.m!==undefined){T.ment=+t.dataset.m;ev(S,'الطريقة: '+MENT[T.ment],'t',0,'📋')}
  else if(t.dataset.p!==undefined){T.press=+t.dataset.p;ev(S,PRESS[T.press],'t',0,'📋')}
  else if(t.dataset.t!==undefined){T.tempo=+t.dataset.t;ev(S,'الإيقاع: '+TEMPO[T.tempo],'t',0,'📋')}
  else if(t.dataset.talk){
    var tk=+t.dataset.talk,lead=S.score[0]-S.score[1];
    if(tk===1){if(R()<.15){T.mor-=.01;S.talked='حمّستهم بس اللاعيبة اتوترت شوية.'}else{T.mor+=lead>0?.015:.03;S.talked='حمّستهم، الفريق نزل بروح عالية.'}}
    else if(tk===2){T.mor+=.015;T.focus=1;S.talked='طلبت تركيز، الأخطاء هتقل.'}
    else{T.on.forEach(function(p){p.st=Math.min(1,p.st+.08)});T.mor+=.01;S.talked='هدّيتهم ورجّعت جزء من لياقتهم.'}
    ev(S,'كلام الاستراحة: '+S.talked,'t',0,'🗣️')}
  else if(t.dataset.as){assist=!assist}
  else if(t.dataset.id){selId=selId===t.dataset.id?null:t.dataset.id}
  else if(t.dataset.b){
    var o=null;T.on.forEach(function(p){if(p.id===selId)o=p});var inn=null;T.sq.forEach(function(p){if(p.id===t.dataset.b)inn=p});
    if(o&&inn&&doSub(S,0,o,inn)){selId=null;vox('near',false)}
  }
  renderBody();renderBars();
});
document.getElementById('alert').addEventListener('click',function(e){var t=e.target.closest('[data-al]');if(!t)return;if(t.dataset.al==='1'&&S.alertAct){S.alertAct()}S.alertAct=null;$('alert').style.display='none';renderBody();renderBars()});
function swapAnnounce(T,pl,f){pl.swaps.forEach(function(s){ev(S,'نزل '+s.inp.n+' عشان التشكيل الجديد','t',0,'🔁')})}

/* loop */
var acc=0,last=0,bannerT=0;
function banner(txt){var b=$('banner');b.textContent=txt;b.style.display='block';bannerT=2.4}
function stepOnce(){
  var before=S.ev.length;
  step(S);
  /* react to new events */
  for(var i=before;i<S.ev.length;i++){var e=S.ev[i];
    if(e.big){banner('هدف! '+e.who);
      var rod=/رودري|rodri/i.test(e.who||'');
      if(e.team===0&&rod&&FRON&&playFr('fr_rodgoal')){}else vox('goal',true)}
    else if(e.cls==='r'&&e.ico==='🟥')vox('redcard',true);
    else if(e.ico==='🧤'&&R()<.5)vox('save');
    else if(e.cls==='y')vox('foul');
  }
  if(S.fx==='near')vox('near');
  S.fx=null;
  aiManage(S);
  if(Math.floor(S.min*2)%10===0){checkAlerts()}
  renderBars();
  /* injuries for user: auto-handle */
  if(S.injured&&S.injured.length){S.injured.forEach(function(it){
    var T=S.t[it.t],p=it.p,k=T.on.indexOf(p);if(k<0)return;
    if(it.t===1||assist){var b=null;benchOf(T).forEach(function(q){if(q.pos===p.pos&&(!b||q.r>b.r))b=q});if(b)doSub(S,it.t,p,b)}
    else{p.st=Math.min(p.st,.4);ev(S,'اللاعب '+p.n+' مصاب. غيّره من تبديل.','t',0,'⚠️');selId=p.id;openPanel('sub');banner('إصابة '+p.n);paused=true;pausedByPanel=true;pbtn()}
  });S.injured=[]}
  if(assist&&S.min>=55&&S.t[0].subs<5&&Math.floor(S.min*2)%10===0){
    var T0=S.t[0],td=T0.on.filter(function(p){return p.pos!=='GK'&&p.st<.6}).sort(function(a,b){return a.st-b.st})[0];
    if(td){var b2=null;benchOf(T0).forEach(function(q){if(q.pos===td.pos&&(!b2||q.r>b2.r))b2=q});if(b2)doSub(S,0,td,b2)}
  }
  /* assistant tips (once each) */
  var T1=S.t[0];
  if(!assist&&S.min>=55&&!S.tips.tired){var tl=T1.on.filter(function(p){return p.pos!=='GK'&&p.st<.6});if(tl.length>=2){S.tips.tired=1;ev(S,'المدرب المساعد: '+tl[0].n+' و'+tl[1].n+' تعبوا. فكّر في تبديل.','t',0,'💡')}}
  if(S.pause){S.pauseT=S.pause;S.pause=0}
  if(S.min>=45&&S.half===1){S.halfBreak=true;halfTime();return}
  if(S.min>=90){fullTime();return}
}
function halfTime(){
  S.half=2;paused=true;pausedByPanel=false;S.halfBreak=true;
  ev(S,'نهاية الشوط الأول '+S.score[0]+' - '+S.score[1],'t',0,'⏸️');vox('halftime',true);
  banner('نهاية الشوط الأول');doSkip=false;SPD=+localStorage.getItem('de-lspd')||1;
  $('bPause').textContent='ابدأ الشوط التاني';$('bPause').classList.add('on');openPanel('tac');
}
function startSecond(){S.halfBreak=false;paused=false;pausedByPanel=false;S.t[0].on.concat(S.t[1].on).forEach(function(p){p.st=Math.min(1,p.st+.12)});ev(S,'بداية الشوط التاني','t',0,'📢');pbtn();openPanel('ev')}
function endStats(){
  var a=S.t[0].stat,c=S.t[1].stat,tp=(a.pos+c.pos)||1,p0=Math.round(a.pos/tp*100),h='';
  function r(l,x,y){return '<div class="bs"><span>'+l+'</span><b>'+x+'</b><b style="flex:1"></b><b>'+y+'</b></div>'}
  h+=r('استحواذ',p0+'%',(100-p0)+'%')+r('xG',a.xg.toFixed(1),c.xg.toFixed(1))+r('تسديدات',a.sh,c.sh)+r('على المرمى',a.sot,c.sot);
  var d=S.score[0]-S.score[1];
  if(d<0)h+='<div class="msg2">'+(a.xg>c.xg?'خسرنا رغم إن فرصنا كانت أحسن. الحظ مش معانا، كمّل على نفس الطريقة.':'خسارة صعبة. راجع التشكيل والطريقة قبل الماتش الجاي، والجمهور مستني رد فعل.')+'</div>';
  else if(d===0)h+='<div class="msg2">تعادل. '+(a.xg>c.xg+.5?'كنا نستاهل أكتر.':'نقطة مقبولة.')+'</div>';
  else h+='<div class="msg2">فوز تستاهله. اللاعيبة مبسوطة.</div>';
  var f=PK.fin;
  if(f){h+='<h4>إيراد الماتش</h4>'+(f.home?'<div class="bs"><span>تذاكر ('+f.att+' متفرج)</span><b>+'+f.tk+' ألف</b></div>':'<div class="bs"><span>ماتش بره: مفيش إيراد تذاكر</span></div>')+(f.sp?'<div class="bs"><span>الراعي</span><b>+'+f.sp+' ألف</b></div>':'')+'<div class="bs"><span>رواتب ومصاريف</span><b>-'+f.wg+' ألف</b></div><div class="bs"><span>الصافي</span><b>'+((f.home?f.tk:0)+f.sp-f.wg)+' ألف</b></div>'}
  return h;
}
function fullTime(){
  S.over=true;paused=true;doSkip=false;
  ev(S,'نهاية الماتش '+S.score[0]+' - '+S.score[1],'t',0,'🏁');
  var k=S.score[0]>S.score[1]?'fullwin':S.score[0]<S.score[1]?'fullloss':'fulldraw';vox(k,true);
  var lines=[];
  S.sc.forEach(function(g){lines.push('⚽ '+g.n+' '+g.m+"' ("+S.t[g.t].name+')')});
  S.cards.forEach(function(c){lines.push((c.c==='r'?'🟥 ':'🟨 ')+c.n+' '+c.m+"'")});
  var all=S.t[0].sq.concat(S.t[1].sq).sort(function(a,b){return (b.gl*3+b.rate+b.r/100)-(a.gl*3+a.rate+a.r/100)});
  var star=all.filter(function(p){return p.gl||S.t[0].on.indexOf(p)>=0||S.t[1].on.indexOf(p)>=0})[0];
  var res={hg:S.score[0],ag:S.score[1],home:PK.me.id,away:PK.opp.id,used:false,custom:true,live:true,ts:Date.now(),ev:lines,star:star?star.n:'',
    stats:[S.t[0].stat,S.t[1].stat],xg:[+S.t[0].stat.xg.toFixed(2),+S.t[1].stat.xg.toFixed(2)]};
  try{localStorage.setItem('de-result',JSON.stringify(res))}catch(e){}
  var res2=S.score[0]>S.score[1]?'فوز!':S.score[0]<S.score[1]?'خسارة':'تعادل';
  $('endbox').innerHTML='<div>'+res2+'</div><div class="big">\u2066'+S.score[0]+' - '+S.score[1]+'\u2069</div><div>'+esc(S.t[0].name)+' ضد '+esc(S.t[1].name)+'</div>'+(star?'<div class="muted" style="margin-top:6px">نجم الماتش: '+esc(star.n)+'</div>':'')+'<div style="text-align:right;margin:8px 0">'+endStats()+'</div>'+'<div style="text-align:right;margin:10px 0">'+(lines.map(function(l){return '<div class="ev">'+esc(l)+'</div>'}).join('')||'<div class="muted">من غير أهداف أو كروت.</div>')+'</div><button class="bt on" style="padding:12px 26px;font-size:15px" id="bBack">رجوع للمدرب</button>';
  $('end').style.display='flex';$('bBack').onclick=function(){location.href=PK.back||'coach.html'};
  if(CR){CR.pause();CR=null}
}
function frame(ts){
  requestAnimationFrame(frame);
  if(!last)last=ts;var dt=Math.min(.05,(ts-last)/1000);last=ts;
  if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').style.display='none'}
  if(started&&!paused&&!S.over){
    if(S.pauseT>0){S.pauseT-=dt}
    else{
      acc+=dt*(doSkip?200:SPD);
      var guard=0;
      while(acc>=1.2&&!S.over&&!S.halfBreak&&!paused&&guard++<400){acc-=1.2;stepOnce();if(S.pauseT>0)break}
      if(S.halfBreak||paused)acc=0;
    }
    if(FRON&&SND&&!doSkip){ambT-=dt;if(ambT<=0){ambT=20+R()*20;if(vBusy<Date.now())playFr(frPick('amb'))}}
    S.min=Math.min(S.min,90);
    $('mn').textContent=Math.floor(S.min)+"'";$('sc').textContent='\u2066'+S.score[0]+' - '+S.score[1]+'\u2069';
    if((frame.n=(frame.n||0)+1)%20===0&&(tab==='ev'||tab==='stat'||tab==='sub'&&!pausedByPanel))renderBody();
  }
  $('mn').textContent=Math.floor(S.min)+"'";$('sc').textContent='\u2066'+S.score[0]+' - '+S.score[1]+'\u2069';
  tick(dt);draw();
}
/* initial placement */
S.t.forEach(function(T,ti){T.on.forEach(function(p){var tg=slotTarget(ti,p);disp[p.id]={x:tg[0],y:tg[1]}})});
pbtn();spbtn();openPanel('tac');
if(S.ev.length===0)ev(S,'جهّز التشكيل والطريقة وبعدين دوس ابدأ الماتش','t',0,'📋');
requestAnimationFrame(frame);
window.__live={S:S,step:stepOnce,get:function(){return S}};
})();
