import * as THREE from 'three';
import './style.css';

// SHADOW CLASH 2.0 — original procedural character prototype.
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b16);
scene.fog = new THREE.FogExp2(0x080b16, 0.018);
const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, .1, 90);
camera.position.set(0, 8.2, 13.5);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.physicallyCorrectLights = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
document.querySelector('#game').prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xa8baff, 0x181322, 2.1));
const sun = new THREE.DirectionalLight(0xffe8d2, 3.1);
sun.position.set(-5, 11, 7); sun.castShadow = true;
sun.shadow.mapSize.set(3072,3072); sun.shadow.camera.left=-12;sun.shadow.camera.right=12;sun.shadow.camera.top=12;sun.shadow.camera.bottom=-12;
sun.shadow.bias=-.00025; scene.add(sun);
const warmKey=new THREE.DirectionalLight(0xffc99a,1.25);warmKey.position.set(4,7,8);scene.add(warmKey);
const rimA = new THREE.PointLight(0x78aaff, 45, 22); rimA.position.set(-6,5,-4); scene.add(rimA);
const rimB = new THREE.PointLight(0xff397f, 42, 22); rimB.position.set(6,5,-3); scene.add(rimB);
const overhead = new THREE.PointLight(0xc5ff4a, 22, 15); overhead.position.set(0,7,2); scene.add(overhead);

function standard(color, metalness=.25, roughness=.42, emissive=0x000000, ei=.25) {
  return new THREE.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:ei});
}
const floor = new THREE.Mesh(new THREE.CircleGeometry(19,100), standard(0x171c2b,.42,.7));
floor.rotation.x=-Math.PI/2; floor.position.y=-.08; floor.receiveShadow=true; scene.add(floor);
const arena = new THREE.Mesh(new THREE.RingGeometry(5.6,5.68,100),new THREE.MeshBasicMaterial({color:0x9ccf4b,transparent:true,opacity:.65}));
arena.rotation.x=-Math.PI/2;arena.position.y=.015;scene.add(arena);
for(let r=7.6;r<12;r+=2.2){const ring=new THREE.Mesh(new THREE.RingGeometry(r-.012,r+.012,100),new THREE.MeshBasicMaterial({color:0x506080,transparent:true,opacity:.22}));ring.rotation.x=-Math.PI/2;ring.position.y=-.02;scene.add(ring);}
const grid=new THREE.GridHelper(34,34,0x53617c,0x263047);grid.position.y=-.055;scene.add(grid);
function pillar(x,z,c){const m=standard(c,.7,.28,c,.35);const o=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,5.7,10),m);o.position.set(x,2.8,z);o.castShadow=true;scene.add(o);const l=new THREE.PointLight(c,8,8);l.position.set(x,4.6,z);scene.add(l);}
[[-9,-6,0x77a7ff],[9,-6,0xff477d],[-9,6,0x263d70],[9,6,0x263d70]].forEach(a=>pillar(...a));
for(let i=0;i<35;i++){const s=new THREE.Mesh(new THREE.SphereGeometry(.018+Math.random()*.035,6,6),new THREE.MeshBasicMaterial({color:i%2?0x9bb6ff:0xc5ff4a,transparent:true,opacity:.4+Math.random()*.4}));s.position.set((Math.random()-.5)*27,Math.random()*7-1,-8-Math.random()*12);scene.add(s);}

// Build detailed stylized humanoids from rounded anatomical forms, layered armor and accessories.
function buildFighter(name, x, palette, isPlayer) {
  const root=new THREE.Group();root.position.set(x,0,isPlayer?1.1:-1.1);scene.add(root);
  const rig=new THREE.Group();root.add(rig);
  const skin=standard(palette.skin,.05,.62), cloth=standard(palette.cloth,.22,.55), armor=standard(palette.armor,.72,.28), dark=standard(0x101522,.55,.34), glow=standard(palette.glow,.4,.22,palette.glow,.8), hair=standard(palette.hair,.12,.48);
  const mesh=(parent,geo,mat,pos,scale,rot)=>{const m=new THREE.Mesh(geo,mat);m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
  const ell=(p,mat,pos,scale)=>mesh(p,new THREE.SphereGeometry(1,24,18),mat,pos,scale);
  const capsule=(p,mat,pos,r,len,scale=[1,1,1])=>mesh(p,new THREE.CapsuleGeometry(r,len,7,14),mat,pos,scale);
  // boots, legs and knee armor
  const legs=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group();leg.position.set(s*.24,1.03,0);rig.add(leg);legs.push(leg);
    capsule(leg,dark,[0,-.32,0],.19,.45,[1,1.15,1]);
    capsule(leg,cloth,[0,-.72,0],.16,.34,[1,1.1,1]);
    ell(leg,armor,[0,-.42,.13],[.22,.2,.12]);
    ell(leg,glow,[0,-.44,.245],[.055,.035,.025]);
    ell(leg,armor,[0,-.98,.12],[.23,.13,.38]);
    ell(leg,dark,[0,-1.04,.28],[.24,.1,.27]);
    // shin guards
    mesh(leg,new THREE.BoxGeometry(.25,.48,.12),armor,[0,-.72,.14],[1,1,1],[.08,0,0]);
  }
  // pelvis, waist belt and torso silhouette
  ell(rig,cloth,[0,1.05,0],[.43,.3,.29]);
  ell(rig,armor,[0,1.18,.015],[.47,.14,.32]);
  mesh(rig,new THREE.TorusGeometry(.43,.035,8,32),glow,[0,1.2,0],[1,1,.75]);
  capsule(rig,cloth,[0,1.64,0],.36,.53,[1.25,1.25,.83]);
  ell(rig,armor,[0,1.85,-.015],[.43,.28,.3]);
  // chest panels and luminous insignia
  ell(rig,armor,[0,1.76,.19],[.33,.32,.18]);
  mesh(rig,new THREE.OctahedronGeometry(.13),glow,[0,1.78,.37],[1,1.3,.45]);
  for(const s of [-1,1]){
    mesh(rig,new THREE.BoxGeometry(.1,.4,.07),glow,[s*.18,1.72,.32],[1,1,1],[0,0,s*-.28]);
  }
  // neck and head
  capsule(rig,skin,[0,2.12,0],.13,.18);
  ell(rig,skin,[0,2.42,.015],[.29,.37,.26]);
  // jaw and nose profile
  ell(rig,skin,[0,2.25,.17],[.21,.17,.16]);
  // eyes, brows and ears
  for(const s of [-1,1]){
    ell(rig,dark,[s*.115,2.47,.244],[.073,.035,.025]);
    ell(rig,glow,[s*.115,2.47,.268],[.032,.019,.012]);
    ell(rig,hair,[s*.31,2.4,0],[.07,.11,.08]);
    mesh(rig,new THREE.ConeGeometry(.055,.19,6),hair,[s*.12,2.73,.0],[1,1,1],[0,0,s*-.35]);
  }
  // layered swept hair spikes
  ell(rig,hair,[0,2.68,-.015],[.31,.19,.29]);
  for(let i=0;i<7;i++){
    const a=(i/6)*Math.PI*.9-.45;
    const spike=mesh(rig,new THREE.ConeGeometry(.09,.38+(i%3)*.06,7),hair,[Math.sin(a)*.22,2.82,-.06+Math.cos(a)*.06]);
    spike.rotation.z=-Math.sin(a)*.75;spike.rotation.x=-.25;
  }
  // Face details: sculpted nose, mouth, brows, cheek planes and eye highlights.
  ell(rig,skin,[0,2.34,.245],[.055,.09,.075]);
  ell(rig,dark,[0,2.205,.245],[.085,.018,.018]);
  for(const side of [-1,1]){
    const brow=mesh(rig,new THREE.CapsuleGeometry(.025,.105,4,8),hair,[side*.115,2.535,.255],[1,1,1],[0,0,side*.12]);
    ell(rig,new THREE.SphereGeometry(.014,10,8),new THREE.MeshBasicMaterial({color:0xffffff}),[side*.115,2.48,.286],[1,1,.6]);
    ell(rig,skin,[side*.285,2.39,.015],[.045,.085,.055]);
  }
  // Layered tailored jacket panels, collar, belt buckle and boot construction.
  for(const side of [-1,1]){
    const coat=mesh(rig,new THREE.BoxGeometry(.16,.48,.075),cloth,[side*.245,1.55,.235],[1,1,1],[0,0,side*.1]);
    mesh(rig,new THREE.BoxGeometry(.08,.32,.035),armor,[side*.245,1.56,.28],[1,1,1],[0,0,side*.1]);
    mesh(rig,new THREE.ConeGeometry(.105,.23,4),armor,[side*.13,2.0,.18],[1,1,1],[Math.PI,0,side*.28]);
    mesh(rig,new THREE.BoxGeometry(.17,.09,.045),glow,[side*.12,1.22,.31]);
  }
  ell(rig,dark,[0,1.19,.31],[.11,.1,.045]);
  // shoulder mantle, arm groups and gauntlets
  const arms=[];
  for(const s of [-1,1]){
    ell(rig,armor,[s*.48,1.91,0],[.25,.22,.28]);
    const shoulder=mesh(rig,new THREE.SphereGeometry(.25,16,12),armor,[s*.52,1.96,-.015],[1.18,.85,1.1]);
    const arm=new THREE.Group();arm.position.set(s*.58,1.82,0);rig.add(arm);arms.push(arm);
    capsule(arm,cloth,[s*.035,-.27,0],.145,.32,[1,1.1,1]);
    ell(arm,armor,[s*.045,-.48,.015],[.17,.18,.17]);
    capsule(arm,skin,[s*.045,-.65,.02],.13,.22);
    ell(arm,armor,[s*.045,-.79,.08],[.19,.15,.19]);
    ell(arm,dark,[s*.045,-.88,.12],[.16,.09,.16]);
    mesh(arm,new THREE.BoxGeometry(.2,.09,.12),glow,[s*.045,-.78,.2]);
    // knuckle plates
    for(let n=0;n<3;n++)ell(arm,glow,[s*.045+(n-1)*.07,-.78,.23],[.035,.035,.025]);
    // shoulder insignia
    ell(rig,glow,[s*.53,2.04,.19],[.09,.05,.025]);
  }
  // scarf/cape-like tails and waist straps
  const scarf=mesh(rig,new THREE.ConeGeometry(.22,.9,5),cloth,[.0,1.35,-.43],[1,1,1],[Math.PI,0,.1]);
  scarf.rotation.x=Math.PI;
  for(const s of [-1,1]){
    mesh(rig,new THREE.BoxGeometry(.09,.55,.07),armor,[s*.31,1.03,-.19],[1,1,1],[0,0,s*.15]);
  }
  // back blade fins and elemental shoulder nodes
  for(const s of [-1,1]){
    mesh(rig,new THREE.ConeGeometry(.11,.56,5),glow,[s*.28,1.95,-.3],[1,1,1],[Math.PI/2,s*.25,s*.25]);
  }
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.72,32),new THREE.MeshBasicMaterial({color:0x02040a,transparent:true,opacity:.45}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;root.add(shadow);
  root.userData={name,rig,arms,legs,health:100,energy:0,stun:0,cooldown:0,attackTime:0,attackKind:'',block:false,walk:0,jump:0,dodge:0,isPlayer,palette,shadow,combo:0};
  return root;
}
const FIGHTERS=[
  {name:'VEX',title:'VOID STRIKER',element:'FIRE',bio:'A relentless close-range fighter who turns heat into explosive pressure.',palette:{skin:0xc88f7b,cloth:0x202a3c,armor:0x38455c,glow:0xc5ff4a,hair:0x101725}},
  {name:'KAIRA',title:'FROST WRAITH',element:'ICE',bio:'A calm counter-fighter who controls space with freezing strikes.',palette:{skin:0xd7a28c,cloth:0x172d43,armor:0x39718a,glow:0x70dfff,hair:0x17223c}},
  {name:'ROOK',title:'STONE TITAN',element:'EARTH',bio:'A powerful brawler built around crushing armor and ground-shaking blows.',palette:{skin:0x9b725d,cloth:0x34271e,armor:0x765238,glow:0xd4b27a,hair:0x241a15}},
  {name:'MIRA',title:'TIDAL GHOST',element:'WATER',bio:'A fast and fluid duelist whose flowing attacks keep opponents guessing.',palette:{skin:0xc98e80,cloth:0x122d3c,armor:0x1b6578,glow:0x25cfff,hair:0x102433}},
  {name:'OSS',title:'MARROW KING',element:'BONE',bio:'A mysterious mid-range specialist who weaponizes spectral bone energy.',palette:{skin:0xb9a08c,cloth:0x29252a,armor:0x554c50,glow:0xe7dfcb,hair:0x171317}}
];
const roster=FIGHTERS.map((f,i)=>buildFighter(f.name,-2.1,{...f.palette},true));
let selectedFighter=0;
let player=roster[0];
roster.forEach((f,i)=>f.visible=i===0);
const enemy=buildFighter('DRAK',2.1,{skin:0x98766c,cloth:0x30131e,armor:0x64243a,glow:0xff4c86,hair:0x160e18},false);
player.rotation.y=0;enemy.rotation.y=Math.PI;

const ELEMENTS=[
  {name:'FIRE',color:0xff5a20,damage:17,range:5.4,kind:'projectile',label:'Ember Fang'},
  {name:'FIRE',color:0xffb52e,damage:23,range:2.5,kind:'burst',label:'Inferno Uppercut'},
  {name:'ICE',color:0x70dfff,damage:16,range:5.2,kind:'projectile',label:'Glacier Shard'},
  {name:'ICE',color:0x9ceeff,damage:21,range:4.0,kind:'wave',label:'Frost Crescent'},
  {name:'EARTH',color:0xb88a52,damage:19,range:3.4,kind:'wave',label:'Faultline Breaker'},
  {name:'EARTH',color:0xd4b27a,damage:24,range:2.6,kind:'burst',label:'Stone Titan Fist'},
  {name:'WATER',color:0x25cfff,damage:16,range:5.0,kind:'projectile',label:'Tidal Spear'},
  {name:'WATER',color:0x56aaff,damage:22,range:4.2,kind:'wave',label:'Maelstrom Arc'},
  {name:'BONE',color:0xe7dfcb,damage:18,range:5.0,kind:'projectile',label:'Marrow Lance'},
  {name:'BONE',color:0xcbbfa9,damage:25,range:3.0,kind:'burst',label:'Ribcage Rupture'}
];
const effects=[];
function particleBurst(position,color,count=22,power=4){for(let i=0;i<count;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.035+Math.random()*.045,7,6),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95}));m.position.copy(position);scene.add(m);effects.push({mesh:m,velocity:new THREE.Vector3((Math.random()-.5)*power,Math.random()*power*.8,(Math.random()-.5)*power),life:.45+Math.random()*.45});}}
function ringBurst(position,color){const m=new THREE.Mesh(new THREE.TorusGeometry(.2,.035,8,36),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.9}));m.position.copy(position);m.rotation.x=Math.PI/2;scene.add(m);effects.push({mesh:m,velocity:new THREE.Vector3(0,1.3,0),life:.6,ring:true});}
function makeElementEffect(attacker,defender,move){
  const start=attacker.position.clone();start.y=1.55;start.z+=attacker===player?-.15:.15;
  const end=defender.position.clone();end.y=1.4;
  const dir=end.clone().sub(start).normalize();
  if(move.kind==='projectile'){
    const group=new THREE.Group();group.position.copy(start);
    const mat=new THREE.MeshBasicMaterial({color:move.color});
    const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.2,1),mat);group.add(orb);
    const core=new THREE.Mesh(new THREE.SphereGeometry(.09,12,10),new THREE.MeshBasicMaterial({color:0xffffff}));group.add(core);
    const trail=new THREE.Mesh(new THREE.ConeGeometry(.12,.65,9),mat);trail.rotation.x=Math.PI/2;trail.position.z=-.35;group.add(trail);
    scene.add(group);effects.push({mesh:group,life:.5,projectile:true,start,end,dir,move,attacker,defender});
  }else{
    const center=attacker.position.clone().lerp(defender.position,.56);center.y=.22;
    if(move.kind==='wave'){
      const geo=new THREE.TorusGeometry(.65,.12,10,40,Math.PI*1.25);
      const wave=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:move.color,transparent:true,opacity:.85,side:THREE.DoubleSide}));
      wave.position.copy(center);wave.rotation.x=Math.PI/2;wave.rotation.z=attacker===player?Math.PI:0;scene.add(wave);
      effects.push({mesh:wave,life:.5,ring:true});
    }else{
      const sphere=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,1),new THREE.MeshBasicMaterial({color:move.color,transparent:true,opacity:.72,wireframe:true}));
      sphere.position.copy(end);sphere.position.y=1.2;scene.add(sphere);effects.push({mesh:sphere,life:.45,burst:true});
    }
    particleBurst(center,move.color,move.kind==='burst'?35:26,5);ringBurst(center,move.color);
  }
}
function log(t){document.querySelector('#combatLog').textContent='COMBAT LOG / '+t.toUpperCase();}
function updateHud(){document.querySelector('#playerName').textContent=player.userData.name;document.querySelector('#playerTitle').textContent=FIGHTERS[selectedFighter].title;document.querySelector('#playerHealth').style.width=player.userData.health+'%';document.querySelector('#enemyHealth').style.width=enemy.userData.health+'%';document.querySelector('#playerEnergy').style.width=player.userData.energy+'%';document.querySelector('#enemyEnergy').style.width=enemy.userData.energy+'%';}
let active=false,paused=false,ended=false,time=99,aiClock=.2,keys={},last=0,shake=0;
function dampAngle(current,target,lambda,dt){const delta=Math.atan2(Math.sin(target-current),Math.cos(target-current));return current+delta*(1-Math.exp(-lambda*dt));}
function finish(win){
  ended=true;active=false;
  const winner=win?player:enemy,loser=win?enemy:player;
  winner.userData.attackKind=win?'special':'';
  winner.userData.attackTime=win?1.8:0;
  winner.userData.block=false;
  loser.userData.stun=2.2;loser.userData.block=false;
  winner.userData.rig.rotation.x=win?-.12:.08;
  loser.userData.rig.rotation.x=.28;
  const result=document.querySelector('#result');result.classList.remove('hidden');
  const t=document.querySelector('#resultTitle');t.textContent=win?`${FIGHTERS[selectedFighter].name} WINS`:'DEFEAT';t.style.color=win?'#c5ff4a':'#ff4d88';
  log(win?`${FIGHTERS[selectedFighter].name} / VICTORY POSE`:'FIGHTER DOWN / DEFEAT');
}
function reset(){player=roster[selectedFighter];roster.forEach((f,i)=>f.visible=i===selectedFighter);for(const f of [player,enemy]){const d=f.userData;d.health=100;d.energy=0;d.stun=0;d.cooldown=0;d.attackTime=0;d.block=false;d.walk=0;d.jump=0;d.dodge=0;f.position.set(d.isPlayer?-2.1:2.1,0,d.isPlayer?1.1:-1.1);}time=99;active=true;paused=false;ended=false;document.querySelector('#timer').textContent='99';document.querySelector('#result').classList.add('hidden');document.querySelector('#intro').classList.add('hidden');document.querySelector('#pauseBtn').textContent='Ⅱ';log('Fight!');updateHud();}
function applyHit(attacker,defender,damage,color,kind){
  const a=attacker.userData,d=defender.userData;if(d.stun>0)return;
  const blocked=d.block;const actual=blocked?Math.max(2,Math.round(damage*.2)):damage;
  d.health=Math.max(0,d.health-actual);d.stun=blocked?.1:.32;d.energy=Math.min(100,d.energy+5);a.energy=Math.min(100,a.energy+(blocked?4:10));
  const pos=defender.position.clone();pos.y=1.35;particleBurst(pos,blocked?0xaac4df:color,blocked?8:24,blocked?2.5:5);ringBurst(pos,blocked?0xaac4df:color);
  shake=blocked?.08:.2;const flash=document.querySelector('#impactFlash');flash.classList.remove('active');void flash.offsetWidth;flash.classList.add('active');
  log(`${attacker.userData.name} ${kind} ${blocked?'GUARDED':'HIT'} / ${actual} DAMAGE`);
  if(d.health<=0)finish(a.isPlayer);
}
function basicAttack(attacker,defender,type){
  const a=attacker.userData;if(a.cooldown>0||a.stun>0)return;
  const kick=type==='kick';a.attackTime=.34;a.attackKind=type;a.cooldown=kick?.62:.38;
  const dist=attacker.position.distanceTo(defender.position);
  if(dist<2.05)applyHit(attacker,defender,kick?13:8,a.isPlayer?0xc5ff4a:0xff4c86,type);
  else log(`${a.name} ${type} / WHIFF`);
}
function elementAttack(index){
  if(!active||paused||ended)return;const a=player.userData,move=ELEMENTS[index];
  if(a.cooldown>0||a.stun>0)return;
  const cost=move.damage>22?30:22;if(a.energy<cost){log(`${move.name} ENERGY LOW`);return;}
  a.energy-=cost;a.cooldown=.72;a.attackTime=.48;a.attackKind='element';
  const dist=player.position.distanceTo(enemy.position);
  makeElementEffect(player,enemy,move);
  if(dist<=move.range && enemy.userData.stun<=0)setTimeout(()=>{if(active&&!ended)applyHit(player,enemy,move.damage,move.color,move.label);},120);
  else log(`${move.label} / MISSED`);
  updateHud();
}
function ultimateAttack(){
  if(!active||paused||ended)return;
  const a=player.userData;
  if(a.energy<100){log('SPECIAL POWER NOT READY / CHARGE TO 100%');return;}
  if(a.cooldown>0||a.stun>0)return;
  const moves=[1,3,5,7,9],move=ELEMENTS[moves[selectedFighter]];
  a.energy=0;a.cooldown=1.15;a.attackTime=.85;a.attackKind='special';
  const distance=player.position.distanceTo(enemy.position);
  makeElementEffect(player,enemy,{...move,kind:'burst',damage:36});
  particleBurst(enemy.position.clone().add(new THREE.Vector3(0,1.4,0)),move.color,65,7);
  if(distance<=5.8)setTimeout(()=>{if(active&&!ended)applyHit(player,enemy,36,move.color,`${FIGHTERS[selectedFighter].element} ULTIMATE`);},170);
  else log(`${FIGHTERS[selectedFighter].name} ULTIMATE / OUT OF RANGE`);
  log(`${FIGHTERS[selectedFighter].name} UNLEASHED ${FIGHTERS[selectedFighter].element} ULTIMATE`);
  updateHud();
}
function dodge(f){const d=f.userData;if(d.cooldown>0||d.stun>0)return;d.dodge=.25;d.cooldown=.58;const away=f===player?player.position.x-enemy.position.x:enemy.position.x-player.position.x;f.position.x+=Math.sign(away||1)*.9;f.position.z+=(Math.random()-.5)*1.4;f.position.x=THREE.MathUtils.clamp(f.position.x,-5.2,5.2);}
function jump(f){const d=f.userData;if(d.jump<=0&&d.stun<=0)d.jump=.65;}
function animateFighter(f,dt,opponent,now){
  const d=f.userData;
  d.cooldown=Math.max(0,d.cooldown-dt);d.stun=Math.max(0,d.stun-dt);
  d.attackTime=Math.max(0,d.attackTime-dt);d.dodge=Math.max(0,d.dodge-dt);
  const phase=now*.0085;
  const moving=d.walk>.1;
  const jumpHeight=d.jump>0?Math.sin((.65-d.jump)/.65*Math.PI)*1.05:0;
  if(d.jump>0)d.jump=Math.max(0,d.jump-dt);
  f.position.y=jumpHeight;
  // Breathing, weight shifts and a grounded idle fighting stance.
  const breath=Math.sin(phase*1.15+(d.isPlayer?0:1))*0.018;
  d.rig.position.y=jumpHeight+breath;
  d.rig.rotation.z=d.stun>0?Math.sin(now*.05)*.13:(d.dodge>0?-.2:Math.sin(phase*.65)*.018);
  d.rig.rotation.x=d.dodge>0?-.24:0;
  d.rig.rotation.y=moving?Math.sin(phase*.5)*.025:0;
  const gait=moving?Math.sin(phase*2.2):Math.sin(phase)*.035;
  d.legs[0].rotation.x=gait*.68;d.legs[1].rotation.x=-gait*.68;
  d.legs[0].rotation.z=moving?Math.max(0,gait)*.08:0;
  d.legs[1].rotation.z=moving?Math.max(0,-gait)*-.08:0;
  d.arms[0].rotation.x=-.12+Math.sin(phase)*.035;
  d.arms[1].rotation.x=-.12-Math.sin(phase)*.035;
  d.arms[0].rotation.z=.12;d.arms[1].rotation.z=-.12;
  if(d.attackTime>0){
    const duration=d.attackKind==='special'?.85:d.attackKind==='kick'?.34:.34;
    const t=THREE.MathUtils.clamp(1-d.attackTime/duration,0,1);
    const strike=Math.sin(Math.PI*t);
    d.rig.rotation.y=(d.attackKind==='kick'?.18:.12)*Math.sin(t*Math.PI);
    if(d.attackKind==='kick'){
      d.legs[0].rotation.x=-strike*1.85;
      d.rig.rotation.x=-strike*.13;
      d.arms[0].rotation.x=-.9;d.arms[1].rotation.x=-1.1;
    }else if(d.attackKind==='special'){
      d.arms[0].rotation.x=-1.8*strike;d.arms[1].rotation.x=-1.6*strike;
      d.arms[0].rotation.z=.45;d.arms[1].rotation.z=-.45;
      d.rig.rotation.x=-.16*strike;
    }else{
      d.arms[0].rotation.x=-1.95*strike;
      d.arms[0].rotation.z=-.5*strike;
      d.arms[1].rotation.x=-.75;
      d.rig.rotation.x=-.08*strike;
    }
  }
  if(d.block){
    d.arms[0].rotation.x=-1.25;d.arms[1].rotation.x=-1.25;
    d.arms[0].rotation.z=.48;d.arms[1].rotation.z=-.48;
  }
  if(d.stun>0){d.rig.rotation.x=.18;d.arms[0].rotation.x=.8;d.arms[1].rotation.x=.8;}
  d.shadow.material.opacity=.45-jumpHeight*.22;
}
function update(dt,now){
  if(!active||paused||ended)return;
  time-=dt;if(time<=0){time=0;finish(player.userData.health>=enemy.userData.health);}document.querySelector('#timer').textContent=String(Math.ceil(time)).padStart(2,'0');
  const p=player.userData,e=enemy.userData;
  p.block=!!keys.c;
  if(p.stun<=0){
    const forward=(keys.w||keys.ArrowUp?1:0)-(keys.s||keys.ArrowDown?1:0);
    const side=(keys.d||keys.ArrowRight?1:0)-(keys.a||keys.ArrowLeft?1:0);
    const len=Math.hypot(forward,side);const speed=keys.Shift?7.2:4.2;
    if(len){player.position.x+=side/len*speed*dt;player.position.z-=forward/len*speed*dt;p.walk=THREE.MathUtils.lerp(p.walk,1,.2);}
    else p.walk=THREE.MathUtils.lerp(p.walk,0,.2);
    player.position.x=THREE.MathUtils.clamp(player.position.x,-5.2,5.2);player.position.z=THREE.MathUtils.clamp(player.position.z,-3.8,3.8);
    if(keys.j){keys.j=false;basicAttack(player,enemy,'punch');}if(keys.k){keys.k=false;basicAttack(player,enemy,'kick');}
    if(keys.c)p.block=true;
    if(keys.Space){keys.Space=false;jump(player);}if(keys.Shift&&!p.dodge){keys.Shift=false;dodge(player);}
  }
  // Responsive CPU: circles the player, advances, guards and attacks.
  aiClock-=dt;const delta=player.position.clone().sub(enemy.position);const distance=delta.length();
  if(e.stun<=0){
    if(distance>2.0){const v=delta.normalize();enemy.position.x+=v.x*dt*2.0;enemy.position.z+=v.z*dt*1.5;e.walk=1;e.block=false;}
    else if(aiClock<=0){e.walk=0;if(Math.random()<.23){e.block=true;aiClock=.55;}else{e.block=false;basicAttack(enemy,player,Math.random()<.38?'kick':'punch');aiClock=.62+Math.random()*.45;}}
    if(distance<2.3&&aiClock>.2&&Math.random()<.012)e.block=true;
  }
  enemy.position.x=THREE.MathUtils.clamp(enemy.position.x,-5.2,5.2);enemy.position.z=THREE.MathUtils.clamp(enemy.position.z,-3.8,3.8);
  // Both fighters smoothly turn toward each other in the arena plane.
  player.rotation.y=dampAngle(player.rotation.y,Math.atan2(enemy.position.x-player.position.x,enemy.position.z-player.position.z),10,dt);
  enemy.rotation.y=dampAngle(enemy.rotation.y,Math.atan2(player.position.x-enemy.position.x,player.position.z-enemy.position.z),10,dt);
  animateFighter(player,dt,enemy,now);animateFighter(enemy,dt,player,now);
  // Follow action without locking camera to a single horizontal lane.
  const mid=player.position.clone().add(enemy.position).multiplyScalar(.5);
  camera.position.x=THREE.MathUtils.damp(camera.position.x,mid.x*.32,2.4,dt);
  camera.position.z=THREE.MathUtils.damp(camera.position.z,13.5+mid.z*.16,2.4,dt);
  camera.lookAt(mid.x*.28,1.1,mid.z*.22);
  if(shake>0){camera.position.x+=(Math.random()-.5)*shake;camera.position.y+=(Math.random()-.5)*shake;shake=Math.max(0,shake-dt);}
  for(let i=effects.length-1;i>=0;i--){
    const fx=effects[i];fx.life-=dt;
    if(fx.projectile){const progress=1-fx.life/.5;fx.mesh.position.copy(fx.start).lerp(fx.end,Math.min(1,progress));fx.mesh.lookAt(fx.end);if(fx.life<=0){particleBurst(fx.end,fx.move.color,24,4);if(player.userData.energy>=0&&fx.defender.userData.health>0&&fx.attacker===player&&fx.defender.position.distanceTo(fx.end)<.1){}scene.remove(fx.mesh);}}
    else if(fx.ring){fx.mesh.scale.multiplyScalar(1+dt*2.8);fx.mesh.material.opacity=Math.max(0,fx.life*1.5);}
    else if(fx.burst){fx.mesh.scale.multiplyScalar(1+dt*3);fx.mesh.material.opacity=Math.max(0,fx.life*1.8);}
    else{fx.mesh.position.addScaledVector(fx.velocity,dt);fx.velocity.y-=dt*5;fx.mesh.scale.setScalar(Math.max(0,fx.life));}
    if(fx.life<=0){scene.remove(fx.mesh);if(fx.mesh.material)fx.mesh.material.dispose();effects.splice(i,1);}
  }
  updateHud();
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min((now-last)/1000||0,.04);last=now;
  update(dt,now);
  if(!active&&!ended){
    const preview=roster[selectedFighter];
    if(preview){preview.visible=true;preview.rotation.y=Math.sin(now*.00055)*.13;animateFighter(preview,dt,enemy,now);}
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);

window.addEventListener('keydown',e=>{
  if([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();
  const k=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;
  if(e.repeat)return;
  if(k==='l')ultimateAttack();
  if(k==='j')keys.j=true;
  else if(k==='k')keys.k=true;
  else if(k===' ')jump(player);
  else if(k==='Shift')dodge(player);
  const map={'1':0,'2':1,'3':2,'4':3,'5':4,'6':5,'7':6,'8':7,'9':8,'0':9};
  if(map[k]!==undefined)elementAttack(map[k]);
  if(k==='q')elementAttack(0);if(k==='e')elementAttack(2);if(k==='r')elementAttack(4);if(k==='f')elementAttack(6);if(k==='t')elementAttack(8);
  keys[k]=true;
});
window.addEventListener('keyup',e=>{const k=e.key===' '?' ':e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false;});
document.querySelectorAll('[data-hold]').forEach(b=>{const k=b.dataset.hold;b.addEventListener('pointerdown',e=>{e.preventDefault();keys[k]=true;});['pointerup','pointerleave','pointercancel'].forEach(ev=>b.addEventListener(ev,()=>keys[k]=false));});
document.querySelectorAll('[data-press]').forEach(b=>{const k=b.dataset.press;b.addEventListener('pointerdown',e=>{e.preventDefault();if(k===' ')jump(player);else if(k==='l')ultimateAttack();else keys[k]=true;});b.addEventListener('pointerup',()=>keys[k]=false);});
document.querySelectorAll('[data-attack]').forEach(b=>b.addEventListener('click',()=>elementAttack(Number(b.dataset.attack))));
document.querySelectorAll('[data-fighter]').forEach(card=>card.addEventListener('click',()=>{
  selectedFighter=Number(card.dataset.fighter);
  document.querySelectorAll('[data-fighter]').forEach(c=>c.classList.toggle('selected',c===card));
  document.querySelector('#selectedBio').textContent=`${FIGHTERS[selectedFighter].name} — ${FIGHTERS[selectedFighter].bio}`;
  player=roster[selectedFighter];roster.forEach((f,i)=>f.visible=i===selectedFighter);
  player.position.set(-2.1,0,1.1);player.rotation.y=0;
  camera.position.set(-.8,6.5,11.5);camera.lookAt(-.6,1.25,0);
  updateHud();
}));
document.querySelector('#startBtn').addEventListener('click',reset);
document.querySelector('#rematchBtn').addEventListener('click',reset);
document.querySelector('#pauseBtn').addEventListener('click',()=>{if(!active)return;paused=!paused;document.querySelector('#pauseBtn').textContent=paused?'▶':'Ⅱ';log(paused?'Paused':'Resume');});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
updateHud();
