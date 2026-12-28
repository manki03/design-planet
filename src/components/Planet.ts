import * as T from "three";
import { territories } from "../data/territories";
const V = T.Vector3,
  up = new V(0, 1, 0);
export function Planet() {
  let seed = 301;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const root = new T.Group();
  const anchors = territories.map((t) => new V(...t.position).normalize());
  const shapes = {
    ball: new T.SphereGeometry(1, 12, 9),
    box: new T.BoxGeometry(1, 1, 1),
    cone: new T.ConeGeometry(1, 1, 9),
    tube: new T.CylinderGeometry(1, 1, 1, 16),
    rock: new T.DodecahedronGeometry(1),
  };
  type Shape = keyof typeof shapes;
  let batches = new Map<Shape, [T.Matrix4, string][]>();
  const dummy = new T.Object3D();
  let frame = new T.Matrix4();
  function orient(n: T.Vector3, r = 100) {
    frame
      .makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up, n))
      .setPosition(n.clone().multiplyScalar(r));
  }
  function add(
    s: Shape,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    angle = 0,
  ) {
    dummy.position.set(x, y, z);
    dummy.scale.set(w, h, d);
    dummy.rotation.set(0, 0, angle);
    dummy.updateMatrix();
    if (!batches.has(s)) batches.set(s, []);
    batches
      .get(s)!
      .push([new T.Matrix4().multiplyMatrices(frame, dummy.matrix), c]);
  }
  const { sin, cos } = Math;
  function height(p: T.Vector3) {
    const { x, y, z } = p;
    let a = 0;
    for (const n of anchors) a = Math.max(a, n.dot(p));
    const noise = (k: number) =>
      sin(k * x + 2) * cos(k * y + 1) +
      sin(k * z) * cos(k * x - 1) +
      sin(k * y) * cos(k * z + 2);
    return Math.max(
      0.94 - a < 0 ? 3 : -10,
      (a - 0.836) * 39 +
        noise(6) * 2 +
        noise(14) * 0.92 +
        noise(36) * 0.38 +
        noise(84) * 0.15,
    );
  }
  const geo = new T.BoxGeometry(2, 2, 2, 140, 140, 140);
  const pos = geo.attributes.position,
    colors = [],
    depths = [];
  for (let i = 0; i < pos.count; i++) {
    const n = new V().fromBufferAttribute(pos, i).normalize(),
      h = height(n);
    const r = 100 + (h < 0 ? 0 : Math.min(h, 5) + Math.max(0, h - 5) * 0.24);
    const c = new T.Color("#095ab9");
    if (h < 0) c.lerp(new T.Color("#10e1dc"), Math.exp(h * 0.56));
    else if (h < 0.27) c.set("#dcffff");
    else if (h < 1.38) c.set("#ffdf97");
    else if (h < 2) c.set("#ae8658");
    else
      c.set("#a8d943").lerp(new T.Color("#23884b"), Math.min(1, (h - 2) / 6));
    c.multiplyScalar(0.95 + rand() * 0.1);
    pos.setXYZ(i, n.x * r, n.y * r, n.z * r);
    depths.push(-h);
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  const globe = new T.Mesh(
    geo,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.72 }),
  );
  geo.setAttribute("depthBelowSea", new T.Float32BufferAttribute(depths, 1));
  const seconds = { value: 0 };
  globe.material.onBeforeCompile = (shader) => {
    shader.uniforms.seconds = seconds;
    const varyings = "varying vec3 surfacePoint; varying float seaDepth;\n";
    shader.vertexShader =
      varyings +
      "attribute float depthBelowSea;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      surfacePoint=position;
      seaDepth=depthBelowSea;
    `,
      );
    shader.fragmentShader =
      varyings +
      "uniform float seconds;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      if(seaDepth>0.0){
        vec3 p=surfacePoint;
        float t=seconds;
        float swell=sin(p.y*1.65+p.z*.55-t*2.1+sin(p.x*.62+t*.7)+sin(p.z*.83-t));
        float ripple=sin(p.x*.97+p.y*2.31+p.z*.65-t*2.9+sin(p.z+p.y*.57+t));
        float crest=smoothstep(1.48,1.98,swell+ripple);
        float foam=(1.0-smoothstep(0.0,1.7,seaDepth))*smoothstep(.62,1.,cos(seaDepth*6.+t*2.6+.35*swell));
        diffuseColor.rgb*=1.+.085*swell+.055*ripple;
        diffuseColor.rgb+=vec3(.57,.91,1.)*(crest*.39+foam*.56);
      }
    `,
      );
  };
  globe.receiveShadow = true;
  root.add(globe);
  const white = "#fff9ea",
    red = "#ef4623",
    wood = "#854623",
    dark = "#244368";
  function mountain(x: number, z: number, h: number) {
    add("cone", "#827d78", x, h * 0.41, z, h * 0.64, h, h * 0.58);
    add("cone", white, x, h * 0.765, z, h * 0.19, h * 0.3, h * 0.17);
  }
  for (let i = 0; i < 4800; i++) {
    const lat = 2 * rand() - 1,
      lon = rand() * 6.283,
      r = Math.sqrt(1 - lat * lat);
    const n = new V(r * cos(lon), lat, r * sin(lon)),
      h = height(n);
    if (anchors.some((a) => a.dot(n) > 0.973)) continue;
    orient(n, 100 + Math.max(0, Math.min(h, 5)) - 0.45);
    const s = 1 + rand() * 2.2;
    if (h > 2.2) {
      if (i % 31 === 0) mountain(0, 0, s * 6);
      else if (i % 3) {
        add("tube", wood, 0, 1, 0, 0.42, 3);
        const green = ["#087451", "#17693c", "#448924", "#63ad29"][i % 4];
        if (i % 2) {
          add("cone", green, 0, s * 1.52, 0, s, s * 3);
          add("cone", green, 0, s * 2.35, 0, s * 0.77, s * 2.2);
        } else add("ball", green, 0, s * 1.45, 0, s, s * 1.37);
      }
    } else if (h > -0.8 && h < 1)
      add("rock", "#998f78", 0, 0, 0, s * 0.6, s * 0.55);
    else if (h < -1 && i % 3 === 0)
      add("ball", "#69cef4", 0, 0.46, 0, s * 0.76, 0.085, 0.15);
  }
  anchors.forEach((n, i) => {
    orient(n, 103);
    const id = territories[i].id;
    if (id === "city") {
      for (let j = 0; j < 12; j++) {
        const x = ((j % 4) - 1.5) * 7,
          z = (Math.floor(j / 4) - 1) * 8,
          h = [11, 21, 30, 15, 14, 26, 17, 9, 7, 10, 6, 9][j];
        add("box", j % 3 ? white : "#5587aa", x, h / 2 - 1, z, 5, h + 2, 6);
        for (let y = 2; y < h; y += 2)
          add("box", j % 3 ? "#3f87bb" : "#96eaff", x, y, z, 5.1, 1.2, 6.1);
        add("box", white, x, h, z, 5.4, 1, 6.4);
        if (h > 20) add("tube", red, x, h + 3, z, 0.23, 6);
      }
      // Tree-lined avenue along the waterfront
      for (let x = -12; x <= 12; x += 4) {
        add("tube", wood, x, 4, 14, 0.45, 6);
        add("ball", "#58ba62", x, 8, 14, 2.4);
      }
    } else if (id === "port") {
      for (let j = 0; j < 5; j++)
        add("tube", j % 2 ? red : white, 0, j * 4 + 1, 0, 5 - j * 0.5, 4);
      add("tube", dark, 0, 19, 0, 5, 1);
      add("tube", "#ffbf30", 0, 22, 0, 3, 5);
      add("cone", red, 0, 26, 0, 5, 4);
      for (let j = 0; j < 10; j++) add("box", wood, -9, 0, j * 2, 5, 1, 1.85);
    } else if (id === "lab") {
      add("tube", white, 0, 4, 0, 13, 10);
      add("ball", "#7573e8", 0, 8, 0, 12);
      add("tube", dark, 0, 8, 0, 13.4, 2);
      add("box", "#c1efff", 0, 15, 0, 3, 10, 18);
      for (const x of [-15, 15]) {
        add("tube", dark, x, 8, 0, 0.7, 16);
        add("ball", "#69ffed", x, 17, 0, 2);
        for (let j = 0; j < 3; j++)
          add("tube", white, x, 12 + j * 1.6, 0, 1.7, 0.6);
      }
    } else if (id === "peak") {
      mountain(0, 0, 32);
      mountain(-13, 6, 18);
      add("tube", dark, 0, 31, 0, 0.35, 10);
      add("box", red, 3, 35, 0, 6, 3, 0.4);
      for (let j = 0; j < 125; j++) {
        const a = j * 0.14,
          r = 18 - j * 0.115;
        add("box", white, r * cos(a), j * 0.2, r * sin(a), 2.6, 0.65, 2.6);
      }
    } else if (id === "award") {
      add("box", white, 0, 0, 0, 29, 4, 20);
      for (let x = -12; x <= 12; x += 4)
        for (const z of [-7, 7]) add("tube", white, x, 7, z, 1, 13);
      add("box", white, 0, 14, 0, 29, 3, 20);
      for (let j = 0; j < 5; j++) {
        add("box", white, 0, 1 - j * 0.65, 11 + j * 1.6, 16 + j * 2, 2, 2);
        add("box", red, 0, 2.1 - j * 0.65, 11 + j * 1.6, 6, 0.35, 2);
      }
      add("ball", "#ffb000", 0, 16, 0, 9);
      add("cone", "#ffc423", 0, 26, 0, 2, 10);
    } else {
      add("box", "#ffce80", 0, 4, 0, 16, 10, 13);
      for (const k of [-1, 1]) {
        add("box", red, k * 5, 12, 0, 13, 2, 16, -k * 0.57);
        add("box", dark, k * 5, 5, 6.6, 3, 4, 0.5);
      }
      add("box", wood, 0, 4, 7, 4, 8, 1);
      add("box", wood, 6, 12, 3, 3, 10, 3);
      for (let j = 0; j < 4; j++)
        add("ball", white, 6 + j, 19 + j * 3, 3, 1 + j * 0.35);
      for (let j = 0; j < 12; j++)
        add(
          "box",
          "#e7c796",
          sin(j * 0.45) * 3,
          -j * 0.12,
          9 + j * 1.7,
          3,
          1,
          1.3,
        );
    }
  });
  function flush(parent: T.Group) {
    for (const [key, list] of batches) {
      const mesh = new T.InstancedMesh(
        shapes[key],
        new T.MeshStandardMaterial(),
        list.length,
      );
      list.forEach(([m, c], i) => {
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new T.Color(c));
      });
      mesh.castShadow = mesh.receiveShadow = true;
      parent.add(mesh);
    }
    batches = new Map();
  }
  flush(root);
  const clouds = [new T.Group(), new T.Group()];
  root.add(...clouds);
  function animateWeather(dt: number) {
    seconds.value += dt;
    clouds[0].rotation.y += dt * 0.065;
    clouds[1].rotation.y += dt * 0.041;
    clouds[1].rotation.z += dt * 0.017;
  }
  for (let i = 0; i < 15; i++) {
    if (i === 8) flush(clouds[0]);
    const a = i * 2.4,
      b = sin(i * 7) * 0.77;
    orient(new V(cos(a), sin(a), b).normalize(), 111 + rand() * 8);
    for (let j = -3; j <= 3; j++)
      add(
        "ball",
        "#effaff",
        j * 3,
        rand() * 2,
        rand() * 3,
        4.5,
        3 + rand() * 4 - Math.abs(j) * 0.85,
        4,
      );
  }
  flush(clouds[1]);
  const flight = new T.Group(),
    plane = new T.Group();
  function part(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const mesh = new T.Mesh(
      shapes.ball,
      new T.MeshStandardMaterial({ color: c }),
    );
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    plane.add(mesh);
  }
  part(white, 0, 0, 0, 9, 1.9, 1.9);
  part(red, -0.5, 0, 0, 2, 0.65, 10);
  part(red, 7, 0, 0, 1.3, 0.55, 4);
  part(red, 7, 1.7, 0, 1.3, 2, 0.6);
  part(dark, -5, 1, 0, 2, 1.1, 1.6);
  plane.rotation.x = 0.85;
  plane.position.y = 130;
  flight.add(plane);
  flight.rotation.z = -0.77;
  return { root, anchors, flight, animateWeather };
}
