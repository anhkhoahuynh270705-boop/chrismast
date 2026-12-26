import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

/**
 * Builds the detailed open-front brick chimney shaft and crown.
 * Uses merged brick geometries per shade so hundreds of bricks render in a few draw calls.
 */
export function createChimney(snowMaterial) {
  const root = new T.Group();
  root.name = "Detailed chimney";

  const mortarMat = new T.MeshStandardMaterial({ color: "#2d211d", roughness: 0.95 });
  const stoneMat = new T.MeshStandardMaterial({ color: "#7d7268", roughness: 0.85 });
  const ironMat = new T.MeshStandardMaterial({ color: "#23272b", metalness: 0.7, roughness: 0.4 });
  const iceMat = new T.MeshStandardMaterial({
    color: "#d9eff7",
    roughness: 0.2,
    metalness: 0.05,
    transparent: true,
    opacity: 0.82,
  });
  const brickMats = ["#7b4c3d", "#6a3f32", "#8b5946", "#57342b"].map(
    (color) => new T.MeshStandardMaterial({ color, roughness: 0.88 }),
  );

  const boxGeo = new T.BoxGeometry(1, 1, 1);
  const addBox = (material, pos, scale, parent = root) => {
    const m = new T.Mesh(boxGeo, material);
    m.position.set(...pos);
    m.scale.set(...scale);
    parent.add(m);
    return m;
  };

  // Mortar backing walls (open-front U-shape so the camera sees Santa inside).
  const shaftHeight = 18.4;
  const shaftCenterY = -12.35;
  for (const side of [-1, 1]) {
    addBox(mortarMat, [1 + side * 1.05, shaftCenterY, 0], [0.22, shaftHeight, 1.82]);
  }
  addBox(mortarMat, [1, shaftCenterY, -0.95], [2.32, shaftHeight, 0.22]);

  // Staggered running-bond bricks batched by color.
  const buckets = brickMats.map(() => []);
  const pushBrick = (bucketIdx, x, y, z, sx, sy, sz) => {
    const g = boxGeo.clone();
    g.scale(sx, sy, sz);
    g.translate(x, y, z);
    buckets[bucketIdx].push(g);
  };

  let row = 0;
  for (let y = -3.35; y >= -21.2; y -= 0.36, row++) {
    const stagger = (row % 2) * 0.28;
    const sootBias = y < -16 ? 3 : 0;

    // Back wall courses (x from -0.05 to 2.05)
    for (let i = 0; i < 4; i++) {
      const bx = 0.22 + i * 0.56 + (row % 2 ? -0.14 : 0.14);
      const bw = 0.5;
      const shade = sootBias === 3 && (i + row) % 2 === 0 ? 3 : (row * 3 + i) % 4;
      const relief = ((row + i) % 3) * 0.014;
      pushBrick(shade, bx, y, -0.93 + relief, bw, 0.3, 0.28);
    }

    // Left & right side wall courses (z from -0.75 to 0.75)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const bz = -0.56 + i * 0.56 + (stagger - 0.14);
        const shade = sootBias === 3 && (i + row) % 2 === 0 ? 3 : (row * 5 + i + (side > 0 ? 1 : 0)) % 4;
        const relief = ((row + i) % 3) * 0.014;
        pushBrick(shade, 1 + side * (1.03 - relief), y, bz, 0.28, 0.3, 0.5);
      }
    }
  }

  buckets.forEach((geos, i) => {
    if (!geos.length) return;
    const merged = mergeGeometries(geos, false);
    geos.forEach((g) => g.dispose());
    const mesh = new T.Mesh(merged, brickMats[i]);
    mesh.receiveShadow = true;
    root.add(mesh);
  });

  // Corbelled stone & brick crown at the roof opening (open-front).
  for (const side of [-1, 1]) {
    addBox(stoneMat, [1 + side * 1.12, -3.12, 0], [0.4, 0.24, 2.02]);
    addBox(brickMats[0], [1 + side * 1.16, -2.94, 0], [0.46, 0.18, 2.1]);
    addBox(snowMaterial, [1 + side * 1.16, -2.8, 0], [0.5, 0.14, 2.16]);
  }
  addBox(stoneMat, [1, -3.12, -1.02], [2.62, 0.24, 0.38]);
  addBox(brickMats[0], [1, -2.94, -1.06], [2.74, 0.18, 0.44]);
  addBox(snowMaterial, [1, -2.8, -1.06], [2.8, 0.14, 0.5]);

  // Icicles hanging under the outer crown lip.
  const icicleGeo = new T.ConeGeometry(0.045, 0.26, 6);
  for (let i = 0; i < 6; i++) {
    for (const side of [-1, 1]) {
      const ice = new T.Mesh(icicleGeo, iceMat);
      ice.position.set(1 + side * 1.32, -3.26 - (i % 2) * 0.05, -0.75 + i * 0.3);
      ice.rotation.x = Math.PI;
      root.add(ice);
    }
  }

  // Interior iron ladder rungs along the back wall.
  for (let y = -4.2; y >= -19.8; y -= 1.3) {
    addBox(ironMat, [1, y, -0.72], [0.78, 0.05, 0.05]);
    for (const side of [-1, 1]) {
      addBox(ironMat, [1 + side * 0.38, y, -0.78], [0.05, 0.05, 0.14]);
    }
  }

  // Warm hearth light rising from the bottom of the shaft to illuminate Santa & bricks.
  const hearthGlow = new T.PointLight("#ff9b54", 3.5, 16, 1.5);
  hearthGlow.position.set(1, -20.5, 0.2);
  root.add(hearthGlow);

  return root;
}
