import * as T from "three";
import { cameraPose, descentPose, smooth } from "./story.js";
import { addEffects } from "./effects.js";
import { atmosphere } from "./atmosphere.js";
import { createSanta, createReindeer, createSleigh } from "./characters.js";
import { createInterior } from "./interior.js";
import { createMemoryTunnel } from "./tunnel.js";
import { createChimney } from "./chimney.js";
export function createWorld(canvas) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  scene.fog = new T.FogExp2("#071b22", 0.012);
  const camera = new T.PerspectiveCamera(48, 1, 0.1, 250);
  const ambient = new T.HemisphereLight(0xbedfe4, 0x65503c, 2);
  scene.add(ambient);
  const sun = new T.DirectionalLight(0xd9efff, 3);
  sun.position.set(8, 20, 12);
  sun.castShadow = true;
  scene.add(sun);
  const mat = (color, glow = false) =>
    new T.MeshStandardMaterial({
      color,
      roughness: 0.65,
      metalness: 0.1,
      ...(glow ? { emissive: color, emissiveIntensity: 2 } : {}),
    });
  const snow = mat("#deeeef"),
    wood = mat("#68453b"),
    red = mat("#a93e3e"),
    gold = mat("#f3cc84", true),
    green = mat("#1b5447");
  function mesh(g, m, p, parent = scene) {
    let o = new T.Mesh(g, m);
    o.position.set(...p);
    o.castShadow = true;
    o.receiveShadow = true;
    parent.add(o);
    return o;
  }
  const box = (s, m, p, parent) => mesh(new T.BoxGeometry(...s), m, p, parent);
  const ball = (r, m, p, parent) =>
    mesh(new T.SphereGeometry(r, 20, 16), m, p, parent);
  const moonCanvas = document.createElement("canvas");
  moonCanvas.width = moonCanvas.height = 256;
  const mc = moonCanvas.getContext("2d");
  mc.fillStyle = "#c9c7b4";
  mc.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    mc.fillStyle = `rgba(70,75,72,${Math.random() * 0.2})`;
    mc.beginPath();
    mc.arc(
      Math.random() * 256,
      Math.random() * 256,
      2 + Math.random() * 12,
      0,
      Math.PI * 2,
    );
    mc.fill();
  }
  const moonTexture = new T.CanvasTexture(moonCanvas);
  ball(
    3,
    new T.MeshStandardMaterial({
      map: moonTexture,
      emissiveMap: moonTexture,
      emissive: "#dedbc0",
      emissiveIntensity: 1.3,
    }),
    [9, 12, -16],
  );
  const stars = new Float32Array(2100);
  for (let i = 0; i < stars.length; i += 3) {
    stars[i] = (Math.random() - 0.5) * 170;
    stars[i + 1] = (Math.random() - 0.3) * 95;
    stars[i + 2] = -Math.random() * 140;
  }
  scene.add(
    new T.Points(
      new T.BufferGeometry().setAttribute(
        "position",
        new T.BufferAttribute(stars, 3),
      ),
      new T.PointsMaterial({ color: "#e7dcb9", size: 0.09 }),
    ),
  );
  const treeRoots = [];
  const pineLight = mat("#2f6847");
  const pineDeep = mat("#1d4530");
  const berry = mat("#c6363e");
  const warmBulb = mat("#ffe6a8", true);
  function tree(x, y, z, s = 1) {
    const g = new T.Group();
    g.position.set(x, y, z);
    g.scale.setScalar(s);
    scene.add(g);
    treeRoots.push(g);
    mesh(new T.CylinderGeometry(0.16, 0.28, 1.9, 10), wood, [0, 0.95, 0], g);
    mesh(new T.SphereGeometry(0.65, 10, 6), snow, [0, 0.05, 0], g).scale.set(1.2, 0.28, 1.2);
    for (let i = 0; i < 5; i++) {
      const r = 1.68 - i * 0.28;
      const h = 1.75 - i * 0.16;
      const ty = 1.75 + i * 0.72;
      const tier = mesh(new T.ConeGeometry(r, h, 9), i % 2 ? pineLight : pineDeep, [0, ty, 0], g);
      tier.rotation.y = i * 0.35;
      const cap = mesh(new T.ConeGeometry(r * 0.72, h * 0.38, 9), snow, [0, ty + h * 0.32, 0], g);
      cap.rotation.y = i * 0.35;
    }
    for (let i = 0; i < 24; i++) {
      const a = i * 2.35;
      const h = 0.7 + i * 0.165;
      const r = 1.52 * (1 - h / 4.9);
      const ornamentMat = i % 4 === 0 ? warmBulb : i % 3 === 0 ? berry : gold;
      ball(i % 4 === 0 ? 0.055 : 0.07, ornamentMat, [Math.cos(a) * r, h + 1.0, Math.sin(a) * r], g);
    }
    const star = mesh(new T.OctahedronGeometry(0.22, 0), gold, [0, 5.42, 0], g);
    star.scale.set(1, 1.25, 0.45);
  }
  const houses = [];
  const darkTimber = mat("#462b21");
  const stoneBase = mat("#5b6469");
  const warmWindow = mat("#ffd791", true);
  const shutterMat = mat("#23493a");
  const iceRoofMat = new T.MeshStandardMaterial({
    color: "#d9eff7",
    roughness: 0.22,
    transparent: true,
    opacity: 0.82,
  });
  function house(x, z, s = 1) {
    let g = new T.Group();
    scene.add(g);
    g.position.set(x, -7, z);
    g.scale.setScalar(s);
    houses.push(g);
    // Stone plinth & timber-framed walls
    box([5.25, 0.45, 4.25], stoneBase, [0, -1.85, 0], g);
    box([5, 3.85, 4], wood, [0, 0.08, 0], g);
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        box([0.24, 4.0, 0.24], darkTimber, [sx * 2.46, 0.08, sz * 1.96], g);
      }
      box([0.16, 4.0, 4.12], darkTimber, [sx * 2.51, 1.88, 0], g).scale.y = 0.05;
    }
    box([5.16, 0.2, 4.16], darkTimber, [0, 1.88, 0], g);
    box([5.12, 0.16, 4.12], darkTimber, [0, -0.55, 0], g);

    // Overhanging eaves + snow-laden pyramid roof + icicles
    const eave = mesh(new T.ConeGeometry(4.32, 2.08, 4), darkTimber, [0, 2.94, 0], g);
    eave.rotation.y = Math.PI / 4;
    const roof = mesh(new T.ConeGeometry(4.24, 2.06, 4), snow, [0, 3.06, 0], g);
    roof.rotation.y = Math.PI / 4;
    const icicleGeo = new T.ConeGeometry(0.04, 0.24, 6);
    for (let i = -4; i <= 4; i++) {
      const ice = mesh(icicleGeo, iceRoofMat, [i * 0.56, 1.92 - (Math.abs(i) % 2) * 0.04, 2.86], g);
      ice.rotation.x = Math.PI;
    }

    // Recessed mullioned front windows with shutters & snowy sills
    for (const wx of [-1.42, 1.42]) {
      box([0.98, 1.28, 0.12], darkTimber, [wx, 0.35, 2.01], g);
      box([0.78, 1.08, 0.08], warmWindow, [wx, 0.35, 2.04], g);
      box([0.07, 1.12, 0.12], darkTimber, [wx, 0.35, 2.07], g);
      box([0.82, 0.07, 0.12], darkTimber, [wx, 0.35, 2.07], g);
      box([1.14, 0.12, 0.24], snow, [wx, -0.32, 2.1], g);
      for (const sh of [-1, 1]) {
        box([0.22, 1.14, 0.08], shutterMat, [wx + sh * 0.62, 0.35, 2.03], g);
      }
    }

    // Side windows
    for (const sx of [-1, 1]) {
      for (const wz of [-0.9, 0.9]) {
        box([0.1, 1.05, 0.85], darkTimber, [sx * 2.51, 0.4, wz], g);
        box([0.07, 0.86, 0.66], warmWindow, [sx * 2.54, 0.4, wz], g);
      }
    }

    // Front wooden door, doorstep, Christmas wreath & porch lantern
    box([1.15, 0.2, 0.62], stoneBase, [0, -1.78, 2.26], g);
    box([1.06, 2.05, 0.12], darkTimber, [0, -0.78, 2.01], g);
    box([0.86, 1.85, 0.09], mat("#5a3728"), [0, -0.82, 2.04], g);
    ball(0.05, gold, [0.3, -0.85, 2.12], g);
    const wreath = mesh(new T.TorusGeometry(0.22, 0.06, 6, 16), pineLight, [0, -0.4, 2.12], g);
    wreath.rotation.z = 0.2;
    ball(0.06, berry, [0, -0.62, 2.16], g);
    box([0.16, 0.22, 0.16], darkTimber, [0.72, 0.12, 2.15], g);
    ball(0.055, warmBulb, [0.72, 0.1, 2.15], g);

    if (x === 0 && z === 0) {
      const porchLight = new T.PointLight("#ffbe6b", 2.8, 12, 1.6);
      porchLight.position.set(0, 0.3, 3.2);
      g.add(porchLight);
    } else {
      const hc = mat("#6a4033");
      box([0.9, 3, 0.9], hc, [1, 3, 0], g);
      box([1.1, 0.22, 1.1], mat("#7d7268"), [1, 4.45, 0], g);
      box([1.16, 0.14, 1.16], snow, [1, 4.62, 0], g);
    }
  }
  const villageGround = box([100, 0.5, 65], snow, [0, -9.3, -12]);
  house(0, 0);
  house(-10, -7, 0.8);
  house(10, -10, 0.9);
  for (let i = 0; i < 24; i++)
    tree(
      (i % 2 ? 1 : -1) * (5 + Math.random() * 23),
      -9,
      -Math.random() * 30,
      0.6 + Math.random() * 0.6,
    );
  const sleigh = createSleigh();
  scene.add(sleigh);
  for (const rz of [-0.8, 0.8]) {
    const reinCurve = new T.CatmullRomCurve3([
      new T.Vector3(1.25, 0.28, rz * 0.72),
      new T.Vector3(4.5, 0.18, rz),
      new T.Vector3(7.9, 0.45, rz),
    ]);
    mesh(new T.TubeGeometry(reinCurve, 20, 0.018, 5, false), gold, [0, 0, 0], sleigh);
  }
  const santas = [];
  const santaHeads = [];
  function santa(parent, position) {
    const character = createSanta();
    character.group.position.set(...position);
    parent.add(character.group);
    santas.push(character.group);
    santaHeads.push(character.head);
    return character;
  }
  const flyingSantaRig = santa(sleigh, [0, 0.3, 0]);
  const flyingSanta = flyingSantaRig.group;
  flyingSanta.rotation.y = .3;
  flyingSantaRig.arms[0].rotation.x = -0.55;
  flyingSantaRig.arms[1].rotation.x = -0.85;
  const deer = [];
  const legs = [];
  for (let i = 0; i < 8; i++) {
    const character = createReindeer({ redNose: i === 6 });
    sleigh.add(character.group);
    deer.push(character.group);
    character.group.position.set(2 + Math.floor(i / 2) * 1.85, 0, i % 2 ? -.8 : .8);
    legs.push(...character.legs);
  }
  // Soft fill lifts the faces while preserving the moonlit atmosphere.
  const portraitFill = new T.DirectionalLight('#ffe2bd', 1.2);
  portraitFill.position.set(4, 7, 15);
  scene.add(portraitFill);
  const interior = createInterior();
  scene.add(interior.root);
  const memoryTunnel = createMemoryTunnel();
  scene.add(memoryTunnel.root);
  tree(4, -22, -2, 1.1);
  const gift = new T.Group();
  const giftGold = new T.MeshStandardMaterial({color:'#e6bc70',metalness:.72,roughness:.27});
  gift.position.set(0, -21, 1);
  scene.add(gift);
  box([1.5, 1.2, 1.5], red, [0, 0, 0], gift);
  const lid = box([1.65, 0.2, 1.65], giftGold, [0, 0.7, 0], gift);
  box([0.18, 1.3, 1.55], giftGold, [0, 0, 0], gift);
  const visitingSantaRig = santa(scene, [-2, -21.8, 0]);
  const visitingSanta = visitingSantaRig.group;
  visitingSanta.visible = false;
  for (let i = 0; i < 60; i++) {
    let a = i * 0.55;
    ball(0.06, gold, [Math.cos(a) * 4, -20 + Math.sin(a) * 4, -10 - i], scene);
  }
  const snowGeo = new T.BufferGeometry();
  const sp = new Float32Array(900);
  for (let i = 0; i < sp.length; i++) sp[i] = (Math.random() - 0.5) * 65;
  snowGeo.setAttribute("position", new T.BufferAttribute(sp, 3));
  const snowfall = new T.Points(
      snowGeo,
      new T.PointsMaterial({
        size: 0.08,
        color: "#e4f3f4",
        transparent: true,
        opacity: 0.7,
      }),
    );
  scene.add(snowfall);
  const effects = addEffects(renderer, scene, camera);
  effects.replace("santa", santas);
  effects.replace("reindeer", deer);
  effects.replace("house", houses);
  const ambience = atmosphere(scene);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chimney = createChimney(snow);
  scene.add(chimney);
  const bow = new T.Group();
  gift.add(bow);
  for (let side of [-1, 1]) {
    let loop = mesh(
      new T.TorusGeometry(0.3, 0.055, 8, 24),
      giftGold,
      [side * 0.28, 0.95, 0],
      bow,
    );
    loop.rotation.y = side * 0.5;
  }
  const giftLight = new T.PointLight("#ffe7ac", 0, 12);
  gift.add(giftLight);
  let progress = 0,
    targetProgress = 0,
    opened = false,
    paused = false;
  const clock = new T.Clock();
  function resize() {
    const aspect = innerWidth / innerHeight;
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = aspect;
    camera.fov = aspect < 1 ? Math.min(78, 48 / Math.pow(aspect, 0.48)) : 48;
    camera.updateProjectionMatrix();
    effects.resize();
  }
  resize();
  addEventListener("resize", resize);
  renderer.setAnimationLoop(() => {
    if (document.hidden || paused) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    progress = T.MathUtils.lerp(
      progress,
      targetProgress,
      reduced ? 1 : 1 - Math.exp(-delta * 5),
    );
    const descending = progress >= 2 && progress < 4;
    const descent = descentPose((progress - 2) / 2);
    const [p, l] = descending ? [descent.camera, descent.look] : cameraPose(progress);
    const pull = camera.aspect < 1 ? 1 + (1 - camera.aspect) * 0.45 : 1;
    camera.position.set(
      l[0] + (p[0] - l[0]) * pull,
      l[1] + (p[1] - l[1]) * pull,
      l[2] + (p[2] - l[2]) * pull,
    );
    camera.lookAt(...l);
    sleigh.position.set(
      progress < 2 ? (5 - Math.sin(t * 0.2) * 3) * (1 - smooth(progress - 1)) : 0,
      progress < 2 ? 5 - progress * 4 : -3,
      0,
    );
    sleigh.scale.setScalar(0.65);
    flyingSanta.visible = progress < 2;
    visitingSanta.visible = progress >= 2 && progress < 5;
    visitingSanta.position.set(...descent.santa);
    visitingSanta.scale.setScalar(descent.scale);
    visitingSanta.rotation.x = descent.tilt;
    visitingSanta.rotation.y = descent.turn;
    const climbing = !reduced && progress >= 2 && progress < 3.85;
    const climbSwing = climbing ? Math.sin(descent.climb * 2.6) : 0;
    visitingSantaRig.legs[0].rotation.x = climbSwing * 0.55;
    visitingSantaRig.legs[1].rotation.x = -climbSwing * 0.55;
    visitingSantaRig.arms[0].rotation.x = climbing ? -1.25 + climbSwing * 0.45 : -0.15;
    visitingSantaRig.arms[1].rotation.x = climbing ? -1.05 - climbSwing * 0.15 : -0.85;
    visitingSantaRig.sack.rotation.z = climbSwing * 0.08;
    villageGround.visible = progress < 2.6;
    houses.forEach(house => { house.visible = progress < 2.6; });
    treeRoots.forEach(tree => { tree.visible = tree.position.y > -15 ? progress < 2.6 : progress > 2.7 && progress < 6.1; });
    legs.forEach((x, i) => (x.rotation.z = reduced || progress >= 2 ? 0 : Math.sin(t * 7 + Math.floor(i / 4) * .5 + (i % 4 === 0 || i % 4 === 3 ? 0 : Math.PI)) * 0.42));
    santaHeads.forEach(head => { head.rotation.y = reduced ? 0 : Math.sin(t * .7) * .08; });
    const inside = smooth((progress - 3) / .7) * (1 - smooth(progress - 5));
    ambient.intensity = 2 - inside * 1.25;
    sun.intensity = 3 - inside * 2.5;
    portraitFill.intensity = 1.2 - inside * .7;
    chimney.visible = progress < 3.96;
    snowfall.visible = progress < 2.8 || progress > 6;
    interior.update(t, progress, effects.low, reduced);
    memoryTunnel.update(t, progress, reduced);
    lid.position.y = T.MathUtils.lerp(lid.position.y, opened ? 3 : 0.7, 0.07);
    lid.rotation.z = opened ? -0.3 : 0;
    for (let i = 1; i < sp.length; i += 3) {
      sp[i] -= 0.025;
      if (sp[i] < -32) sp[i] = 32;
    }
    snowGeo.attributes.position.needsUpdate = true;
    bow.scale.setScalar(opened ? Math.max(0.01, bow.scale.x - delta) : 1);
    giftLight.intensity = T.MathUtils.lerp(
      giftLight.intensity,
      opened ? 25 : 0,
      0.06,
    );
    ambience.update(t, progress, sleigh, reduced);
    snowGeo.setDrawRange(0, effects.low ? 100 : 300);
    effects.render(delta, camera.position.distanceTo(new T.Vector3(...l)));
  });
  return {
    ready: effects.ready(),
    pickMemory: (x, y) => memoryTunnel.pick(x, y, camera),
    setProgress: (p) => (targetProgress = p),
    open: () => (opened = true),
    reset: () => (opened = false),
    pause: (v) => {
      paused = v;
      clock.getDelta();
    },
  };
}
