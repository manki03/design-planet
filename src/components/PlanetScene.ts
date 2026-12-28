import * as T from "three";
import { Planet } from "./Planet";
export function PlanetScene(
  canvas: HTMLCanvasElement,
  pins: HTMLElement[],
  open: (i: number) => void,
  paused: () => boolean,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 800);
  camera.position.z = 400;
  const { root, anchors, flight, animateWeather } = Planet();
  const sun = new T.DirectionalLight(0xfff2d1, 2.25);
  sun.position.set(-150, 220, 180);
  Object.assign(sun.shadow.camera, {
    left: -130,
    right: 130,
    top: 130,
    bottom: -130,
  });
  const resolution = canvas.clientWidth < 740 ? 1024 : 2048;
  sun.shadow.mapSize.set(resolution, resolution);
  sun.shadow.normalBias = 0.38;
  sun.castShadow = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  const rim = new T.DirectionalLight(0x75edff, 3);
  rim.position.set(1, 1, -1);
  scene.add(
    root,
    flight,
    sun,
    rim,
    new T.HemisphereLight(0xe4f6ff, 0xa7befa, 1.52),
  );
  const halo = new T.Mesh(
    new T.SphereGeometry(102, 96, 64),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        "varying float f; void main(){f=pow(1.-abs(normal.z),3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "varying float f;void main(){gl_FragColor=vec4(.34,.86,1.,f);}",
    }),
  );
  scene.add(halo);
  let scale = 1,
    w = 0,
    h = 0,
    down = false,
    x = 0,
    y = 0,
    travel = 0,
    last = 0,
    hold = 0,
    hover = -1;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  function resize() {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    scale = Math.min(w / 252, h / 282);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
    renderer.setSize(w, h, false);
    Object.assign(camera, {
      left: -w / 2 / scale,
      right: w / 2 / scale,
      top: h / 2 / scale,
      bottom: -h / 2 / scale,
    });
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  const highlight = new T.PointLight(0xffee98, 0, 50);
  scene.add(highlight);
  function focus(i: number) {
    hover = i;
    canvas.style.cursor = i < 0 ? "grab" : "pointer";
    highlight.intensity = i < 0 ? 0 : 1700;
    if (i >= 0) hold = performance.now() + 900;
  }
  pins.forEach((p, i) => {
    p.onpointerenter = () => focus(i);
    p.onpointerleave = () => focus(-1);
  });
  function hit(e: PointerEvent) {
    const a = (e.clientX - w / 2) / scale / 104,
      b = (h / 2 - e.clientY) / scale / 104;
    if (a * a + b * b > 1) return -1;
    const v = new T.Vector3(a, b, Math.sqrt(1 - a * a - b * b)).applyQuaternion(
      root.quaternion.clone().invert(),
    );
    return anchors.findIndex((n) => n.dot(v) > 0.914);
  }
  canvas.onpointerdown = (e) => {
    down = true;
    travel = 0;
    x = e.clientX;
    y = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    focus(-1);
  };
  canvas.onpointermove = (e) => {
    if (!down) {
      focus(hit(e));
      return;
    }
    const dx = e.clientX - x,
      dy = e.clientY - y;
    travel += Math.hypot(dx, dy);
    x = e.clientX;
    y = e.clientY;
    root.rotateOnWorldAxis(
      new T.Vector3(dy, dx, 0).normalize(),
      Math.hypot(dx, dy) / scale / 99,
    );
  };
  canvas.onpointerup = (e) => {
    down = false;
    hold = performance.now() + 2500;
    const i = hit(e);
    if (travel < 6 && i >= 0) open(i);
  };
  canvas.onpointercancel = () => (down = false);
  renderer.setAnimationLoop((time) => {
    const dt = Math.min(50, time - last);
    last = time;
    if (document.hidden || paused()) {
      hold = time + 1800;
      return;
    }
    if (!reduced.matches) {
      animateWeather(dt / 1000);
      flight.rotation.z += dt * 0.00019;
    }
    if (!down && hover < 0 && time > hold && !reduced.matches)
      root.rotateOnWorldAxis(new T.Vector3(0, 1, 0), dt * 0.000042);
    anchors.forEach((n, i) => {
      const v = n.clone().applyQuaternion(root.quaternion),
        p = pins[i];
      p.hidden = v.z < 0.31;
      if (p.hidden) return;
      p.style.left =
        Math.max(
          p.offsetWidth / 2 + 6,
          Math.min(w - p.offsetWidth / 2 - 6, w / 2 + v.x * scale * 112),
        ) + "px";
      p.style.top =
        h / 2 - v.y * scale * 112 - Math.max(0, v.y) * scale * 32 + "px";
      p.classList.toggle("active", hover === i);
      if (hover === i) highlight.position.copy(v.multiplyScalar(127));
    });
    renderer.render(scene, camera);
  });
  return () => {
    window.removeEventListener("resize", resize);
    renderer.setAnimationLoop(null);
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
        if (o instanceof T.InstancedMesh) o.dispose();
      }
    });
    renderer.dispose();
  };
}
