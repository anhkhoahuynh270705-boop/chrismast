import * as T from 'three';
import { CONFIG } from './config.js';

function canvasMap(width, height, draw) {
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  draw(canvas.getContext('2d'),width,height);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  return texture;
}
export function createMemoryTunnel() {
  const root=new T.Group();root.name='Memory tunnel';
  const targets=[],frames=[];
  const paper=new T.MeshStandardMaterial({color:'#f3e8d0',roughness:.82});
  const gold=new T.MeshStandardMaterial({color:'#bc9157',metalness:.65,roughness:.28,emissive:'#6b4922',emissiveIntensity:.3});
  const geometry=new T.CylinderGeometry(6,6,80,48,1,true);
  const wall=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#142a3b',side:T.BackSide,roughness:.65,metalness:.2}));wall.rotation.x=Math.PI/2;wall.position.set(0,-20,-39);root.add(wall);
  const glow=new T.MeshBasicMaterial({color:'#d9bd83',transparent:true,opacity:.5});
  const ringGeometry=new T.TorusGeometry(5.3,.018,5,64);
  for(let i=0;i<16;i++){const ring=new T.Mesh(ringGeometry,glow);ring.position.set(0,-20,-4-i*5);root.add(ring);}
  for(let side=0;side<3;side++){
    const points=[];for(let i=0;i<=220;i++){const z=-3-i*.34,a=i*.045+side*Math.PI*2/3;points.push(new T.Vector3(Math.cos(a)*5,-20+Math.sin(a)*5,z));}
    const rail=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),220,.025,5,false),glow);root.add(rail);
  }
  const particles=new Float32Array(600*3);
  for(let i=0;i<600;i++){const a=i*2.399,r=4.4+Math.sin(i*7)*.5;particles[i*3]=Math.cos(a)*r;particles[i*3+1]=-20+Math.sin(a)*r;particles[i*3+2]=-4-i/600*75;}
  const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(particles,3)),new T.PointsMaterial({color:'#ffe1ad',size:.055,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending}));root.add(dust);
  const loader=new T.TextureLoader();
  CONFIG.memories.forEach((memory,i)=>{
    const group=new T.Group();const side=i%2===0?-1:1;
    const spacing = CONFIG.memories.length > 1 ? 45.5 / (CONFIG.memories.length - 1) : 0;
    group.position.set(side*2.7,-20+(i%3-1)*.28,-16-i*spacing);group.rotation.y=-side*.28;group.rotation.z=side*.045;
    const frame=new T.Mesh(new T.BoxGeometry(2.7,3.25,.11),paper);group.add(frame);
    const border=new T.Mesh(new T.BoxGeometry(2.78,3.33,.06),gold);border.position.z=-.065;group.add(border);
    const placeholder=canvasMap(512,512,(c,w,h)=>{
      const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,['#456b75','#676580','#64765b','#8b6d65'][i%4]);gradient.addColorStop(1,'#132d37');c.fillStyle=gradient;c.fillRect(0,0,w,h);
      c.fillStyle='#e7d3a7';c.beginPath();c.arc(355,105,48,0,Math.PI*2);c.fill();
      c.fillStyle='#1a3941';c.beginPath();c.moveTo(0,410);c.lineTo(160,170);c.lineTo(330,420);c.lineTo(450,240);c.lineTo(512,400);c.lineTo(512,512);c.lineTo(0,512);c.fill();
      c.fillStyle='#e9dfca';c.textAlign='center';c.font='24px Georgia';c.fillText(`Kỷ niệm ${String(i+1).padStart(2,'0')}`,w/2,455);
    });
    const photoMaterial=new T.MeshBasicMaterial({map:placeholder});
    const photo=new T.Mesh(new T.PlaneGeometry(2.38,2.38),photoMaterial);photo.position.set(0,.27,.061);group.add(photo);
    loader.load(memory.src,texture=>{
      texture.colorSpace=T.SRGBColorSpace;const aspect=texture.image.width/texture.image.height;
      if(aspect>1){texture.repeat.x=1/aspect;texture.offset.x=(1-texture.repeat.x)/2;}else{texture.repeat.y=aspect;texture.offset.y=(1-aspect)/2;}
      texture.anisotropy=4;photoMaterial.map=texture;photoMaterial.needsUpdate=true;placeholder.dispose();
    },undefined,()=>{});
    const caption=canvasMap(768,160,(c,w,h)=>{
      c.fillStyle='#f3e8d0';c.fillRect(0,0,w,h);c.fillStyle='#3f4b43';c.textAlign='center';c.font='32px Georgia';
      c.fillText(memory.title,w/2,56,w-42);c.fillStyle='#777461';c.font='22px Georgia';c.fillText(memory.caption,w/2,105,w-42);
      c.font='16px sans-serif';c.fillText(`${String(i+1).padStart(2,'0')} / ${CONFIG.memories.length}`,w/2,140);
    });
    const label=new T.Mesh(new T.PlaneGeometry(2.48,.52),new T.MeshBasicMaterial({map:caption}));label.position.set(0,-1.23,.061);group.add(label);
    group.userData.memoryIndex=i;frame.userData.memoryIndex=i;photo.userData.memoryIndex=i;label.userData.memoryIndex=i;
    targets.push(frame,photo,label);frames.push(group);root.add(group);
  });
  const ambient=new T.HemisphereLight('#d5e5ff','#756048',2);root.add(ambient);
  const exit=new T.Mesh(new T.TorusGeometry(3,.12,8,64),new T.MeshBasicMaterial({color:'#e6c48a'}));exit.position.set(0,-20,-72);root.add(exit);
  const raycaster=new T.Raycaster();
  return {root,
    update(t,progress,reduced){root.visible=progress>4.65&&progress<7.98;if(root.visible){dust.material.opacity=reduced?.7:.6+Math.sin(t*.7)*.12;frames.forEach((frame,i)=>{const mobile=innerWidth<700;frame.position.x=(i%2?1:-1)*(mobile?1.4:2.7);frame.scale.setScalar(mobile?.65:1);frame.rotation.z=(i%2?1:-1)*.045+(reduced?0:Math.sin(t*.6+i)*.012);});}},
    pick(x,y,camera){if(!root.visible)return -1;root.updateMatrixWorld(true);raycaster.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);return raycaster.intersectObjects(targets,false)[0]?.object.userData.memoryIndex??-1;},
  };
}
