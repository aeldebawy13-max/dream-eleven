/* Medan Ahlam (ميدان الأحلام) - 3D match engine (three.js r149, MIT). Original art, no real assets. */
(function(){
'use strict';
var T=window.THREE;
var L=105, W=68, GOALW=7.32, GOALH=2.44;
var $=function(id){return document.getElementById(id)};

/* ---------- quality ---------- */
var Q=+(localStorage.getItem('de-q')||1);
function applyQ(){
  var hi=Q>=2, mid=Q>=1;
  R.setPixelRatio(Math.min(window.devicePixelRatio||1, hi?2:(mid?1.5:1)));
  R.shadowMap.enabled=mid;
  R.shadowMap.type=T.PCFSoftShadowMap;
  if(sun){sun.castShadow=mid; sun.shadow.mapSize.width=sun.shadow.mapSize.height=hi?2048:1024;}
  if(crowd){crowd.visible=true;}
  if(grassTex){grassTex.anisotropy=hi?8:2;}
  try{localStorage.setItem('de-q',Q)}catch(e){}
}
var R=new T.WebGLRenderer({canvas:$('c'),antialias:Q>=1,powerPreference:'high-performance'});
R.outputEncoding=T.sRGBEncoding;
var scene=new T.Scene();
scene.background=new T.Color(0x14202a);
scene.fog=new T.Fog(0x14202a,140,320);
var cam=new T.PerspectiveCamera(42,1,0.5,600);
function resize(){var w=window.innerWidth,h=window.innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
window.addEventListener('resize',resize);

/* ---------- lights ---------- */
var hemi=new T.HemisphereLight(0xdfe9f2,0x2b3a30,0.85); scene.add(hemi);
var sun=new T.DirectionalLight(0xfff2dd,0.95);
sun.position.set(-60,90,-40); sun.castShadow=true;
sun.shadow.camera.left=-70;sun.shadow.camera.right=70;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;
sun.shadow.camera.far=260; sun.shadow.bias=-0.0008;
scene.add(sun); scene.add(sun.target);

/* ---------- pitch texture (drawn once, original art) ---------- */
var grassTex=null;
function pitchTexture(){
  var c=document.createElement('canvas'); c.width=1024; c.height=664;
  var g=c.getContext('2d');
  var cols=['#3d7a54','#36704c'];
  for(var i=0;i<14;i++){g.fillStyle=cols[i%2];g.fillRect(i*c.width/14,0,c.width/14+1,c.height)}
  var sx=c.width/L, sz=c.height/W;
  g.strokeStyle='rgba(240,248,240,.85)'; g.lineWidth=3;
  var m=6;
  function rect(x1,z1,x2,z2){g.strokeRect(x1*sx+m,z1*sz+m,(x2-x1)*sx-m*2,(z2-z1)*sz-m*2)}
  rect(0,0,L,W);
  g.beginPath();g.moveTo(L/2*sx,0);g.lineTo(L/2*sx,c.height);g.stroke();
  g.beginPath();g.arc(L/2*sx,c.height/2,9.15*sx,0,Math.PI*2);g.stroke();
  g.beginPath();g.arc(L/2*sx,c.height/2,2.5*sx,0,Math.PI*2);g.fillStyle='rgba(240,248,240,.9)';g.fill();
  [0,1].forEach(function(side){
    var x0=side?L-16.5:0, x1=side?L:16.5;
    g.strokeRect(Math.min(x0,x1)*sx+m,(W/2-20.16)*sz+m,16.5*sx-m*2,40.32*sz-m*2);
    var x2=side?L-5.5:0, x3=side?L:5.5;
    g.strokeRect(Math.min(x2,x3)*sx+m,(W/2-9.16)*sz+m,5.5*sx-m*2,18.32*sz-m*2);
    var px=side?L-11:11, dir=side?-1:1;
    g.beginPath();g.arc(px*sx,W/2*sz,9.15*sx,dir>0?-Math.PI/2.6:Math.PI-Math.PI/2.6,dir>0?Math.PI/2.6:Math.PI+Math.PI/2.6);g.stroke();
  });
  g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.9)';
  [0,1].forEach(function(side){
    var x=side?L:0; g.beginPath();g.moveTo(x*sx,(W/2-GOALW/2)*sz);g.lineTo(x*sx,(W/2+GOALW/2)*sz);g.stroke();
  });
  var tex=new T.CanvasTexture(c); tex.anisotropy=4; tex.encoding=T.sRGBEncoding;
  return tex;
}

/* ---------- stadium ---------- */
var crowd=null, pitchMesh=null;
function buildStadium(){
  grassTex=pitchTexture();
  var gm=new T.MeshLambertMaterial({map:grassTex});
  pitchMesh=new T.Mesh(new T.PlaneGeometry(L,W),gm);
  pitchMesh.rotation.x=-Math.PI/2; pitchMesh.receiveShadow=true; scene.add(pitchMesh);
  // surrounding ground
  var gnd=new T.Mesh(new T.PlaneGeometry(400,400),new T.MeshLambertMaterial({color:0x24402f}));
  gnd.rotation.x=-Math.PI/2; gnd.position.y=-0.05; scene.add(gnd);
  // stands: four sides, simple tiers with a dark wall
  var wall=new T.MeshLambertMaterial({color:0x2a3a3c});
  var seat=new T.MeshLambertMaterial({color:0x33474a});
  function stand(w,d,x,z,rot){
    var g=new T.Group();
    for(var i=0;i<3;i++){
      var t=new T.Mesh(new T.BoxGeometry(w,1.6,d/3),i%2?seat:wall);
      t.position.set(0,1.6+i*1.6,(-d/2+d/6)+i*(d/3));
      g.add(t);
    }
    g.position.set(x,0,z); g.rotation.y=rot||0; scene.add(g); return g;
  }
  stand(L+26,26,0,-W/2-14,0);
  stand(L+26,26,0,W/2+14,Math.PI);
  stand(W+26,26,-L/2-14,0,Math.PI/2);
  stand(W+26,26,L/2+14,0,-Math.PI/2);
  // crowd dots
  var n=Q>=2?2600:(Q>=1?1400:600);
  var cg=new T.BoxGeometry(0.42,0.55,0.42);
  var cm=new T.MeshLambertMaterial({vertexColors:false});
  crowd=new T.InstancedMesh(cg,cm,n);
  var dummy=new T.Object3D(), col=new T.Color();
  var idx=0;
  var pal=[0xc9d6dd,0x9ab4c4,0xd8b06a,0xb46a5c,0x6f8f7a,0xe2e2e2,0x7a6a9a];
  while(idx<n){
    var side=Math.floor(Math.random()*4), rx,rz,ry;
    if(side===0){rx=(Math.random()-0.5)*(L+20); rz=-W/2-16-Math.random()*10;}
    else if(side===1){rx=(Math.random()-0.5)*(L+20); rz=W/2+16+Math.random()*10;}
    else if(side===2){rx=-L/2-16-Math.random()*10; rz=(Math.random()-0.5)*(W+16);}
    else {rx=L/2+16+Math.random()*10; rz=(Math.random()-0.5)*(W+16);}
    ry=1.6+Math.random()*4.2;
    dummy.position.set(rx,ry,rz); dummy.rotation.set(0,0,0); dummy.updateMatrix();
    crowd.setMatrixAt(idx,dummy.matrix);
    col.setHex(pal[Math.floor(Math.random()*pal.length)]); crowd.setColorAt(idx,col);
    idx++;
  }
  crowd.instanceMatrix.needsUpdate=true; if(crowd.instanceColor)crowd.instanceColor.needsUpdate=true;
  scene.add(crowd);
  // goals
  [1,-1].forEach(function(s){
    var g=new T.Group();
    var mat=new T.MeshLambertMaterial({color:0xf2f6f2});
    var post=new T.CylinderGeometry(0.09,0.09,GOALH,8);
    var p1=new T.Mesh(post,mat); p1.position.set(0,GOALH/2,-GOALW/2);
    var p2=new T.Mesh(post,mat); p2.position.set(0,GOALH/2,GOALW/2);
    var bar=new T.Mesh(new T.CylinderGeometry(0.09,0.09,GOALW,8),mat); bar.rotation.x=Math.PI/2; bar.position.set(0,GOALH,0);
    g.add(p1,p2,bar);
    // net (thin plane with wireframe-ish material)
    var netMat=new T.MeshBasicMaterial({color:0xdfe8df,transparent:true,opacity:0.16,side:T.DoubleSide,wireframe:true});
    var nb=new T.Mesh(new T.PlaneGeometry(GOALW,GOALH,10,6),netMat);
    nb.position.set(s*1.9,GOALH/2,0); nb.rotation.y=Math.PI/2; g.add(nb);
    var nt=new T.Mesh(new T.PlaneGeometry(3.8,GOALW,6,10),netMat);
    nt.rotation.x=-Math.PI/2; nt.position.set(s*1.9,GOALH,0); g.add(nt);
    g.position.x=s*L/2; scene.add(g);
  });
}

/* ---------- player meshes ---------- */
var bodyGeo=new T.CylinderGeometry(0.26,0.2,0.92,10);
var headGeo=new T.SphereGeometry(0.17,10,8);
var legGeo=new T.CylinderGeometry(0.1,0.08,0.72,6);
var armGeo=new T.CylinderGeometry(0.07,0.06,0.62,6);
var ringGeo=new T.RingGeometry(0.42,0.56,18);
function kitMaterials(c1,c2){
  return {shirt:new T.MeshLambertMaterial({color:c1}),shorts:new T.MeshLambertMaterial({color:c2}),
          skin:new T.MeshLambertMaterial({color:0xc99a72}),legs:new T.MeshLambertMaterial({color:0x1f2a2a})};
}
function makePlayerMesh(kit){
  var g=new T.Group();
  var body=new T.Mesh(bodyGeo,kit.shirt); body.position.y=1.12; body.castShadow=true; g.add(body);
  var shorts=new T.Mesh(new T.CylinderGeometry(0.22,0.2,0.34,8),kit.shorts); shorts.position.y=0.62; g.add(shorts);
  var head=new T.Mesh(headGeo,kit.skin); head.position.y=1.72; head.castShadow=true; g.add(head);
  var l1=new T.Mesh(legGeo,kit.legs); l1.position.set(-0.11,0.36,0); g.add(l1);
  var l2=new T.Mesh(legGeo,kit.legs); l2.position.set(0.11,0.36,0); g.add(l2);
  var a1=new T.Mesh(armGeo,kit.shirt); a1.position.set(-0.33,1.15,0); a1.rotation.z=0.18; g.add(a1);
  var a2=new T.Mesh(armGeo,kit.shirt); a2.position.set(0.33,1.15,0); a2.rotation.z=-0.18; g.add(a2);
  var ring=new T.Mesh(ringGeo,new T.MeshBasicMaterial({color:0xd1b685,side:T.DoubleSide,transparent:true,opacity:0.85}));
  ring.rotation.x=-Math.PI/2; ring.position.y=0.03; ring.visible=false; g.add(ring);
  g.userData.ring=ring; g.userData.body=body; g.userData.l1=l1; g.userData.l2=l2;
  return g;
}

/* ---------- ball ---------- */
var ballMesh=null;
var ball={x:0,z:0,y:0.22,vx:0,vy:0,vz:0,owner:null,cool:0};
function buildBall(){
  ballMesh=new T.Mesh(new T.SphereGeometry(0.22,16,12),new T.MeshLambertMaterial({color:0xf4f6f2}));
  ballMesh.castShadow=true; scene.add(ballMesh);
}

/* ---------- match state ---------- */
var G={
  t:0, half:1, paused:false, over:false,
  score:[0,0], players:[], ctrl:0, mode:'play', setpiece:null, msgTimer:0,
  cards:[{},{}], userTeam:0, clockRunning:false,
  stats:{shots:[0,0],onTarget:[0,0],fouls:[0,0],corners:[0,0]},
  home:null, away:null
};
var SLOTS=[['GK',-0.94,0],['LB',-0.6,-0.62],['CB',-0.66,-0.2],['CB',-0.66,0.2],['RB',-0.6,0.62],
           ['CDM',-0.34,0],['CM',-0.2,-0.42],['CM',-0.2,0.42],['LW',0.26,-0.66],['ST',0.36,0],['RW',0.26,0.66]];
var NEED=['GK','LB','CB','CB','RB','CDM','CM','CM','LW','ST','RW'];
var GRP={GK:'G',CB:'D',LB:'D',RB:'D',CDM:'M',CM:'M',CAM:'M',LW:'F',RW:'F',ST:'F'};
function pickXI(squad){
  var pool=squad.slice(), out=[];
  NEED.forEach(function(pos){
    var best=-1;
    pool.forEach(function(p,j){if(p.position===pos&&(best<0||p.overall>pool[best].overall))best=j});
    if(best<0)pool.forEach(function(p,j){if(GRP[p.position]===GRP[pos]&&(best<0||p.overall>pool[best].overall))best=j});
    if(best<0)pool.forEach(function(p,j){if(p.position!=='GK'&&(best<0||p.overall>pool[best].overall))best=j});
    if(best<0)best=0;
    out.push(pool.splice(best,1)[0]);
  });
  return out;
}
function mkPlayer(p,team,i){
  var s=SLOTS[i], sx=(team?1:-1);
  return {
    id:p.id||('x'+team+i), name:(window.AR&&!G.custom?AR.player(p):p.name)||('لاعب '+(i+1)), pos:p.position||'CM',
    team:team, slot:i, gk:(p.position==='GK'),
    base:{x:s[1]*L/2*sx, z:s[2]*W/2*(team?-1:1)},
    x:0,z:0,vx:0,vz:0,
    r:p.overall||65, spd:5.4+((p.pace||60)*0.055),
    sh:(p.shooting||60), pa:(p.passing||60), dr:(p.dribbling||60), df:(p.defending||60), ph:(p.physical||60),
    mesh:null, yaw:0, anim:0, kickT:0
  };
}
function resetPositions(){
  G.players.forEach(function(p){p.x=p.base.x*0.5;p.z=p.base.z*0.5;p.vx=0;p.vz=0});
  ball.owner=null; ball.vx=0; ball.vz=0; ball.vy=0; ball.y=0.22; ball.x=0; ball.z=0;
  var st=G.players.filter(function(p){return p.team===G.userTeam&&p.pos==='ST'})[0];
  G.ctrl=st?G.players.indexOf(st):0;
}

/* ---------- data ---------- */
var DATA={leagues:[],clubs:[],fixtures:[],players:[]};
function loadData(){
  var real=qs().pack!=='fictional';
  function jf(u){return fetch(u).then(function(r){if(!r.ok)throw 0;return r.json()})}
  var pf=real?jf('data/players-real-v3.json').catch(function(){return jf("data/players-real-v2.json")}).catch(function(){return jf('data/players.json')}):jf('data/players.json');
  return Promise.all([fetch('data/leagues.json').then(function(r){return r.json()}),fetch('data/clubs.json').then(function(r){return r.json()}),fetch('data/fixtures.json').then(function(r){return r.json()}),pf]).then(function(a){
    DATA.leagues=a[0];DATA.clubs=a[1];DATA.fixtures=a[2];DATA.players=a[3];
    DATA.real=!!(a[3][0]&&a[3][0].wikidata_qid);
    var y=+qs().season;if(y>2026&&y<=2050&&window.SeasonGenerator){DATA.players=window.SeasonGenerator.generateSeason(DATA.players,y,qs().seed||'de');}
  });
}
function clubById(id){var c=DATA.clubs.filter(function(x){return x.id===id});return c[0]}
function squadOf(id){return DATA.players.filter(function(p){return p.club_id===id})}
function qs(){var o={};location.search.replace(/[?&]([^=&]+)=([^&]*)/g,function(m,k,v){o[k]=decodeURIComponent(v)});return o}

/* ---------- input ---------- */
var inp={x:0,z:0,sprint:false,sprintBtn:false,pass:false,shoot:false,shootHold:0,sw:false};
var keys={};
function bindInput(){
  var stick=$('stick'),knob=$('knob'),active=false,pid=null,cx=0,cy=0,RAD=56;
  function setKnob(dx,dy){knob.style.transform='translate('+dx+'px,'+dy+'px)'}
  function move(e){
    if(!active||e.pointerId!==pid)return;
    var dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
    if(d>RAD){dx=dx/d*RAD;dy=dy/d*RAD}
    setKnob(dx,dy);
    inp.x=dx/RAD; inp.z=dy/RAD;
    var mg=Math.hypot(inp.x,inp.z);if(mg<0.1){inp.x=0;inp.z=0}else{var k2=(mg-0.1)/0.9/mg;inp.x*=k2;inp.z*=k2}
  }
  stick.addEventListener('pointerdown',function(e){
    active=true;pid=e.pointerId;try{stick.setPointerCapture(pid)}catch(err){}
    var r=stick.getBoundingClientRect();cx=r.left+r.width/2;cy=r.top+r.height/2;move(e);
  });
  stick.addEventListener('pointermove',move);
  function end(e){if(e.pointerId!==pid)return;active=false;pid=null;inp.x=0;inp.z=0;setKnob(0,0)}
  stick.addEventListener('pointerup',end); stick.addEventListener('pointercancel',end);
  var padBtns=$('pad').querySelectorAll('button');
  for(var i=0;i<padBtns.length;i++)(function(b){
    var a=b.dataset.a;
    b.addEventListener('pointerdown',function(e){e.preventDefault();b.classList.add('dn');
      if(a==='shoot'){inp.shoot=true;inp.shootHold=0}
      else if(a==='pass')inp.pass=true;
      else if(a==='sprint')inp.sprintBtn=true;
      else if(a==='switch')inp.sw=true;
    });
    var up=function(){b.classList.remove('dn');
      if(a==='shoot')inp.shoot=false; else if(a==='pass')inp.pass=false;
      else if(a==='sprint')inp.sprintBtn=false; else if(a==='switch')inp.sw=false;
    };
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
  })(padBtns[i]);
  window.addEventListener('keydown',function(e){
    keys[e.code]=true;
    if(e.code==='KeyJ')inp.pass=true;
    if(e.code==='KeyK'){inp.shoot=true;inp.shootHold=0}
    if(e.code==='KeyL')inp.sw=true;
  });
  window.addEventListener('keyup',function(e){
    keys[e.code]=false;
    if(e.code==='KeyJ')inp.pass=false;
    if(e.code==='KeyK')inp.shoot=false;
  });
}
function readKeys(){
  var kx=0,kz=0;
  if(keys.KeyA||keys.ArrowLeft)kx-=1;
  if(keys.KeyD||keys.ArrowRight)kx+=1;
  if(keys.KeyW||keys.ArrowUp)kz-=1;
  if(keys.KeyS||keys.ArrowDown)kz+=1;
  if(kx||kz){var d=Math.hypot(kx,kz);inp.x=kx/d;inp.z=kz/d}
  inp.sprint=!!(keys.ShiftLeft||keys.ShiftRight||inp.sprintBtn);
}

/* ---------- difficulty ---------- */
var DIFFS={easy:{n:'سهل',spd:0.74,react:1.6,tackle:0.35,spread:2.2,shootEvery:1.9,foul:0.08,assist:0.3},
           normal:{n:'عادي',spd:0.9,react:3.2,tackle:0.7,spread:1.2,shootEvery:1.3,foul:0.14,assist:0.6},
           hard:{n:'صعب',spd:1.03,react:7,tackle:1,spread:0.8,shootEvery:1.0,foul:0.18,assist:1}};
var DK=(qs().diff||localStorage.getItem('de-diff')||'easy'); if(!DIFFS[DK])DK='easy';
var DF=DIFFS[DK];
var LAG={x:0,z:0,vx:0,vz:0,owner:null,y:0.22};
/* ---------- helpers ---------- */
function dirOf(team){return team===0?1:-1}
function clamp(v,a,b){return v<a?a:(v>b?b:v)}
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
var SX=1; /* screen-right maps to world -x for this camera side */
function teamName(t){var c=t?G.away:G.home;return c?c.short_name:'فريق'}
/* ---------- commentary audio (files optional; missing ones are skipped) ---------- */
var VOX={kickoff:3,goal:6,save:4,near:3,redcard:3,foul:2,penalty:2,halftime:3,fullwin:2,fulldraw:2,fullloss:2},VOXON=localStorage.getItem('de-vox')!=='0',voxLast={},voxEl=null,voxBusy=0;
var FRON=localStorage.getItem('de-friend')!=='0',FRD={real1:4.4,real2:4.7,real3:2.7,fr_play:1.9,fr_rodgoal:4.8,fr_hit:4.55,fr_matador:3.4},FRLAST='';
var FRPOOL={goal:['real1','fr_hit','fr_matador'],fullwin:['real2','real3','fr_matador'],fulldraw:['real2','real3'],fullloss:['real3'],amb:['real1','real2','real3','fr_play','fr_hit','fr_matador']},ambT=12;
function playFriend(nm){
  if(!VOXON||!window.__realClips)return false;
  try{if(voxEl)voxEl.pause();voxEl=new Audio('audio/'+nm+'.mp3');FRLAST=nm;voxBusy=Date.now()+(FRD[nm]||4)*1000+400;voxEl.onerror=function(){voxBusy=0};var pq=voxEl.play();if(pq&&pq.catch)pq.catch(function(){voxBusy=0});return true}catch(e){return false}
}
function friendPick(k){var l=FRPOOL[k].filter(function(x){return x!==FRLAST});if(!l.length)l=FRPOOL[k];return l[Math.floor(Math.random()*l.length)]}
function vox(ev){
  if(!VOXON||!VOX[ev])return;
  if(FRON&&FRPOOL[ev]&&(ev!=='goal'||Math.random()<0.7)&&playFriend(friendPick(ev)))return;
  var now=Date.now();if(voxBusy>now&&ev!=='goal'&&ev!=='redcard')return;
  var n=1+Math.floor(Math.random()*VOX[ev]);if(n===voxLast[ev])n=n%VOX[ev]+1;voxLast[ev]=n;
  try{
    if(voxEl){voxEl.pause()}
    voxEl=new Audio('audio/'+ev+n+'.mp3');voxBusy=now+3500;
    voxEl.onerror=function(){voxBusy=0};
    var pr=voxEl.play();if(pr&&pr.catch)pr.catch(function(){voxBusy=0});
  }catch(e){}
}
fetch('audio/real1.mp3',{method:'HEAD'}).then(function(r){window.__realClips=r.ok}).catch(function(){});
var SCN={};fetch('data/scorer-map.json').then(function(r){return r.ok?r.json():{}}).then(function(j){SCN=j||{}}).catch(function(){});
var CR=null,crBase=0.16,crTgt=0.16,crVol=0.16;
function crowdStart(){if(!VOXON||CR)return;try{CR=new Audio('audio/crowd.ogg');CR.loop=true;CR.volume=crVol;var p=CR.play();if(p&&p.catch)p.catch(function(){CR=null})}catch(e){CR=null}}
function swell(v,ms){crTgt=v;clearTimeout(swell._t);swell._t=setTimeout(function(){crTgt=crBase},ms)}
setInterval(function(){crVol+=(crTgt-crVol)*0.25;if(CR)try{CR.volume=Math.max(0,Math.min(1,crVol))}catch(e){}},100);
window.addEventListener('pointerdown',crowdStart);window.addEventListener('keydown',crowdStart);
function say(txt,ms){var el=$('comm');el.textContent=txt;el.classList.add('on');clearTimeout(say._t);say._t=setTimeout(function(){el.classList.remove('on')},ms||2600)}

/* ---------- possession ---------- */
function nearestToBall(team,skip){
  var best=null,bd=1e9;
  G.players.forEach(function(p){
    if(p.team!==team)return; if(skip&&skip(p))return;
    var d=Math.hypot(p.x-ball.x,p.z-ball.z);
    if(d<bd){bd=d;best=p}
  });
  return best;
}
function giveBall(p){ball.owner=p;ball.lastTouch=p;ball.cool=0.18;ball.vx=0;ball.vz=0;ball.vy=0;ball.y=0.22}

/* ---------- actions ---------- */
function tryPass(p){
  if(!p||ball.owner!==p)return;
  var fx=SX*inp.x, fz=inp.z;
  var dirx=dirOf(p.team), dirz=0;
  if(Math.hypot(inp.x,inp.z)>0.25){dirx=fx;dirz=fz}
  var best=null,bs=-1e9;
  G.players.forEach(function(q){
    if(q.team!==p.team||q===p)return;
    var dx=q.x-p.x,dz=q.z-p.z,d=Math.hypot(dx,dz);
    if(d<2||d>42)return;
    var cos=(dx*dirx+dz*dirz)/(d*Math.hypot(dirx,dirz)||1);
    var score=cos*2.2 - d*0.05 + (q.gk?-1.5:0) + (dirOf(p.team)*dx)/L*1.4;
    if(score>bs){bs=score;best=q}
  });
  if(!best){best=nearestToBall(p.team,function(q){return q===p});if(!best)return}
  var dx=best.x-p.x,dz=best.z-p.z,d=Math.hypot(dx,dz)||1;
  var power=clamp(9+d*0.62,10,30)*(0.85+p.pa/300);
  ball.owner=null; ball.cool=0.22;
  ball.vx=dx/d*power; ball.vz=dz/d*power;
  ball.vy=d>20?5.2:1.2; ball.y=0.35;
  p.kickT=0.18;
}
function tryShoot(p){
  if(!p||ball.owner!==p)return;
  var gx=dirOf(p.team)*L/2, gz=clamp(p.z*0.35,-GOALW/2+0.6,GOALW/2-0.6);
  var dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz)||1;
  var acc=0.55+(p.sh||60)/220;
  var spread=(Math.random()-0.5)*(1.6-acc)*0.9*(p.team===G.userTeam?DF.assist:DF.spread);
  var hold=clamp(inp.shootHold,0,0.6);
  var power=clamp(19+d*0.34+hold*14,20,34);
  ball.owner=null; ball.cool=0.28;
  ball.vx=dx/d*power; ball.vz=dz/d*power+spread*4;
  ball.vy=clamp(1.5+d*0.09+hold*3,2,7);
  ball.y=0.4; p.kickT=0.22;
  G.stats.shots[p.team]++;G.shotAt=Date.now();G.shotTeam=p.team;
  say(p.name+' بيصوّب!',1800);
}
function switchPlayer(){
  var cur=G.players[G.ctrl];
  var best=null,bd=1e9;
  G.players.forEach(function(p,i){
    if(p.team!==G.userTeam||p.gk||i===G.ctrl)return;
    var d=Math.hypot(p.x-ball.x,p.z-ball.z);
    if(d<bd){bd=d;best=i}
  });
  if(best!==null)G.ctrl=best;
}

/* ---------- player update ---------- */
function updatePlayer(p,dt){
  var dir=dirOf(p.team), b=(p.team!==G.userTeam?LAG:ball), own=(ball.owner&&ball.owner.team===p.team);
  var isCtrl=(G.players[G.ctrl]===p)&&!qs().auto;
  var tx,tz,speedMul=1;
  if(isCtrl&&G.mode==='play'){
    var mag=Math.hypot(inp.x,inp.z);
    tx=p.x+(mag>0.05?SX*inp.x*6:0);
    tz=p.z+(mag>0.05?inp.z*6:0);
    speedMul=inp.sprint?1.24:1;
    if(p.gk)speedMul*=0.9;
  } else if(p.gk){
    var gx=dir*L/2-dir*2.4;
    tx=gx; tz=clamp(b.z*0.55,-GOALW/2-1.2,GOALW/2+1.2);
    if(Math.hypot(b.x-gx,b.z-p.z)<16&&!own){tx=b.x-dir*0.6;tz=b.z}
    speedMul=0.85;
  } else {
    var chase=nearestToBall(p.team,function(q){return q.gk});
    var mine=(chase===p);
    if(own){
      tx=p.base.x+(b.x-p.base.x)*0.34+dir*7;
      tz=p.base.z+(b.z-p.base.z)*0.3;
      if(mine&&dist(p,b)<26){tx=b.x-dir*1.2;tz=b.z}
      else if(mine){tx=b.x;tz=b.z}
      speedMul=1;
    } else if(b.owner&&b.owner.team!==p.team){
      if(mine){tx=b.owner.x;tz=b.owner.z;speedMul=1.02}
      else {tx=p.base.x+(b.x-p.base.x)*0.4-dir*2;tz=p.base.z+(b.z-p.base.z)*0.34}
    } else {
      if(mine){tx=b.x+b.vx*0.28;tz=b.z+b.vz*0.28;speedMul=1.05}
      else {tx=p.base.x+(b.x-p.base.x)*0.36;tz=p.base.z+(b.z-p.base.z)*0.3}
    }
    if(p.gk){tx=clamp(tx,-L/2+1,L/2-1)}
  }
  tx=clamp(tx,-L/2+0.8,L/2-0.8); tz=clamp(tz,-W/2+0.8,W/2-0.8);
  var dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
  var maxv=p.spd*speedMul*(p.team!==G.userTeam&&!(G.players[G.ctrl]===p)?DF.spd:1)*(p.kickT>0?0.55:1)*(p===ball.owner?0.96:1);
  var wantx=0,wantz=0;
  if(d>0.35){wantx=dx/d*maxv;wantz=dz/d*maxv}
  var acc=26;
  p.vx+=(wantx-p.vx)*Math.min(1,acc*dt/Math.max(1,maxv*0.6));
  p.vz+=(wantz-p.vz)*Math.min(1,acc*dt/Math.max(1,maxv*0.6));
  p.x+=p.vx*dt; p.z+=p.vz*dt;
  p.x=clamp(p.x,-L/2-1,L/2+1); p.z=clamp(p.z,-W/2-1.5,W/2+1.5);
  var sp=Math.hypot(p.vx,p.vz);
  if(sp>0.4){p.yaw=Math.atan2(p.vx,p.vz)}
  p.anim+=sp*dt*2.4; p.kickT=Math.max(0,p.kickT-dt);
  if(p.mesh){
    p.mesh.position.set(p.x,0,p.z);
    p.mesh.rotation.y=p.yaw;
    var sw=Math.sin(p.anim*3)*Math.min(0.7,sp*0.09);
    p.mesh.userData.l1.rotation.x=sw; p.mesh.userData.l2.rotation.x=-sw;
    p.mesh.userData.ring.visible=(G.players[G.ctrl]===p);
  }
}

/* ---------- ball update ---------- */
function updateBall(dt){
  if(ball.owner){
    var p=ball.owner;
    ball.x=p.x+Math.sin(p.yaw)*0.55; ball.z=p.z+Math.cos(p.yaw)*0.55; ball.y=0.22;
    ball.vx=p.vx; ball.vz=p.vz;
  } else {
    ball.x+=ball.vx*dt; ball.z+=ball.vz*dt;
    ball.y+=ball.vy*dt; ball.vy-=16*dt;
    if(ball.y<0.22){ball.y=0.22;ball.vy=ball.vy<-2?-ball.vy*0.5:0}
    var f=Math.pow(0.22,dt);
    ball.vx*=f; ball.vz*=f;
    if(Math.hypot(ball.vx,ball.vz)<0.35&&ball.y<=0.22){ball.vx=0;ball.vz=0}
  }
  ball.cool=Math.max(0,ball.cool-dt);G.tkCool=Math.max(0,(G.tkCool||0)-dt);
  if(ballMesh){
    ballMesh.position.set(ball.x,ball.y,ball.z);
    var sp=Math.hypot(ball.vx,ball.vz);
    ballMesh.rotation.x+=sp*dt*1.4; ballMesh.rotation.z+=sp*dt*0.9;
  }
  if(!ball.owner&&ball.cool<=0){
    var best=null,bd=1.15;
    G.players.forEach(function(p){
      if(p.kickT>0)return;
      var d=Math.hypot(p.x-ball.x,p.z-ball.z);
      if(ball.y>1.6&&!p.gk)return;
      if(d<bd){bd=d;best=p}
    });
    if(best)giveBall(best);
  }
  if(ball.owner&&G.mode==='play'){
    var o=ball.owner, t=nearestToBall(o.team===0?1:0);
    if(t&&!t.gk&&dist(t,o)<1.25&&t.kickT<=0&&(G.tkCool||0)<=0){G.tkCool=2.5;
      var win=(t.df+Math.random()*40)>(o.dr+o.ph*0.4+Math.random()*40);
      if(t.team!==G.userTeam&&Math.random()>DF.tackle)win=false;
      if(win){giveBall(t);t.kickT=0.25;say(t.name+' بياخد الكورة',1500)}
      else if(Math.random()<DF.foul){foul(t,o)}
    }
  }
}
function foul(tackler,victim){
  G.stats.fouls[tackler.team]++;
  var c=G.cards[tackler.team];
  var n=(c[tackler.id]||0)+1; c[tackler.id]=n;
  var at=Math.hypot(ball.x-dirOf(victim.team)*L/2,ball.z)<20;
  if(at){penalty(victim.team)}
  else {setPiece('freekick',victim.team,ball.x,ball.z)}
  if(n===1)say('كارت أصفر لـ'+tackler.name,2400);
  else {say('كارت أحمر! '+tackler.name+' خارج الملعب',3000);vox('redcard');swell(0.42,4000); tackler.off=true; tackler.mesh.visible=false}
}

/* ---------- set pieces & rules ---------- */
function setPiece(type,team,x,z){
  G.mode='set';
  G.setpiece={type:type,team:team,x:x,z:z,t:type==='goal'?2.4:1.15};
  ball.owner=null; ball.vx=0; ball.vz=0; ball.vy=0; ball.y=0.22;
  ball.x=clamp(x,-L/2+0.4,L/2-0.4); ball.z=clamp(z,-W/2+0.4,W/2-0.4);
  G.players.forEach(function(p){
    if(p.off)return;
    p.x=p.base.x*0.8; p.z=p.base.z*0.8; p.vx=0; p.vz=0;
  });
  if(type==='throwin'){ball.z=clamp(z,-W/2,W/2);ball.x=clamp(x,-L/2+1,L/2-1)}
  if(type==='corner'){
    var side=z>0?1:-1;
    ball.x=team===0?L/2-0.3:-L/2+0.3; ball.z=side*(W/2-0.3);
    G.players.forEach(function(p){if(p.team===team&&!p.gk){p.x=ball.x-dirOf(team)*8-Math.random()*8;p.z=ball.z-side*(4+Math.random()*16)}});
  }
  var names={throwin:'رمية تماس',corner:'كورنر',goalkick:'ركة مرمى',freekick:'فاول',goal:'هدف!',kickoff:'بداية'};
  if(names[type]&&type!=='goal')say(names[type]+' لـ'+teamName(team),2000);
}
function resumeSet(){
  var sp=G.setpiece; G.setpiece=null; G.mode='play';
  var cand=G.players.filter(function(p){return p.team===sp.team&&!p.off&&!p.gk});
  if(sp.type==='goalkick')cand=G.players.filter(function(p){return p.team===sp.team&&p.gk});
  var taker=null,bd=1e9;
  cand.forEach(function(p){var d=Math.hypot(p.x-ball.x,p.z-ball.z);if(d<bd){bd=d;taker=p}});
  if(!taker)taker=nearestToBall(sp.team);
  if(sp.type==='corner'&&taker){taker.x=ball.x-dirOf(sp.team)*0.8;taker.z=ball.z}
  if(taker){giveBall(taker);ball.x=taker.x;ball.z=taker.z;
    if(sp.type==='corner'){setTimeout(function(){if(ball.owner===taker)tryPass(taker)},350)}
  }
  if(G.players[G.ctrl]&&G.players[G.ctrl].team!==sp.team)switchPlayer();
}
function goal(team){
  G.score[team]++;
  var sc=(G.mode==='pen'&&G.setpiece&&G.setpiece.taker)||(ball.lastTouch&&ball.lastTouch.team===team?ball.lastTouch:null);
  say('هدف لـ'+teamName(team)+(sc?' - '+sc.name:'')+'!',4000);swell(0.55,5000);
  if(sc&&FRON&&/رودري|rodri/i.test(sc.name||'')&&playFriend('fr_rodgoal')){}
  else if(sc&&SCN[sc.id]&&VOXON&&!(FRON&&Math.random()<0.5&&playFriend(friendPick('goal')))){
    try{if(voxEl)voxEl.pause();voxEl=new Audio('audio/scorer/'+SCN[sc.id]+'.mp3');voxBusy=Date.now()+4000;voxEl.onerror=function(){voxBusy=0;vox('goal')};var pz=voxEl.play();if(pz&&pz.catch)pz.catch(function(){vox('goal')})}catch(e){vox('goal')}
  }else vox('goal');
  setPiece('goal',team===0?1:0,0,0);
  setTimeout(function(){if(!G.over)setPiece('kickoff',team===0?1:0,0,0)},100);
}
function penalty(team){
  G.mode='pen';
  G.setpiece={type:'pen',team:team,t:1.6};
  ball.owner=null;ball.vx=0;ball.vz=0;ball.vy=0;ball.y=0.22;
  ball.x=dirOf(team)*(L/2-11); ball.z=0;
  var taker=null;
  G.players.forEach(function(p){if(p.team===team&&!p.gk&&(!taker||p.sh>taker.sh))taker=p});
  var gk=G.players.filter(function(p){return p.team!==team&&p.gk})[0];
  if(taker){taker.x=ball.x-dirOf(team)*1.2;taker.z=0}
  if(gk){gk.x=dirOf(team)*(L/2-0.6);gk.z=0}
  say('ضربة جزاء لـ'+teamName(team),3000);vox('penalty');
  G.setpiece.taker=taker; G.setpiece.gk=gk;
}
function resolvePen(){
  var sp=G.setpiece,taker=sp.taker,gk=sp.gk,team=sp.team;
  if(!taker){G.mode='play';G.setpiece=null;return}
  var skill=(taker.sh*0.6+taker.r*0.4)+Math.random()*35;
  var keeper=(gk?(gk.r*0.7+20):40)+Math.random()*35;
  ball.owner=null;ball.cool=0.3;ball.y=0.3;
  var gx=dirOf(team)*L/2;
  if(skill>keeper){
    ball.vx=dirOf(team)*26; ball.vz=(Math.random()-0.5)*3.4; ball.vy=2.4;
    setTimeout(function(){if(!G.over)goal(team)},600);
    say('جووول!',2000);
  } else {
    ball.vx=dirOf(team)*22; ball.vz=(Math.random()-0.5)*8; ball.vy=3.6;
    say('الحارس صدها!',2600);vox('save');
  }
  G.mode='play'; G.setpiece=null; ball.x=dirOf(team)*(L/2-11); ball.z=0;
}
function checkBounds(){
  if(G.mode!=='play')return;
  var last=ball.lastTouch;
  if(Math.abs(ball.z)>W/2+0.15){
    var team=last?(last.team===0?1:0):0;
    setPiece('throwin',team,ball.x,ball.z>0?W/2:-W/2);
    return;
  }
  if(Math.abs(ball.x)>L/2+0.15){
    var side=ball.x>0?0:1;
    if(Math.abs(ball.z)<GOALW/2&&ball.y<GOALH){goal(side);return}
    var attacking=side===0?0:1;
    var recent=G.shotAt&&Date.now()-G.shotAt<3500;
    if(recent){G.shotAt=0;if(last&&last.team!==G.shotTeam){vox('save');swell(0.4,3000)}else{vox('near');swell(0.45,3000)}}
    if(last&&last.team===attacking){
      G.stats.corners[attacking]++;
      setPiece('corner',attacking,ball.x,ball.z);
    } else setPiece('goalkick',side===0?1:0,side===0?L/2-6:-L/2+6,0);
  }
}

/* ---------- camera & hud ---------- */
var camX=0;
function updateCamera(dt){
  var tx=clamp(ball.x*0.88,-L/2+10,L/2-10);
  camX+=(tx-camX)*Math.min(1,dt*2.6);
  cam.position.set(camX*0.92,26,38+camX*0.05);
  cam.lookAt(camX*0.9,1.1,ball.z*0.12);
  sun.position.set(camX-40,80,30); sun.target.position.set(camX,0,0); sun.target.updateMatrixWorld();
}
function hud(){
  var mm=Math.floor(G.t/60), ss=Math.floor(G.t%60);
  $('clock').textContent=(mm<10?'0':'')+mm+':'+(ss<10?'0':'')+ss;
  $('sc').textContent=G.score[0]+' - '+G.score[1];
}

var swT=0;
function autoSwitch(dt){
  if(qs().auto)return;
  swT-=dt;
  var cur=G.players[G.ctrl];
  if(ball.owner&&ball.owner.team===G.userTeam&&!ball.owner.gk&&ball.owner!==cur){G.ctrl=G.players.indexOf(ball.owner);return}
  if(swT>0)return; swT=0.35;
  if(ball.owner&&ball.owner.team===G.userTeam)return;
  var best=-1,bd=1e9;
  G.players.forEach(function(p,i){if(p.team!==G.userTeam||p.gk||p.off)return;var d=Math.hypot(p.x-ball.x,p.z-ball.z);if(d<bd){bd=d;best=i}});
  if(best>=0&&best!==G.ctrl){var dc=Math.hypot(cur.x-ball.x,cur.z-ball.z);if(dc-bd>2.5)G.ctrl=best}
}
function aiActions(dt){
  var o=ball.owner; if(!o||(G.players[G.ctrl]===o&&!qs().auto)||o.off)return;
  o.aiT=(o.aiT===undefined?0.7+Math.random():o.aiT)-dt;
  if(o.aiT>0)return;
  o.aiT=(o.team===G.userTeam?0.9:DF.shootEvery)+Math.random()*1.2;
  var sx=inp.x,sz=inp.z,sh=inp.shootHold; inp.x=0;inp.z=0;inp.shootHold=0.2;
  var gd=Math.hypot(dirOf(o.team)*L/2-o.x,o.z);
  if(!o.gk&&gd<26&&Math.random()<0.75)tryShoot(o);
  else if(o.gk||Math.random()<0.6)tryPass(o);
  inp.x=sx;inp.z=sz;inp.shootHold=sh;
}
function stepSim(dt){
  if(inp.shoot)inp.shootHold=Math.min(0.8,inp.shootHold+dt);
  if(G.mode==='play'){
    G.t+=dt*30;
    if(G.t>=2700&&G.half===1){G.half=2;G.t=2700;halfTime();}
    if(G.t>=5400){finish();}
    var cp=G.players[G.ctrl];
    if(inp.sw){switchPlayer();inp.sw=false}
    if(cp&&!cp.off){
      if(inp.pass){tryPass(cp);inp.pass=false}
      if(!inp.shoot&&inp.shootHold>0.02){tryShoot(cp);inp.shootHold=0}
    } else {inp.pass=false}
    G.players.forEach(function(p){if(!p.off)updatePlayer(p,dt)});
    LAG.x+=(ball.x-LAG.x)*Math.min(1,dt*DF.react); LAG.z+=(ball.z-LAG.z)*Math.min(1,dt*DF.react);
    LAG.vx=ball.vx;LAG.vz=ball.vz;LAG.owner=ball.owner;
    autoSwitch(dt);
    aiActions(dt);
    updateBall(dt);
    checkBounds();
  } else if(G.mode==='set'){
    var sp=G.setpiece; sp.t-=dt;
    G.players.forEach(function(p){if(!p.off)updatePlayer(p,dt*0.5)});
    if(sp.t<=0)resumeSet();
    updateBall(dt);
  } else if(G.mode==='pen'){
    var pp=G.setpiece; pp.t-=dt;
    if(pp.t<=0)resolvePen();
    updateBall(dt);
  }
}
/* ---------- loop ---------- */
var last=0,acc=0;
function loop(ts){
  requestAnimationFrame(loop);
  if(!last)last=ts;
  var dt=Math.min(0.05,(ts-last)/1000); last=ts;
  if(G.paused||G.over){R.render(scene,cam);return}
  readKeys();
  if(FRON&&VOXON&&G.score){ambT-=dt;if(ambT<=0){ambT=20+Math.random()*20;if(voxBusy<Date.now()&&!G.setpiece)playFriend(friendPick('amb'))}}
  var SP=+qs().speed||1; for(var k=0;k<SP&&!G.over;k++)stepSim(dt);
  inp.shootHold=inp.shoot?inp.shootHold:0;
  updateCamera(dt);
  hud();
  R.render(scene,cam);
}
function halfTime(){
  G.mode='set'; G.setpiece={type:'ht',team:1,x:0,z:0,t:2.6};
  say('نهاية الشوط الأول',4000);vox('halftime');swell(0.05,7000);
  setTimeout(function(){
    G.players.forEach(function(p){p.x=p.base.x*0.5;p.z=p.base.z*0.5;p.vx=0;p.vz=0});
    ball.owner=null;ball.x=0;ball.z=0;ball.vx=0;ball.vz=0;
    G.mode='play';
    var k=G.players.filter(function(p){return p.team===1&&p.pos==='ST'})[0];
    if(k){k.x=-0.5;k.z=0;giveBall(k)}
  },2600);
}
function finish(){
  G.over=true;
  var res={hg:G.score[0],ag:G.score[1],home:G.home?G.home.id:'',away:G.away?G.away.id:'',used:false,custom:!!G.custom,ts:Date.now()};
  try{localStorage.setItem('de-result',JSON.stringify(res))}catch(e){}
  crBase=0.05;swell(0.05,1e9);vox(G.score[0]>G.score[1]?'fullwin':G.score[0]<G.score[1]?'fullloss':'fulldraw');
  $('mh').textContent='نهاية الماتش';
  $('mp').textContent=teamName(0)+' '+G.score[0]+' - '+G.score[1]+' '+teamName(1);
  $('mb').textContent='رجوع للقائمة';
  $('mb').onclick=function(){location.href=G.back||'index.html'};
  $('msg').classList.add('on');
}

/* ---------- boot ---------- */
function startMatch(){
  var q=qs();
  var cu=null;if(q.custom){try{cu=JSON.parse(localStorage.getItem('de-custom')||'null')}catch(e){}}
  var home=cu?cu.home:(clubById(q.home)||DATA.clubs.filter(function(c){return c.league_id==='eng.1'})[0]||DATA.clubs[0]);
  var away=cu?cu.away:(clubById(q.away)||DATA.clubs.filter(function(c){return c.id!==home.id})[0]);
  if(!cu&&window.AR){home=Object.assign({},home,{short_name:AR.club(home)});away=Object.assign({},away,{short_name:AR.club(away)})}
  G.home=home; G.away=away; G.custom=!!cu; G.back=cu&&cu.back;
  var hx=pickXI(cu?cu.home.players:squadOf(home.id)), ax=pickXI(cu?cu.away.players:squadOf(away.id));
  var kA=kitMaterials(0x4f7f9a,0x1d2b33), kB=kitMaterials(0xb46a5c,0x2a1e1e);
  G.players=[];
  hx.forEach(function(p,i){var pl=mkPlayer(p,0,i);pl.mesh=makePlayerMesh(kA);scene.add(pl.mesh);G.players.push(pl)});
  ax.forEach(function(p,i){var pl=mkPlayer(p,1,i);pl.mesh=makePlayerMesh(kB);scene.add(pl.mesh);G.players.push(pl)});
  $('hn').textContent=home.short_name; $('an').textContent=away.short_name;
  resetPositions();
  var k=G.players.filter(function(p){return p.team===0&&p.pos==='ST'})[0];
  if(k)giveBall(k);
  G.mode='play';
  $('load').style.display='none';
  say('يلا بينا!',2500);vox('kickoff');crowdStart();swell(0.4,2500);
  requestAnimationFrame(loop);
}
function boot(){
  buildStadium(); buildBall(); bindInput(); resize(); applyQ();
  $('bp').onclick=function(){G.paused=!G.paused;$('bp').textContent=G.paused?'كمّل':'إيقاف'};
  $('bd').textContent='المستوى: '+DF.n;$('bd').onclick=function(){var ks=['easy','normal','hard'];var nk=ks[(ks.indexOf(DK)+1)%3];try{localStorage.setItem('de-diff',nk)}catch(e){}location.href=location.pathname+'?diff='+nk+location.search.replace(/[?&]diff=[^&]*/,'').replace(/^\?/,'&')};
  $('bf').textContent=FRON?'صوت الصاحب: شغال':'صوت الصاحب: مقفول';$('bf').onclick=function(){FRON=!FRON;try{localStorage.setItem('de-friend',FRON?'1':'0')}catch(e){}$('bf').textContent=FRON?'صوت الصاحب: شغال':'صوت الصاحب: مقفول'};
  $('bv').textContent=VOXON?'صوت: شغال':'صوت: مقفول';$('bv').onclick=function(){VOXON=!VOXON;try{localStorage.setItem('de-vox',VOXON?'1':'0')}catch(e){}$('bv').textContent=VOXON?'صوت: شغال':'صوت: مقفول';if(!VOXON&&CR){CR.pause();CR=null}if(VOXON)crowdStart()};
  $('bq').onclick=function(){Q=(Q+1)%3;applyQ();say('الجودة: '+(Q===2?'عالية':Q===1?'متوسطة':'خفيفة'),1800)};
  $('mb').onclick=function(){$('msg').classList.remove('on');G.paused=false};
  (window.AR?AR.load():Promise.resolve()).then(loadData).then(startMatch).catch(function(e){
    $('load').textContent='مشكلة في تحميل البيانات: '+e.message;
  });
}
window.__m={
  G:G,ball:ball,
  get:function(){return {score:G.score,t:G.t,mode:G.mode,players:G.players.length,ctrl:G.ctrl,ball:{x:ball.x,z:ball.z},err:window.__err||null}},
  give:function(i){giveBall(G.players[i])},
  setBall:function(x,z){ball.owner=null;ball.x=x;ball.z=z;ball.vx=0;ball.vz=0},
  pass:function(){tryPass(ball.owner)},
  shoot:function(){tryShoot(ball.owner)},
  ff:function(sec){var n=Math.round(sec/0.033);for(var i=0;i<n;i++){G.t+=0.033*30;G.players.forEach(function(p){if(!p.off)updatePlayer(p,0.033)});updateBall(0.033);if(G.mode==='play')checkBounds();}},
  pos:function(){return G.players.map(function(p){return [p.team,p.pos,Math.round(p.x),Math.round(p.z)]})}
};
window.addEventListener('error',function(e){window.__err=(e.message||'')+' @'+(e.lineno||0)});
boot();
})();
