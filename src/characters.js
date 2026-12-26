import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Shared geometry/materials, with static details batched by material for mobile GPUs.
const sphere = new T.SphereGeometry(1, 20, 14);
const cube = new T.BoxGeometry(1, 1, 1);
const material = (color, options = {}) => new T.MeshStandardMaterial({ color, roughness: .7, ...options });
const palette = {
  coat: material('#b52234'), fur: material('#fff1db'), skin: material('#efbc96'),
  blush: material('#d9867e'), white: material('#fffaf1', { roughness: .3 }),
  iris: material('#496d75', { roughness: .3 }), black: material('#181a20', { roughness: .28 }),
  gold: material('#d8a54e', { metalness: .75, roughness: .24 }),
  brown: material('#885032'), light: material('#cea277'), antler: material('#e0c49a'),
  nose: material('#d93038', { emissive: '#ff2b36', emissiveIntensity: 1.2, roughness: .2 }),
  leather: material('#4a2a1a', { roughness: .55 }),
  green: material('#1f5638', { roughness: .7 }),
  lantern: material('#ffe4a3', { emissive: '#ffba52', emissiveIntensity: 2.2, roughness: .2 }),
};
function add(parent, geometry, mat, position, scale = [1, 1, 1]) {
  const mesh = new T.Mesh(geometry, mat); mesh.position.set(...position); mesh.scale.set(...scale);
  parent.add(mesh); return mesh;
}
const oval = (g, m, p, s) => add(g, sphere, m, p, s);
const box = (g, m, p, s) => add(g, cube, m, p, s);
function line(g, m, points, radius = .025) {
  const curve = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p)));
  return add(g, new T.TubeGeometry(curve, 12, radius, 6, false), m, [0, 0, 0]);
}
function batch(group) {
  const buckets = new Map();
  for (const child of [...group.children]) {
    if (!child.isMesh) continue;
    child.updateMatrix();
    const geometry = child.geometry.clone().applyMatrix4(child.matrix);
    if (!buckets.has(child.material)) buckets.set(child.material, []);
    buckets.get(child.material).push(geometry); group.remove(child);
    if (child.geometry !== sphere && child.geometry !== cube) child.geometry.dispose();
  }
  for (const [mat, geometries] of buckets) {
    const merged = mergeGeometries(geometries);
    const mesh = new T.Mesh(merged, mat); mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh); geometries.forEach(g => g.dispose());
  }
}

export function createSanta() {
  const g = new T.Group(); g.name = 'Santa';
  oval(g, palette.coat, [0, .64, 0], [.49, .57, .36]);
  oval(g, palette.black, [0, .53, .01], [.5, .09, .365]);
  box(g, palette.gold, [0, .53, .383], [.21, .18, .04]);
  box(g, palette.black, [0, .53, .408], [.13, .1, .014]);
  for (let i=0;i<16;i++) { const a=i/16*Math.PI*2; oval(g,palette.fur,[Math.cos(a)*.39,.26,Math.sin(a)*.3],[.1,.09,.09]); }
  // Vertical fur coat placket and gold buttons
  for (let y=.33;y<=.96;y+=.08) oval(g,palette.fur,[0,y,.34],[.065,.065,.04]);
  for (let i=0;i<3;i++) oval(g,palette.gold,[0,.73+i*.13,.37],[.038,.038,.025]);
  batch(g);

  // Articulated legs for stepping over the chimney rim and climbing down
  const legs = [];
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * .21, .34, 0);
    g.add(leg);
    oval(leg, palette.coat, [0, -.18, 0], [.17, .24, .18]);
    oval(leg, palette.fur, [0, -.23, .02], [.16, .055, .17]);
    oval(leg, palette.black, [side * .01, -.32, .1], [.2, .11, .28]);
    box(leg, palette.gold, [side * .01, -.29, .24], [.07, .055, .02]);
    batch(leg);
    legs.push(leg);
  }

  // Articulated arms (left reaches for chimney/rungs, right holds the gift sack)
  const arms = [];
  for (const side of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(side * .44, .92, .01);
    g.add(arm);
    const sleeve = oval(arm, palette.coat, [side * .07, -.2, 0], [.16, .32, .17]);
    sleeve.rotation.z = side * .18;
    oval(arm, palette.fur, [side * .12, -.44, .03], [.17, .095, .18]);
    oval(arm, palette.black, [side * .13, -.55, .07], [.13, .15, .14]);
    oval(arm, palette.fur, [side * .14, -.54, .18], [.055, .08, .055]);
    batch(arm);
    arms.push(arm);
  }

  // Bulging shoulder gift sack with gold rope and peeking wrapped gifts
  const sack = new T.Group();
  sack.position.set(.26, .95, -.24);
  g.add(sack);
  oval(sack, palette.coat, [-.08, -.26, -.22], [.34, .44, .3]).rotation.z = -.25;
  oval(sack, palette.coat, [.04, -.04, -.06], [.15, .18, .15]).rotation.z = -.4;
  oval(sack, palette.gold, [-.02, .04, -.04], [.11, .045, .11]).rotation.z = -.35;
  box(sack, palette.green, [-.18, -.02, -.26], [.22, .2, .2]).rotation.z = .3;
  box(sack, palette.gold, [-.18, -.02, -.26], [.24, .04, .22]).rotation.z = .3;
  box(sack, palette.gold, [-.02, -.12, -.38], [.18, .18, .18]).rotation.y = .4;
  line(sack, palette.gold, [[.08, .08, .18], [.05, .12, .02], [-.02, .05, -.05]], .025);
  batch(sack);

  const head = new T.Group(); head.position.y = 1.2; g.add(head);
  oval(head,palette.skin,[0,.1,0],[.34,.38,.3]);
  for (const side of [-1,1]) {
    oval(head,palette.skin,[side*.34,.12,.01],[.075,.12,.07]);
    oval(head,palette.blush,[side*.23,.015,.235],[.085,.055,.025]);
    // Separate sclera, iris, pupil and catchlight keep the eyes readable close up.
    oval(head,palette.white,[side*.125,.18,.276],[.085,.074,.035]);
    oval(head,palette.iris,[side*.125,.18,.306],[.044,.05,.018]);
    oval(head,palette.black,[side*.125,.18,.321],[.024,.032,.011]);
    oval(head,palette.white,[side*.125-.012,.2,.331],[.011,.013,.007]);
    line(head,palette.fur,[[side*.055,.28,.28],[side*.13,.3,.29],[side*.21,.27,.25]],.028);
    const lens = add(head,new T.TorusGeometry(.105,.009,6,28),palette.gold,[side*.13,.17,.335]); lens.scale.y=.85;
    line(head,palette.gold,[[side*.235,.17,.335],[side*.31,.18,.2],[side*.34,.17,.04]],.009);
  }
  line(head,palette.gold,[[-.025,.17,.34],[0,.19,.36],[.025,.17,.34]],.009);
  oval(head,palette.blush,[0,.075,.335],[.085,.072,.075]);
  oval(head,palette.black,[0,-.07,.286],[.075,.035,.018]);
  oval(head,palette.fur,[-.09,-.015,.3],[.115,.05,.055]).rotation.z=.2;
  oval(head,palette.fur,[.09,-.015,.3],[.115,.05,.055]).rotation.z=-.2;
  // Layered curls taper into a full white beard without covering eyes or nose.
  for(let row=0;row<4;row++) for(let i=0;i<7-row;i++) {
    const x=(i-(6-row)/2)*.073;
    oval(head,palette.fur,[x,-.1-row*.075,.23+(.03-row*.005)],[.075,.095,.065]);
  }
  for(let i=0;i<18;i++){const a=i/18*Math.PI*2;oval(head,palette.fur,[Math.cos(a)*.32,.38,Math.sin(a)*.27],[.075,.065,.07]);}
  const hat = new T.CatmullRomCurve3([new T.Vector3(0,.4,0),new T.Vector3(.02,.61,0),new T.Vector3(.17,.78,0),new T.Vector3(.32,.67,.01)]);
  // Tapered curved hat, formed by smooth overlapping sections.
  for(let i=0;i<10;i++){const t=i/10,p=hat.getPoint(t);oval(head,palette.coat,p.toArray(),[.29*(1-t)+.025,.11,.25*(1-t)+.02]);}
  oval(head,palette.fur,[.32,.65,.01],[.105,.105,.105]);
  // Holly & gold bell accent on the hat brim
  oval(head,palette.green,[.24,.41,.24],[.06,.035,.025]).rotation.z=.4;
  oval(head,palette.coat,[.26,.4,.26],[.025,.025,.025]);
  batch(head);
  return { group:g, head, arms, legs, sack };
}

export function createReindeer({ redNose = false } = {}) {
  const g = new T.Group(); g.name = 'Reindeer';
  oval(g,palette.brown,[0,0,0],[.57,.31,.25]);
  oval(g,palette.light,[.15,-.14,0],[.36,.16,.23]);
  oval(g,palette.brown,[.36,.3,0],[.21,.39,.2]).rotation.z=.25;
  oval(g,palette.light,[.48,.25,0],[.1,.27,.16]);
  oval(g,palette.brown,[.47,.61,0],[.25,.25,.22]);
  oval(g,palette.light,[.67,.52,0],[.25,.14,.17]);
  oval(g,redNose?palette.nose:palette.black,[.87,.55,0],[.09,.075,.11]);
  oval(g,palette.white,[.896,.585,.044],[.015,.014,.02]);
  for(const side of [-1,1]) {
    oval(g,palette.white,[.55,.67,side*.189],[.105,.084,.027]);
    oval(g,palette.brown,[.58,.67,side*.213],[.056,.064,.015]);
    oval(g,palette.black,[.59,.67,side*.227],[.035,.044,.012]);
    oval(g,palette.white,[.605,.695,side*.239],[.014,.016,.006]);
    line(g,palette.brown,[[.45,.77,side*.19],[.53,.79,side*.205],[.61,.77,side*.18]],.022);
    line(g,palette.black,[[.67,.44,side*.13],[.75,.43,side*.12],[.8,.46,side*.09]],.009);
    const ear=oval(g,palette.brown,[.32,.8,side*.3],[.18,.08,.12]);ear.rotation.x=side*.4;
    oval(g,palette.blush,[.34,.825,side*.31],[.12,.034,.07]);
    line(g,palette.antler,[[.37,.8,side*.12],[.3,1.04,side*.19],[.18,1.26,side*.25],[.22,1.4,side*.28]],.035);
    line(g,palette.antler,[[.3,1.04,side*.19],[.45,1.17,side*.23],[.5,1.29,side*.26]],.025);
    line(g,palette.antler,[[.2,1.21,side*.24],[.06,1.26,side*.3],[.01,1.36,side*.33]],.023);
  }
  oval(g,palette.light,[-.58,.09,0],[.18,.1,.11]).rotation.z=-.35;
  // Fluffy chest tuft, saddle blanket, and harness straps
  oval(g,palette.fur,[.42,.15,0],[.15,.2,.17]);
  const saddle=oval(g,palette.coat,[-.02,.25,0],[.36,.11,.27]); saddle.rotation.z=-.05;
  const trim=oval(g,palette.gold,[-.02,.23,0],[.38,.09,.28]); trim.rotation.z=-.05;
  line(g,palette.leather,[[-.2,.2,.24],[-.2,-.2,.18],[-.2,-.2,-.18],[-.2,.2,-.24]],.02);
  line(g,palette.leather,[[.63,.54,.16],[.68,.55,0],[.63,.54,-.16]],.016);
  // Chest harness and twin brass sleigh bells.
  const collar=add(g,new T.TorusGeometry(.23,.038,6,24),palette.coat,[.38,.27,0]);collar.rotation.y=Math.PI/2;
  for(const side of [-1,1]) oval(g,palette.gold,[.53,.06,side*.19],[.06,.07,.06]);
  oval(g,palette.gold,[.56,.03,0],[.07,.08,.07]);
  batch(g);
  const legs=[];
  for(let i=0;i<4;i++) {
    const leg=new T.Group();leg.position.set(i%2?-.34:.33,-.12,i<2?-.17:.17);g.add(leg);
    oval(leg,palette.brown,[0,-.17,0],[.08,.23,.08]);
    oval(leg,palette.brown,[.02,-.32,0],[.065,.065,.065]);
    oval(leg,palette.light,[.035,-.42,0],[.054,.14,.056]);
    oval(leg,palette.black,[.07,-.55,0],[.098,.072,.078]);
    batch(leg);legs.push(leg);
  }
  return {group:g, legs};
}

export function createSleigh() {
  const g = new T.Group();
  g.name = 'Sleigh';
  // Sweeping curved golden runners with front curls
  for (const z of [-0.68, 0.68]) {
    line(g, palette.gold, [
      [-1.35, -0.58, z],
      [-0.6, -0.62, z],
      [0.45, -0.62, z],
      [1.28, -0.52, z],
      [1.62, -0.22, z],
      [1.55, 0.08, z],
      [1.34, 0.05, z],
    ], 0.048);
    // Vertical runner struts
    for (const x of [-0.75, 0.1, 0.85]) {
      line(g, palette.gold, [[x, -0.6, z], [x, -0.2, z * 0.88]], 0.03);
    }
  }
  // Crossbars connecting runners
  for (const x of [-0.75, 0.1, 0.85]) {
    line(g, palette.gold, [[x, -0.52, -0.68], [x, -0.52, 0.68]], 0.028);
  }
  // Sleigh hull, curved backrest, and gold trim
  box(g, palette.coat, [0.05, -0.1, 0], [2.15, 0.56, 1.24]);
  box(g, palette.coat, [1.18, 0.02, 0], [0.32, 0.48, 1.18]).rotation.z = -0.35;
  oval(g, palette.coat, [-0.98, 0.42, 0], [0.36, 0.62, 0.64]).rotation.z = 0.25;
  for (const z of [-0.64, 0.64]) {
    line(g, palette.gold, [
      [-1.08, 0.65, z],
      [-0.75, 0.26, z],
      [0.2, 0.22, z],
      [1.26, 0.28, z],
    ], 0.035);
    // Front brass lanterns
    box(g, palette.gold, [1.28, 0.42, z * 0.92], [0.14, 0.22, 0.14]);
    oval(g, palette.lantern, [1.28, 0.42, z * 0.92], [0.055, 0.075, 0.055]);
  }
  // Plush seat & festive gift pile in the back
  box(g, palette.fur, [0.15, 0.2, 0], [1.1, 0.14, 1.08]);
  box(g, palette.green, [-0.52, 0.36, -0.26], [0.46, 0.42, 0.44]);
  box(g, palette.gold, [-0.52, 0.36, -0.26], [0.48, 0.08, 0.46]);
  box(g, palette.coat, [-0.46, 0.42, 0.24], [0.42, 0.5, 0.42]);
  box(g, palette.gold, [-0.46, 0.42, 0.24], [0.08, 0.52, 0.44]);
  oval(g, palette.brown, [-0.72, 0.35, 0.02], [0.32, 0.34, 0.46]);
  batch(g);
  return g;
}
