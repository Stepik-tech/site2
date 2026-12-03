import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const host=document.getElementById('scene'), state=window.titan;
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});}catch(e){document.getElementById('hero').classList.add('error');document.getElementById('sceneStatus').textContent='WEBGL НЕДОСТУПЕН';throw e;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setClearColor(0x000000,0);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.28;host.appendChild(renderer.domElement);
const scene=new T.Scene();scene.fog=new T.FogExp2(0x778383,.013);
const camera=new T.PerspectiveCamera(42,1,.1,240);
const pmrem=new T.PMREMGenerator(renderer);const room=new RoomEnvironment();scene.environment=pmrem.fromScene(room,.05).texture;room.dispose();pmrem.dispose();
const hemi=new T.HemisphereLight(0xd9e6f4,0x444034,2.1);scene.add(hemi);
const sun=new T.DirectionalLight(0xffc28c,3.8);sun.position.set(-16,14,-13);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:65});sun.shadow.normalBias=.035;scene.add(sun,sun.target);sun.target.position.set(0,0,-3);
const fill=new T.DirectionalLight(0xc3e6ff,2.2);fill.position.set(12,9,17);scene.add(fill);
const mat=(color,metalness=0,roughness=.5,extra={})=>new T.MeshStandardMaterial({color,metalness,roughness,...extra});
const paint=new T.MeshPhysicalMaterial({color:0x26373e,metalness:.76,roughness:.27,clearcoat:1,clearcoatRoughness:.18,envMapIntensity:1.2});
const dark=mat(0x131b1f,.35,.47),black=mat(0x080c0f,.05,.79),rubber=mat(0x17191a,0,.92),metal=mat(0xa6b0b2,.91,.26),edge=mat(0x566268,.8,.39),glass=new T.MeshPhysicalMaterial({color:0x142b37,metalness:.55,roughness:.12,clearcoat:1,envMapIntensity:1.1}),fabric=mat(0x303c40,.08,.78),orange=mat(0xff663c,.32,.4),white=mat(0xf1e9d8,.1,.4),headlight=mat(0xe4f6ff,.1,.22,{emissive:0xc2e8ff,emissiveIntensity:3.0}),marker=mat(0xffae33,.2,.3,{emissive:0xff7c12,emissiveIntensity:1.8}),red=mat(0xe53a27,.1,.4,{emissive:0xf12610,emissiveIntensity:1.5});
function mesh(g,m,p,x=0,y=0,z=0,shadow=true){const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=shadow;a.receiveShadow=true;p.add(a);return a}
function box(p,w,h,d,x,y,z,m,r=0){return mesh(r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,p,x,y,z)}
function cyl(p,r1,r2,h,x,y,z,m,axis='y',s=32){const a=mesh(new T.CylinderGeometry(r1,r2,h,s),m,p,x,y,z);if(axis==='x')a.rotation.z=Math.PI/2;if(axis==='z')a.rotation.x=Math.PI/2;return a}
function labelTexture(text,sub='',bg=null){const c=document.createElement('canvas');c.width=2048;c.height=512;const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}x.fillStyle='#ff663e';x.beginPath();x.moveTo(40,100);x.lineTo(400,100);x.lineTo(315,190);x.lineTo(240,190);x.lineTo(120,390);x.lineTo(28,390);x.lineTo(147,190);x.lineTo(40,190);x.closePath();x.fill();x.fillStyle='#f0eee3';x.font='900 215px Arial';x.fillText(text,420,245);if(sub){x.font='600 66px Arial';x.fillStyle='#bec8c6';x.fillText(sub,435,350)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t}
function decal(p,w,h,x,y,z,ry,texture){const a=mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:texture,transparent:true,alphaTest:.02,roughness:.65,metalness:.03,polygonOffset:true,polygonOffsetFactor:-2}),p,x,y,z,false);a.rotation.y=ry;return a}
const truck=new T.Group();scene.add(truck);const cab=new T.Group(),trailer=new T.Group();truck.add(cab,trailer);
const wheels=[];
function wheel(p,x,z,dual=false){const g=new T.Group();g.position.set(x,.54,z);p.add(g);wheels.push(g);const side=Math.sign(x),width=dual?.47:.33;
cyl(g,.54,.54,width,0,0,0,rubber,'x',48);
const tor=mesh(new T.TorusGeometry(.426,.11,12,48),rubber,g,side*width*.48,0,0);tor.rotation.y=Math.PI/2;
cyl(g,.33,.33,width+.018,0,0,0,edge,'x',40);cyl(g,.278,.278,.035,side*(width/2+.02),0,0,metal,'x',40);cyl(g,.12,.12,.095,side*(width/2+.05),0,0,edge,'x',24);cyl(g,.074,.074,.105,side*(width/2+.06),0,0,metal,'x',24);
for(let i=0;i<10;i++){let a=i*Math.PI/5;cyl(g,.027,.027,.04,side*(width/2+.055),Math.cos(a)*.19,Math.sin(a)*.19,dark,'x',8)}
for(let i=0;i<36;i++){let a=i*Math.PI/18;const b=box(g,width*.93,.018,.048,0,Math.cos(a)*.54,Math.sin(a)*.54,black);b.rotation.x=a;}
if(dual){cyl(g,.53,.53,.19,-side*.27,0,0,rubber,'x',40);}
return g;}
function axle(p,z,dual=false){box(p,2.18,.16,.17,0,.56,z,edge);wheel(p,-1.13,z,dual);wheel(p,1.13,z,dual)}
// Chassis, suspension, tanks and fifth wheel.
for(const x of [-.49,.49])box(cab,.16,.35,6.1,x,.84,.05,edge,.035);
box(cab,1.75,.28,5.75,0,.98,.12,dark,.06);
[2.15,-.96,-2.16].forEach((z,i)=>axle(cab,z,i>0));
for(const s of [-1,1]){
cyl(cab,.35,.35,1.48,s*1.03,.86,.27,metal,'z');
for(const z of [-.22,.75])box(cab,.05,.68,.095,s*1.36,.86,z,dark,.01);
box(cab,.46,.25,1.2,s*1.08,.57,1.25,edge,.05);
for(let k=0;k<4;k++)box(cab,.42,.028,.12,s*1.08,.72, .87+k*.19,metal,.006);
for(const z of [-.96,-2.16]){box(cab,.43,.13,1.07,s*1.14,1.16,z,dark,.045);box(cab,.06,.47,.12,s*1.35,.96,z-.56,black,.01);}
}
box(cab,1.25,.12,1.15,0,1.25,-1.05,metal,.08);
// Sculpted tractor cab with distinct upper and lower bodywork.
box(cab,2.52,1.31,2.65,0,1.58,2.01,paint,.22);
box(cab,2.48,1.63,2.48,0,2.86,1.88,paint,.18);
box(cab,2.36,.33,2.32,0,3.68,1.76,paint,.15);
box(cab,2.35,.22,1.81,0,3.89,1.47,paint,.10);
box(cab,2.39,.14,.21,0,3.65,3.16,dark,.04);
const windshield=box(cab,2.12,.91,.10,0,2.99,3.145,glass,.095);windshield.rotation.x=-.10;
box(cab,.036,.89,.12,0,2.98,3.205,dark,.005);
for(const s of [-1,1]){
box(cab,.075,.84,1.11,s*1.255,2.96,2.36,glass,.06);
box(cab,.07,.87,.12,s*1.27,2.96,1.86,dark,.02);
box(cab,.055,.05,.30,s*1.288,2.25,2.01,metal,.02);
box(cab,.055,1.13,.027,s*1.28,2.08,1.72,dark);
box(cab,.056,.028,1.4,s*1.282,1.53,2.15,dark);
box(cab,.085,.24,.68,s*1.26,3.01,.88,dark,.03);
box(cab,.34,.075,.10,s*1.39,3.03,2.91,dark,.025);
box(cab,.21,.53,.22,s*1.58,2.94,2.91,paint,.06);
box(cab,.16,.43,.025,s*1.58,2.94,2.79,glass,.03);
box(cab,.13,.06,.22,s*1.20,3.79,2.89,marker,.02);
box(cab,.37,.16,.08,s*.92,1.28,3.40,headlight,.04);
box(cab,.39,.052,.09,s*.92,1.43,3.42,headlight,.015);
box(cab,.24,.10,.08,s*1.03,1.07,3.41,marker,.02);
box(cab,.22,.11,.08,s*1.04,.94,-2.85,red,.02);
}
box(cab,2.42,.22,.30,0,1.05,3.35,dark,.08);
box(cab,2.20,.12,.32,0,.86,3.35,edge,.04);
box(cab,1.72,1.10,.12,0,1.96,3.38,dark,.09);
for(let i=0;i<8;i++){box(cab,1.58,.045,.08,0,1.52+i*.125,3.455,edge,.012);}
box(cab,1.95,.10,.09,0,2.51,3.39,metal,.025);
box(cab,1.54,.12,.08,0,1.38,3.42,black,.015);
box(cab,.39,.13,.07,0,.95,3.54,white,.01);
const titanLogo=labelTexture('TITAN','FREIGHT');decal(cab,.88,.22,0,2.43,3.51,0,titanLogo);
for(const s of [-1,1])decal(cab,.93,.24,s*1.293,2.04,2.22,s*Math.PI/2,titanLogo);
for(const s of [-1,1]){const a=box(cab,.028,.025,.78,s*.50,2.66,3.22,black,.006);a.rotation.x=Math.PI/2;a.rotation.z=s*.3;}
const ant=cyl(cab,.014,.025,.85,-.83,4.1,1.7,dark,'y',8);ant.rotation.z=.12;
// 13.6m curtain-side semi-trailer.
for(const x of [-.68,.68])box(trailer,.15,.29,13.3,x,1.03,-6.8,edge,.025);
box(trailer,2.55,.18,13.6,0,1.27,-6.75,metal,.04);
box(trailer,2.53,2.64,13.6,0,2.67,-6.75,fabric,.065);
box(trailer,2.62,.12,13.63,0,4.05,-6.75,edge,.025);
box(trailer,2.61,.14,13.63,0,1.33,-6.75,edge,.025);
const sideLogo=labelTexture('TITAN FREIGHT','LONG HAUL  /  LOGISTICS');
for(const s of [-1,1]){
decal(trailer,8.0,2.0,s*1.272,2.72,-6.95,s*Math.PI/2,sideLogo);
box(trailer,.045,.06,13.45,s*1.292,3.98,-6.75,metal,.008);
box(trailer,.06,.08,13.45,s*1.298,1.47,-6.75,edge,.01);
for(let i=0;i<26;i++){let z=-.21-i*.52;box(trailer,.035,.16,.045,s*1.293,1.60,z,dark,.006);box(trailer,.045,.06,.06,s*1.31,1.48,z,metal,.006);}
for(let i=0;i<7;i++)box(trailer,.075,.075,.15,s*1.31,1.37,-.70-i*2.0,marker,.012);
for(let i=0;i<4;i++){const z=-1.85-i*1.52;box(trailer,.10,.1,.88,s*1.17,.82,z,edge,.015);}
box(trailer,.25,.12,3.65,s*1.15,1.18,-10.65,dark,.04);
box(trailer,.08,.45,.16,s*1.32,.82,-12.56,black,.01);
}
[-9.26,-10.56,-11.86].forEach(z=>axle(trailer,z,true));
for(const s of [-1,1]){box(trailer,.16,.76,.17,s*.83,.83,-2.9,edge,.018);box(trailer,.3,.06,.35,s*.83,.44,-2.9,metal,.015);box(trailer,1.20,2.55,.055,s*.63,2.68,-13.58,edge,.025);box(trailer,.045,2.40,.07,s*.35,2.68,-13.63,metal,.006);box(trailer,.045,2.40,.07,s*.91,2.68,-13.63,metal,.006);box(trailer,.24,.11,.10,s*1.02,1.10,-13.70,red,.02);box(trailer,.14,.10,.10,s*.79,1.10,-13.70,marker,.02);}
box(trailer,2.43,.17,.22,0,.91,-13.62,edge,.035);box(trailer,.45,.12,.03,0,1.06,-13.72,white,.008);decal(trailer,1.75,.44,0,3.24,-13.64,Math.PI,titanLogo);
// Road with procedural asphalt, repeating lane markings and roadside infrastructure.
let seed=17;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const asphaltCanvas=document.createElement('canvas');asphaltCanvas.width=asphaltCanvas.height=256;const ac=asphaltCanvas.getContext('2d');const image=ac.createImageData(256,256);for(let i=0;i<image.data.length;i+=4){const n=37+rand()*33;image.data[i]=n;image.data[i+1]=n+3;image.data[i+2]=n+4;image.data[i+3]=255}ac.putImageData(image,0,0);const asphalt=new T.CanvasTexture(asphaltCanvas);asphalt.colorSpace=T.SRGBColorSpace;asphalt.wrapS=asphalt.wrapT=T.RepeatWrapping;asphalt.repeat.set(8,100);asphalt.anisotropy=8;
const ground=mesh(new T.PlaneGeometry(230,260),mat(0x48524d,0,.99),scene,0,-.055,0,false);ground.rotation.x=-Math.PI/2;
const road=mesh(new T.PlaneGeometry(15,240),mat(0xffffff,.13,.63,{map:asphalt}),scene,0,-.022,0,false);road.rotation.x=-Math.PI/2;
const stripe=mat(0xe6e1d3,.02,.69),roadEdge=mat(0xa1a49a,0,.75),laneMarks=[],roadside=[];
for(let z=-110;z<=110;z+=7){for(const x of [-3.6,3.6]){let a=box(scene,.12,.009,3.2,x,-.012,z,stripe);a.castShadow=false;laneMarks.push(a)}}
for(const s of [-1,1]){box(scene,.13,.012,238,s*7.0,-.01,0,stripe);box(scene,.25,.16,238,s*7.85,.56,0,edge);box(scene,.20,.10,238,s*7.85,.78,0,metal);
for(let z=-105;z<=105;z+=9){const g=new T.Group();g.position.set(s*7.85,0,z);scene.add(g);box(g,.12,.85,.12,0,.37,0,edge);box(g,.16,.12,.10,0,.72,.05,white);roadside.push(g)}
for(let z=-100;z<=100;z+=25){const g=new T.Group();g.position.set(s*9.5,0,z);scene.add(g);cyl(g,.055,.10,6.8,0,3.4,0,edge,'y',12);box(g,1.8,.07,.09,-s*.85,6.8,0,edge,.015);box(g,.39,.13,.27,-s*1.7,6.73,0,white,.025);roadside.push(g)}
}
const terrain=new T.Group();scene.add(terrain);
for(let i=0;i<25;i++){const s=i%2?1:-1,z=-115+rand()*230,x=s*(23+rand()*32),h=2+rand()*4,w=5+rand()*10,d=5+rand()*12;const g=new T.Group();g.position.set(x,0,z);terrain.add(g);box(g,w,h,d,0,h/2,0,mat(i%3===0?0x758384:0x566669,.1,.83));box(g,w+.2,.13,d+.2,0,h+.06,0,edge);for(let j=0;j<Math.floor(d/2);j++){box(g,.025,.8,1.2,-s*(w/2+.02),h*.65,-d/2+1+j*2,mat(0x9ca9a2,.15,.5));}roadside.push(g)}
for(let i=0;i<70;i++){const s=i%2?1:-1;const g=new T.Group();g.position.set(s*(12+rand()*12),0,-110+rand()*220);scene.add(g);cyl(g,.07,.13,1,0,.5,0,mat(0x4a4b3b), 'y',7);const tree=mesh(new T.ConeGeometry(.7+rand(),1.8+rand()*2.2,7),mat(0x3e5149,0,.95),g,0,1.8,0);roadside.push(g)}
for(let i=0;i<18;i++){const x=-105+i*12,z=-98-rand()*45;mesh(new T.ConeGeometry(12+rand()*15,8+rand()*20,5),mat(0x647679,0,1),scene,x,3,z,false)}
// Headlight bloom and soft underbody contact.
const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const gc=glowCanvas.getContext('2d');const gr=gc.createRadialGradient(64,64,1,64,64,64);gr.addColorStop(0,'rgba(215,240,255,.95)');gr.addColorStop(.14,'rgba(155,215,255,.55)');gr.addColorStop(1,'rgba(155,215,255,0)');gc.fillStyle=gr;gc.fillRect(0,0,128,128);const glowTex=new T.CanvasTexture(glowCanvas);
for(const s of [-1,1]){const sprite=new T.Sprite(new T.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.6}));sprite.position.set(s*.93,1.31,3.49);sprite.scale.set(1.0,1.0,1);cab.add(sprite);const l=new T.SpotLight(0xcdeaff,38,25,.35,.7,1.4);l.position.set(s*.92,1.31,3.52);l.target.position.set(s*.96,.05,16);cab.add(l,l.target)}
const shadowCanvas=document.createElement('canvas');shadowCanvas.width=128;shadowCanvas.height=256;const sc=shadowCanvas.getContext('2d');sc.translate(64,128);sc.scale(1,2);const sg=sc.createRadialGradient(0,0,4,0,0,63);sg.addColorStop(0,'rgba(0,0,0,.8)');sg.addColorStop(1,'rgba(0,0,0,0)');sc.fillStyle=sg;sc.fillRect(-64,-64,128,128);const contact=mesh(new T.PlaneGeometry(5.4,19),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.7}),truck,0,.005,-4.8,false);contact.rotation.x=-Math.PI/2;
let pointerX=0,pointerY=0;addEventListener('pointermove',e=>{pointerX=(e.clientX/innerWidth-.5)*2;pointerY=(e.clientY/innerHeight-.5)*2},{passive:true});
let mobile=false;function resize(){const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;mobile=innerWidth<=850;renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=mobile?52:41;camera.updateProjectionMatrix();}new ResizeObserver(resize).observe(host);resize();
let speed=0,last=performance.now(),time=0,progress=0,visible=true;const look=new T.Vector3(),pos=new T.Vector3();const speedEl=document.getElementById('speed');
const obs=new IntersectionObserver(e=>{visible=e[0].isIntersecting;last=performance.now()});obs.observe(host);
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.045,(now-last)/1000);last=now;if(!visible||document.hidden)return;const target=state.paused?0:84;speed=T.MathUtils.lerp(speed,target,1-Math.exp(-dt*1.6));if(Math.abs(speed-target)<.15)speed=target;const d=speed/3.6*Math.max(0,dt);time+=d;progress=T.MathUtils.lerp(progress,state.progress,1-Math.exp(-dt*4));
for(const w of wheels)w.rotation.x+=d/.54;for(const m of laneMarks){m.position.z-=d;if(m.position.z< -113)m.position.z+=224;}for(const m of roadside){m.position.z-=d;if(m.position.z< -122)m.position.z+=245;}asphalt.offset.y=(time/24)%1;
cab.position.y=Math.sin(time*1.4)*.009;cab.rotation.z=Math.sin(time*.49)*.003;truck.position.x=Math.sin(time*.09)*.15;
const p=progress, px=state.reduce?0:pointerX,py=state.reduce?0:pointerY;pos.set((mobile?12.8:13.8)+p*7+px*.65,(mobile?5.5:5.25)+p*2.0+py*.25,(mobile?14.8:13.5)-p*14);look.set(0,1.85,-4.8-p*1.2);camera.position.copy(pos);camera.lookAt(look);speedEl.textContent=Math.round(speed);renderer.render(scene,camera);}
state.ready=true;document.getElementById('hero').classList.remove('error');document.getElementById('sceneStatus').textContent='LIVE / WEBGL 3D';requestAnimationFrame(animate);
