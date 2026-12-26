import * as T from "three";
import { CONFIG } from "./config.js";
export function atmosphere(scene) {
  const material = new T.PointsMaterial({
    color: "#ffe1a6",
    size: 0.08,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const make = (positions, mat = material) => {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    const p = new T.Points(g, mat);
    scene.add(p);
    return p;
  };
  const trail = make(new Float32Array(240 * 3));
  const heart = [];
  for (let i = 0; i < 400; i++) {
    const a = (i / 400) * Math.PI * 2;
    heart.push(
      (16 * Math.sin(a) ** 3) / 3,
      (13 * Math.cos(a) -
        5 * Math.cos(2 * a) -
        2 * Math.cos(3 * a) -
        Math.cos(4 * a)) /
        3,
      0,
    );
  }
  const fireworks = make(
    heart,
    new T.PointsMaterial({
      color: "#f2a6ac",
      size: 0.13,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  fireworks.position.set(0, -9, -95);
  const c = document.createElement("canvas");
  c.width = 1200;
  c.height = 220;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "white";
  ctx.textAlign = "center";
  ctx.font = "48px Georgia";
  ctx.fillText(`${CONFIG.recipient} ơi, Giáng sinh an lành`, 600, 115);
  const pixels = ctx.getImageData(0, 0, c.width, c.height).data,
    letters = [];
  for (let y = 0; y < c.height; y += 3)
    for (let x = 0; x < c.width; x += 3)
      if (pixels[(y * c.width + x) * 4 + 3] > 100)
        letters.push((x - 600) * 0.022, -16 + (220 - y) * 0.022, -94);
  const fireflies = make(letters);
  const aurora = new T.Mesh(
    new T.PlaneGeometry(85, 20, 70, 15),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
      uniforms: { time: { value: 0 } },
      vertexShader:
        "varying vec2 vUv;uniform float time;void main(){vUv=uv;vec3 p=position;p.z+=sin(p.x*.18+time*.25)*3.;p.y+=sin(p.x*.12+time*.2)*3.;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
      fragmentShader:
        "varying vec2 vUv;uniform float time;void main(){float a=pow(sin(vUv.y*3.14159),3.)*(.3+.2*sin(vUv.x*45.+time));gl_FragColor=vec4(mix(vec3(.12,.7,.5),vec3(.35,.23,.65),vUv.y),a*.32);}",
    }),
  );
  aurora.position.set(0, 17, -40);
  scene.add(aurora);
  const smoke = [];
  for (let i = 0; i < 12; i++) {
    const s = new T.Mesh(
      new T.SphereGeometry(0.4, 8, 6),
      new T.MeshBasicMaterial({
        color: "#a2b3bb",
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    );
    scene.add(s);
    smoke.push(s);
  }
  return {
    update(t, progress, sleigh, reduced) {
      aurora.material.uniforms.time.value = reduced ? 0 : t;
      fireflies.visible = fireworks.visible = progress > 7;
      fireflies.material.opacity = 0.65 + Math.sin(t) * 0.2;
      const cycle = reduced ? 1 : (t % 4) / 4;
      fireworks.scale.setScalar(0.15 + cycle * 1.2);
      fireworks.material.opacity = 1 - cycle;
      smoke.forEach((s, i) => {
        const a = (t * 0.4 + i * 0.3) % 4;
        s.position.set(1 + Math.sin(a) * 0.3, -2 + a, 0);
        s.scale.setScalar(0.5 + a * 0.5);
        s.material.opacity = (1 - a / 4) * 0.15;
      });
      const pos = trail.geometry.attributes.position;
      for (let i = 0; i < 240; i++) {
        const age = i / 240;
        pos.setXYZ(
          i,
          sleigh.position.x - age * 7,
          sleigh.position.y + Math.sin(age * 15 + t) * 0.2,
          sleigh.position.z + (Math.random() - 0.5) * age,
        );
      }
      pos.needsUpdate = true;
      trail.visible = progress < 2;
    },
  };
}
