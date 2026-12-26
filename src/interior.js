import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// All textures are generated locally: no network assets are required for the room.
function texture(size, paint, repeat = [1, 1]) {
  const canvas = document.createElement('canvas'); canvas.width = canvas.height = size;
  paint(canvas.getContext('2d'), size);
  const map = new T.CanvasTexture(canvas); map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping; map.repeat.set(...repeat); map.anisotropy = 4;
  return map;
}
function random(seed = 713) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }

export function createInterior() {
  const root = new T.Group(); root.name = 'Christmas living room'; root.position.y = -21.85;
  const furniture = new T.Group(); root.add(furniture);
  const rand = random();
  const woodMap = texture(512, (c, n) => {
    c.fillStyle = '#8c603e'; c.fillRect(0, 0, n, n);
    for (let i = 0; i < 700; i++) {
      const y = rand() * n; c.strokeStyle = `rgba(${rand() > .5 ? '43,22,9' : '231,191,130'},${.05 + rand() * .15})`;
      c.lineWidth = .4 + rand() * 1.6; c.beginPath(); c.moveTo(0, y);
      c.bezierCurveTo(n * .3, y + rand() * 10, n * .6, y - rand() * 12, n, y); c.stroke();
    }
    for (let i = 0; i < 4; i++) { const x=rand()*n,y=rand()*n;for(let j=0;j<7;j++){c.strokeStyle='#53361d35';c.beginPath();c.ellipse(x,y,8+j*6,2+j*1.5,.02,0,Math.PI*2);c.stroke();} }
  });
  const weave = texture(128, (c,n) => {
    c.fillStyle='#d6cbb6';c.fillRect(0,0,n,n);
    for(let i=0;i<n;i+=2){c.fillStyle=i%4?'#a5998238':'#fff5db45';c.fillRect(i,0,1,n);c.fillRect(0,i,n,1);}
  },[7,7]);
  const plaster = texture(128,(c,n)=>{c.fillStyle='#d4c7ad';c.fillRect(0,0,n,n);for(let i=0;i<7000;i++){c.fillStyle=rand()>.5?'#ffffff12':'#473c2c0c';c.fillRect(rand()*n,rand()*n,1,1);}},[6,3]);
  const rugMap = texture(512,(c,n)=>{
    c.fillStyle='#7b303a';c.fillRect(0,0,n,n);
    for(const [inset,color,width] of [[12,'#c8ac76',6],[27,'#292f30',12],[42,'#c8ac76',4],[65,'#c8ac76',2]]){c.strokeStyle=color;c.lineWidth=width;c.strokeRect(inset,inset,n-inset*2,n-inset*2);}
    c.strokeStyle='#ccad77';c.lineWidth=3;
    for(let y=90;y<450;y+=65)for(let x=90;x<450;x+=65){c.beginPath();c.moveTo(x,y-19);c.lineTo(x+13,y);c.lineTo(x,y+19);c.lineTo(x-13,y);c.closePath();c.stroke();c.fillStyle='#e3c998';c.fillRect(x-2,y-2,4,4);}
    for(let i=0;i<n;i+=3){c.fillStyle='#e5ccb812';c.fillRect(i,0,1,n);c.fillStyle='#10080518';c.fillRect(0,i,n,1);}
  });
  const mats=[];
  const mat=(color,extra={})=>{const m=new T.MeshStandardMaterial({color,roughness:.72,...extra});mats.push(m);return m;};
  const oak=mat('#c5a47f',{map:woodMap,roughness:.33,metalness:.08});
  const walnut=mat('#65432e',{map:woodMap,roughness:.45});
  const wall=mat('#b0baa6',{map:plaster});
  const panel=mat('#24443d'); const trim=mat('#d1bb8d'); const black=mat('#202326',{roughness:.4,metalness:.4});
  const brass=mat('#b99451',{metalness:.8,roughness:.25});
  const cream=mat('#fff0d2');const red=mat('#9d3741',{map:weave});const velvet=mat('#58736a',{map:weave});
  const cushion=mat('#dec59a',{map:weave});const pine=mat('#244b36');const berry=mat('#a92334',{roughness:.32});
  const bulb=mat('#ffe0a1',{emissive:'#ffc15b',emissiveIntensity:2.5});
  const wax=mat('#f0d6aa');const mortar=mat('#504237');
  const brickColors=['#785341','#8d6550','#a0795a','#674b40'].map(c=>mat(c));
  const sphere=new T.SphereGeometry(1,12,8),cube=new T.BoxGeometry(1,1,1);
  function add(geometry,material,p,s=[1,1,1],parent=furniture){const mesh=new T.Mesh(geometry,material);mesh.position.set(...p);mesh.scale.set(...s);parent.add(mesh);return mesh;}
  const box=(m,p,s)=>add(cube,m,p,s);
  const oval=(m,p,s)=>add(sphere,m,p,s);
  const round=(m,p,s,r=.09)=>add(new RoundedBoxGeometry(...s,2,r),m,p);
  function cylinder(m,p,r,h){return add(new T.CylinderGeometry(r,r,h,16),m,p);}
  function tube(m,points,r=.02){return add(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),32,r,6,false),m,[0,0,0]);}

  // Staggered boards with narrow seams, moulded skirting and wall panels.
  box(walnut,[0,-.17,0],[15,.3,15]);
  for(let row=0;row<24;row++)for(let col=0;col<5;col++){
    const width=2.98,x=-7.5+col*3+1.5;
    const board=box(oak,[x,-.012,-6.9+row*.59],[width,.045,.575]);
    // Offset grain UVs instead of repeating precisely the same pattern on each board.
    board.geometry=cube.clone();const uv=board.geometry.attributes.uv,offset=rand();for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)+offset,uv.getY(i)+row*.17);
  }
  // A central opening keeps the route into the memory tunnel clear.
  for(const side of [-1,1])box(wall,[side*4.55,3.5,-5.15],[5.7,7,.25]);
  box(wall,[0,6.1,-5.15],[3.4,1.8,.25]);
  for(const side of [-1,1]){
    box(panel,[side*4.55,.75,-4.96],[5.7,1.5,.12]);
    box(trim,[side*4.55,.12,-4.85],[5.7,.16,.17]);box(walnut,[side*4.55,1.52,-4.85],[5.7,.12,.2]);
    box(wall,[side*7.4,3.2,-1.1],[.2,6.4,8]);
    box(panel,[side*7.25,.75,-1.1],[.15,1.5,8]);
    box(trim,[side*7.15,.12,-1.1],[.15,.16,8]);
    for(let j=0;j<5;j++){const x=side*(2.2+j*1.05);box(trim,[x,.78,-4.85],[.035,1.14,.045]);box(trim,[x+.45,.24,-4.85],[.86,.035,.045]);box(trim,[x+.45,1.3,-4.85],[.86,.035,.045]);}
    box(walnut,[side*7.1,5.8,-1.1],[.24,.3,8]);
    box(walnut,[side*1.75,2.65,-4.92],[.18,5.3,.22]);
  }
  box(walnut,[0,5.3,-4.92],[3.7,.22,.24]);
  box(walnut,[0,6,-4.8],[14.6,.32,.35]);
  box(wall,[0,6.35,0],[15,.2,15]);
  for(const z of [-3.5,0,3.5,7])box(walnut,[0,6.15,z],[15,.25,.25]);

  // Persian-style woven rug and short fringes, leaving the gift at centre stage.
  const rug=add(new T.PlaneGeometry(6.2,4.6),mat('#ffffff',{map:rugMap,roughness:1}),[.15,.035,1.1]);rug.rotation.x=-Math.PI/2;
  for(let i=0;i<52;i++)for(const z of [-1.26,3.46])box(cushion,[-2.9+i*.12,.037,z],[.025,.012,.16]);

  // Stone hearth, individual bricks, deep firebox and logs.
  const fx=-4.15,fz=-3.75;
  box(mortar,[fx,.12,fz+.25],[3.7,.24,1.7]);
  box(black,[fx,1.25,fz-.43],[2.7,2.4,.12]);
  for(let row=0;row<8;row++)for(let col=0;col<6;col++){
    const x=fx-1.5+col*.6;
    if(row<5&&col>0&&col<5)continue;
    box(brickColors[(row+col)%4],[x,.37+row*.32,fz],[.57,.29,.7]);
  }
  box(walnut,[fx,3.02,fz+.04],[3.85,.23,1.05]);box(trim,[fx,2.85,fz+.12],[3.45,.12,.88]);
  for(let i=0;i<3;i++){const log=cylinder(walnut,[fx+(i-1)*.45,.45,fz+.23],.14,1.3);log.rotation.z=Math.PI/2;log.rotation.y=(i-1)*.3;}
  for(let i=0;i<7;i++)box(black,[fx-.85+i*.28,.45,fz+.68],[.035,.43,.035]);
  box(black,[fx,.63,fz+.68],[1.9,.035,.035]);
  for(const side of [-1,1]){
    const x=fx+side*.92;
    round(red,[x,2.36,fz+.57],[.32,.64,.13],.07);round(red,[x+.1,2.04,fz+.59],[.48,.23,.15],.08);round(cream,[x,2.69,fz+.58],[.38,.14,.17],.03);
  }
  tube(pine,[[fx-1.75,3.12,fz+.45],[fx-.8,2.95,fz+.52],[fx,3.07,fz+.5],[fx+.8,2.95,fz+.52],[fx+1.75,3.12,fz+.45]],.08);
  for(let i=0;i<15;i++)oval(i%3?pine:berry,[fx-1.65+i*.24,3.03+Math.sin(i)*.05,fz+.52],[.11,.09,.08]);

  // Mantel clock with a real dial, books, candles, and a wreath.
  const clockMap=texture(256,(c,n)=>{c.fillStyle='#e5d5ae';c.fillRect(0,0,n,n);c.strokeStyle='#443528';c.lineWidth=4;c.beginPath();c.arc(128,128,112,0,Math.PI*2);c.stroke();c.fillStyle='#443528';c.font='20px Georgia';c.textAlign='center';c.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6;c.fillText(String(i),128+Math.sin(a)*88,128-Math.cos(a)*88);}c.lineWidth=6;c.beginPath();c.moveTo(128,128);c.lineTo(128,65);c.moveTo(128,128);c.lineTo(172,153);c.stroke();});
  oval(walnut,[fx,3.63,fz],[.55,.58,.18]);const dial=add(new T.CircleGeometry(.43,32),mat('#fff',{map:clockMap}),[fx,3.65,fz+.19]);
  box(walnut,[fx,3.2,fz],[1.2,.16,.5]);
  for(const side of [-1,1]){cylinder(brass,[fx+side*1.35,3.26,fz+.1],.13,.08);cylinder(wax,[fx+side*1.35,3.55,fz+.1],.08,.55);oval(bulb,[fx+side*1.35,3.88,fz+.1],[.04,.1,.04]);}
  const wreath=add(new T.TorusGeometry(.64,.12,8,32),pine,[fx,4.87,-4.88]);
  for(let i=0;i<18;i++){const a=i*Math.PI/9;oval(i%3===0?berry:pine,[fx+Math.cos(a)*.64,4.87+Math.sin(a)*.64,-4.73],[.09,.08,.07]);}
  for(const side of [-1,1])oval(red,[fx+side*.15,4.26,-4.67],[.2,.1,.06]).rotation.z=side*.35;

  // Cold blue window, timber glazing bars, draped curtains and a sill.
  const night=texture(512,(c,n)=>{const grad=c.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#0a182e');grad.addColorStop(1,'#344c64');c.fillStyle=grad;c.fillRect(0,0,n,n);c.fillStyle='#d9e5dc';c.beginPath();c.arc(355,105,42,0,Math.PI*2);c.fill();for(let i=0;i<100;i++){c.fillStyle='#d6e5ef99';c.fillRect(rand()*n,rand()*n,2,2);}for(let i=0;i<10;i++){const x=i*62-20,h=80+rand()*160;c.fillStyle='#112a35';c.beginPath();c.moveTo(x,512-h);c.lineTo(x+65,512);c.lineTo(x-65,512);c.fill();}c.fillStyle='#c0d4de';c.fillRect(0,490,512,22);});
  const wx=4.6;
  box(walnut,[wx,3.7,-4.88],[3.4,3.4,.2]);
  box(mat('#d0e5ff',{map:night,emissive:'#7b9ab3',emissiveMap:night,emissiveIntensity:.45,roughness:.18}),[wx,3.7,-4.75],[3.02,3.03,.045]);
  for(const x of [-1.57,0,1.57])box(trim,[wx+x,3.7,-4.65],[.09,3.25,.11]);
  for(const y of [2.12,3.7,5.28])box(trim,[wx,y,-4.65],[3.25,.09,.11]);
  box(trim,[wx,2.04,-4.52],[3.7,.15,.6]);
  const curtainMat=mat('#8c3f43',{map:weave,side:T.DoubleSide});
  for(const side of [-1,1]){
    const geometry=new T.PlaneGeometry(.9,3.6,24,18),pos=geometry.attributes.position;
    for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i);pos.setZ(i,Math.cos(x*28)*.085);pos.setX(i,x+side*Math.sin((y+1.8)/3.6*Math.PI)*.2);}
    geometry.computeVertexNormals();add(geometry,curtainMat,[wx+side*1.65,3.62,-4.4]);
    box(brass,[wx+side*1.8,3,-4.28],[.5,.075,.08]);
  }
  const rod=cylinder(brass,[wx,5.54,-4.42],.035,4.2);rod.rotation.z=Math.PI/2;

  // Sofa with rounded cushions, piping, buttons and a folded throw.
  const sx=-4.8,sz=1.4;
  for(const x of [-1.15,1.15])for(const z of [-.45,.45])box(walnut,[sx+x,.2,sz+z],[.14,.4,.14]);
  round(velvet,[sx,.56,sz],[3.05,.55,1.45],.16);
  round(velvet,[sx,1.23,sz-.57],[3.02,1.12,.35],.16);
  for(const side of [-1,1])round(velvet,[sx+side*1.48,.98,sz],[.32,.83,1.6],.14);
  for(let i=0;i<3;i++){
    round(velvet,[sx-.94+i*.94,.88,sz+.05],[.9,.22,1.08],.09);
    round(velvet,[sx-.94+i*.94,1.37,sz-.33],[.88,.66,.2],.1);
    oval(brass,[sx-.94+i*.94,1.37,sz-.21],[.025,.025,.012]);
  }
  for(const side of [-1,1]){const pillow=round(side<0?red:cushion,[sx+side*.95,1.23,sz+.04],[.6,.6,.22],.12);pillow.rotation.z=side*.16;}
  round(cushion,[sx+.65,.99,sz+.36],[.72,.08,.85],.035);
  round(cushion,[sx+.65,.65,sz+.76],[.72,.64,.06],.025);
  for(let i=0;i<10;i++)box(cream,[sx+.32+i*.07,.28,sz+.77],[.02,.15,.02]);

  // Small tea table: cocoa, cookies, an open book and a brass reading lamp.
  const tx=-3.1,tz=3.55;
  round(walnut,[tx,.65,tz],[1.8,.14,1.1],.12);
  for(const side of [-1,1])box(walnut,[tx+side*.65,.3,tz],[.1,.6,.65]);
  cylinder(cream,[tx-.46,.87,tz],.13,.28);
  cylinder(mat('#4f2b1d'),[tx-.46,1.015,tz],.11,.008);
  const handle=add(new T.TorusGeometry(.095,.025,6,16),cream,[tx-.3,.88,tz]);
  cylinder(cream,[tx+.05,.75,tz+.2],.21,.025);
  for(let i=0;i<3;i++){cylinder(mat('#c99752'),[tx+.02+i*.08,.78+i*.015,tz+.17],.075,.035);}
  box(red,[tx+.47,.77,tz-.08],[.48,.08,.56]);box(cream,[tx+.47,.82,tz-.08],[.43,.035,.51]);
  for(let i=0;i<5;i++)box(walnut,[tx+.47,.84,tz-.25+i*.06],[.3,.003,.008]);
  cylinder(brass,[-6.6,.08,-.5],.35,.1);cylinder(brass,[-6.6,1.65,-.5],.035,3.2);
  add(new T.CylinderGeometry(.3,.58,.65,24,1,true),mat('#f5deb1',{side:T.DoubleSide,emissive:'#dca45c',emissiveIntensity:.18}),[-6.6,3,-.5]);
  oval(bulb,[-6.6,2.9,-.5],[.1,.16,.1]);

  // Presents and a string of warm lights around the room.
  const ornament=mat('#c29b52',{metalness:.75,roughness:.18});
  const garland=[];
  for(let i=0;i<100;i++){
    const h=.7+i*.037,a=i*.34,r=1.36*(1-h/5.3);
    const p=[4+Math.cos(a)*r,h,-2+Math.sin(a)*r];garland.push(p);
    if(i%4===0)oval(bulb,p,[.04,.04,.04]);
    if(i%7===0){const x=p[0],y=p[1]-.12,z=p[2];oval(i%2?berry:ornament,[x,y,z],[.095,.11,.095]);box(brass,[x,y+.12,z],[.04,.04,.04]);}
  }
  tube(brass,garland,.012);
  for(let i=0;i<5;i++){
    const x=3.3+(i%3)*.62,z=-1.2+Math.floor(i/3)*.7,h=.36+(i%2)*.2;
    round(i%2?red:velvet,[x,h/2,z],[.52,h,.5],.025);
    box(brass,[x,h/2+.01,z],[.07,h+.03,.52]);box(brass,[x,h+.02,z],[.54,.035,.07]);
    for(const side of [-1,1]){const bow=add(new T.TorusGeometry(.08,.015,5,14),brass,[x+side*.07,h+.09,z]);bow.rotation.y=side*.5;}
  }
  const wire=[];for(let i=0;i<=40;i++){const x=-7+i*.35,y=5.75-.32*Math.abs(Math.sin(i/40*Math.PI*3));wire.push([x,y,-4.55]);if(i%2===0)oval(bulb,[x,y-.08,-4.55],[.035,.055,.035]);}tube(black,wire,.012);

  // Batch all fixed details by material. Hundreds of props become a few dozen draws.
  const buckets=new Map();
  for(const mesh of [...furniture.children]){
    mesh.updateMatrix();const geometry=mesh.geometry.clone().applyMatrix4(mesh.matrix);
    if(!buckets.has(mesh.material))buckets.set(mesh.material,[]);buckets.get(mesh.material).push(geometry);
    furniture.remove(mesh);if(mesh.geometry!==sphere&&mesh.geometry!==cube)mesh.geometry.dispose();
  }
  for(const [material,geometries] of buckets){
    // Mixed primitives have different index layouts; normalise before merging.
    const plain=geometries.map(g=>g.index?g.toNonIndexed():g);
    const geometry=mergeGeometries(plain);geometry.computeBoundingSphere();
    const mesh=new T.Mesh(geometry,material);mesh.castShadow=mesh.receiveShadow=true;furniture.add(mesh);
    plain.forEach(g=>g.dispose());geometries.forEach(g=>{if(!plain.includes(g))g.dispose();});
  }
  sphere.dispose();cube.dispose();
  const flames=[];
  const flameMaterial=new T.MeshBasicMaterial({color:'#ffb54c',transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});
  for(let i=0;i<7;i++){
    const flame=add(new T.SphereGeometry(1,10,8),flameMaterial,[fx-.7+i*.22,.68,fz+.18],[.12,.35+(i%3)*.08,.11],root);flames.push(flame);
  }
  const embersGeo=new T.BufferGeometry(),embers=new Float32Array(40*3);embersGeo.setAttribute('position',new T.BufferAttribute(embers,3));
  const sparks=new T.Points(embersGeo,new T.PointsMaterial({color:'#ffc477',size:.035,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));root.add(sparks);
  const fireLight=new T.PointLight('#ff9d44',35,12,2);fireLight.position.set(fx,1.1,fz+1);root.add(fireLight);
  const readingLight=new T.PointLight('#ffd7a0',17,9,2);readingLight.position.set(-6.6,2.85,-.5);root.add(readingLight);
  const moonLight=new T.PointLight('#94bfff',12,9,2);moonLight.position.set(wx,3.7,-3.7);root.add(moonLight);
  const fill=new T.SpotLight('#ffe4bc',55,23,Math.PI/3,.7,1.5);fill.position.set(0,6,5);fill.target.position.set(0,0,0);fill.castShadow=true;fill.shadow.mapSize.set(1024,1024);fill.shadow.bias=-.0003;fill.shadow.normalBias=.035;fill.shadow.camera.near=.5;fill.shadow.camera.far=24;root.add(fill,fill.target);
  return { root, update(time,progress,low,reduced){
    root.visible=progress>2.7&&progress<6.1;
    if(!root.visible)return;
    fill.castShadow=!low;
    const t=reduced?0:time;
    flames.forEach((flame,i)=>{flame.scale.y=.3+(i%3)*.1+Math.sin(t*7+i)*.08;flame.rotation.z=Math.sin(t*4+i)*.15;});
    fireLight.intensity=34+Math.sin(t*9)*3+Math.sin(t*13)*2;
    for(let i=0;i<40;i++){const age=(t*.4+i/40)%1;embers[i*3]=fx+Math.sin(i*2.4+t)*.35;embers[i*3+1]=.55+age*1.8;embers[i*3+2]=fz+.2+Math.cos(i)*.12;}
    embersGeo.attributes.position.needsUpdate=true;embersGeo.setDrawRange(0,low?12:40);
  }};
}
