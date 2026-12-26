import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { BokehPass } from "three/addons/postprocessing/BokehPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { CONFIG } from "./config.js";

export function addEffects(renderer, scene, camera) {
  let low =
    CONFIG.quality === "low" ||
    (CONFIG.quality === "auto" &&
      ((navigator.deviceMemory || 8) <= 4 ||
        (navigator.hardwareConcurrency || 8) <= 4));
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(
    new T.Vector2(innerWidth, innerHeight),
    0.45,
    0.6,
    1.2,
  );
  const bokeh = new BokehPass(scene, camera, {
    focus: 24,
    aperture: 0.000025,
    maxblur: 0.003,
  });
  composer.addPass(bloom);
  composer.addPass(bokeh);
  composer.addPass(new OutputPass());
  function quality() {
    const maxDpr = innerWidth < 700 ? 1.5 : 2;
    renderer.setPixelRatio(low ? 1 : Math.min(devicePixelRatio, maxDpr));
    renderer.shadowMap.enabled = !low;
    bloom.enabled = !low;
    bokeh.enabled = !low;
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(innerWidth, innerHeight);
  }
  quality();
  const draco = new DRACOLoader().setDecoderPath(
    "https://www.gstatic.com/draco/versioned/decoders/1.5.7/",
  );
  const loader = new GLTFLoader().setDRACOLoader(draco);
  const mixers = [];
  const tasks = [];
  let completed = 0;
  function track(promise) {
    tasks.push(
      promise
        .catch((error) => console.warn("Asset fallback:", error.message))
        .finally(() => {
          completed++;
          document.querySelector("#load-percent").textContent =
            `${Math.round((completed / tasks.length) * 100)}%`;
          document.querySelector("#load-bar").style.width =
            `${(completed / tasks.length) * 100}%`;
        }),
    );
  }
  function replace(key, parents) {
    if (!CONFIG.models[key]) return;
    track(
      loader.loadAsync(CONFIG.models[key]).then((gltf) => {
        // Load independently for each instance so skinned meshes retain independent skeletons.
        parents.forEach((parent, i) => {
          const install = (asset) => {
            const object = asset.scene;
            const bounds = new T.Box3().setFromObject(object);
            const size = bounds.getSize(new T.Vector3());
            object.scale.setScalar(
              (key === "house"
                ? 5
                : key === "sleigh"
                  ? 2.5
                  : key === "santa"
                    ? 2
                    : 1.3) / Math.max(size.x, size.y, size.z),
            );
            parent.children.forEach((child) => {
              child.visible = false;
            });
            parent.add(object);
            object.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });
            if (asset.animations.length) {
              const mixer = new T.AnimationMixer(object);
              asset.animations.forEach((clip) => mixer.clipAction(clip).play());
              mixers.push(mixer);
            }
          };
          if (i === 0) install(gltf);
          else track(loader.loadAsync(CONFIG.models[key]).then(install));
        });
      }),
    );
  }
  if (CONFIG.hdri)
    track(
      new RGBELoader().loadAsync(CONFIG.hdri).then((texture) => {
        texture.mapping = T.EquirectangularReflectionMapping;
        scene.environment = texture;
        scene.environmentIntensity = 0.3;
      }),
    );
  let samples = 0,
    elapsed = 0;
  return {
    replace,
    async ready() {
      await Promise.race([
        Promise.allSettled(tasks),
        new Promise((resolve) => setTimeout(resolve, 12000)),
      ]);
    },
    resize() {
      composer.setSize(innerWidth, innerHeight);
    },
    render(delta, focus) {
      mixers.forEach((m) => m.update(delta));
      bokeh.uniforms.focus.value = focus;
      elapsed += delta;
      samples++;
      if (CONFIG.quality === "auto" && !low && samples >= 180) {
        if (samples / elapsed < 28) {
          low = true;
          quality();
        }
        samples = 0;
        elapsed = 0;
      }
      composer.render(delta);
    },
    get low() {
      return low;
    },
  };
}
