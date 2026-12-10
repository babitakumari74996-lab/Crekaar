"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Button } from "@/components/ui";

export type ViewerMaterial = { id: number; name: string; colourHex: string; roughness: string; metalness: string };

type Props = {
  productName: string;
  productType: string | null;
  materials: ViewerMaterial[];
  posterUrl: string | null;
  glbUrl: string | null;
  dimensions: string | null;
};

function supportsWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(window.WebGLRenderingContext && (canvas.getContext("webgl2") || canvas.getContext("webgl")));
  } catch {
    return false;
  }
}

/** Procedural workshop-style proxy model. Used when no verified GLB asset exists. */
function buildModel(type: string | null) {
  const group = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: new THREE.Color("#B08A5A"), roughness: 0.55, metalness: 0.03 });
  const fabric = new THREE.MeshStandardMaterial({ color: new THREE.Color("#C9B79A"), roughness: 0.9, metalness: 0 });
  const accent = new THREE.MeshStandardMaterial({ color: new THREE.Color("#9A7B4F"), roughness: 0.35, metalness: 0.7 });
  const parts: { mesh: THREE.Mesh; base: THREE.Vector3; dir: THREE.Vector3 }[] = [];

  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, position: [number, number, number], dir: [number, number, number] = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    parts.push({ mesh, base: mesh.position.clone(), dir: new THREE.Vector3(...dir) });
    return mesh;
  };

  switch (type) {
    case "sofa":
    case "seating":
      add(new THREE.BoxGeometry(2.4, 0.4, 0.95), fabric, [0, 0.4, 0], [0, 0, 0.4]);
      add(new THREE.BoxGeometry(2.4, 0.7, 0.22), fabric, [0, 0.85, -0.36], [0, 0, -0.4]);
      add(new THREE.BoxGeometry(0.22, 0.55, 0.95), fabric, [-1.09, 0.7, 0], [-0.4, 0, 0]);
      add(new THREE.BoxGeometry(0.22, 0.55, 0.95), fabric, [1.09, 0.7, 0], [0.4, 0, 0]);
      add(new THREE.BoxGeometry(0.62, 0.12, 0.7), accent, [-0.5, 0.66, 0.05], [0, 0.4, 0]);
      add(new THREE.BoxGeometry(0.62, 0.12, 0.7), accent, [0.32, 0.66, 0.05], [0, 0.4, 0]);
      for (const x of [-1, 1]) for (const z of [-0.35, 0.35]) add(new THREE.CylinderGeometry(0.04, 0.035, 0.22, 12), wood, [x, 0.15, z]);
      break;
    case "bed":
      add(new THREE.BoxGeometry(1.9, 0.3, 2.2), wood, [0, 0.35, 0], [0, 0.3, 0]);
      add(new THREE.BoxGeometry(1.86, 0.22, 2.05), fabric, [0, 0.6, 0.05], [0, 0.5, 0]);
      add(new THREE.BoxGeometry(1.94, 1.05, 0.16), fabric, [0, 0.85, -1.08], [0, 0, -0.5]);
      add(new THREE.BoxGeometry(1.7, 0.14, 0.5), fabric, [0, 0.78, -0.75], [0, 0, -0.2]);
      break;
    case "wardrobe":
    case "storage":
      add(new THREE.BoxGeometry(1.8, 2.1, 0.6), wood, [0, 1.1, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(0.02, 1.9, 0.62), accent, [0, 1.1, 0.02], [0.3, 0, 0]);
      add(new THREE.BoxGeometry(0.06, 0.3, 0.05), accent, [-0.1, 1.15, 0.32], [0, 0, 0.2]);
      add(new THREE.BoxGeometry(0.06, 0.3, 0.05), accent, [0.1, 1.15, 0.32], [0, 0, 0.2]);
      break;
    case "modular-kitchen":
      add(new THREE.BoxGeometry(3, 0.9, 0.65), wood, [0, 0.5, 0], [0, 0, 0.3]);
      add(new THREE.BoxGeometry(3, 0.08, 0.7), accent, [0, 0.98, 0.02], [0, 0.3, 0]);
      add(new THREE.BoxGeometry(1, 1.4, 0.4), wood, [-0.6, 2.2, -0.1], [0, 0.3, -0.2]);
      add(new THREE.BoxGeometry(1, 1.4, 0.4), wood, [0.6, 2.2, -0.1], [0, 0.3, 0]);
      break;
    case "chair":
      add(new THREE.BoxGeometry(0.55, 0.07, 0.52), fabric, [0, 0.46, 0], [0, 0.3, 0]);
      add(new THREE.BoxGeometry(0.55, 0.55, 0.07), wood, [0, 0.74, -0.24], [0, 0, -0.3]);
      for (const x of [-0.23, 0.23]) for (const z of [-0.21, 0.21]) add(new THREE.CylinderGeometry(0.025, 0.022, 0.46, 10), wood, [x, 0.23, z]);
      break;
    default:
      // table / desk / furnishing
      add(new THREE.BoxGeometry(2.1, 0.08, 0.95), wood, [0, 0.74, 0], [0, 0.4, 0]);
      for (const x of [-0.9, 0.9]) for (const z of [-0.36, 0.36]) add(new THREE.BoxGeometry(0.08, 0.72, 0.08), wood, [x, 0.36, z]);
      add(new THREE.BoxGeometry(1.2, 0.05, 0.6), fabric, [0, 0.79, 0.02], [0, 0.6, 0]);
  }

  return { group, parts, primaryMaterials: [fabric, wood] };
}

export function ProductViewer({ productName, productType, materials, posterUrl, glbUrl, dimensions }: Props) {
  const mountRef = useRef<HTMLDivElement>(null);
  const primaryMaterials = useRef<THREE.MeshStandardMaterial[]>([]);
  const partsRef = useRef<{ mesh: THREE.Mesh; base: THREE.Vector3; dir: THREE.Vector3 }[]>([]);
  const groupRef = useRef<THREE.Group | null>(null);
  const spinRef = useRef({ velocity: 0, auto: false });
  const explodedRef = useRef(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [materialIndex, setMaterialIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [showDims, setShowDims] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    if (!supportsWebGL()) {
      setStatus("error");
      return;
    }
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    let disposed = false;
    let frame = 0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#f2ede4");

    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(3.4, 2.4, 4.4);
    camera.lookAt(0, 0.9, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: !isMobile, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.4 : 2));
    renderer.shadowMap.enabled = !isMobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mount.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-label", `Interactive 3D preview of ${productName}. Use arrow keys to rotate and plus or minus to zoom.`);
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.tabIndex = 0;
    renderer.domElement.style.touchAction = "none";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";

    scene.add(new THREE.HemisphereLight(0xfffaf0, 0x8a8070, 1.15));
    const key = new THREE.DirectionalLight(0xffffff, 1.5);
    key.position.set(4, 6, 4);
    key.castShadow = !isMobile;
    if (!isMobile) {
      key.shadow.mapSize.set(1024, 1024);
      key.shadow.camera.near = 1;
      key.shadow.camera.far = 20;
    }
    scene.add(key);
    const fill = new THREE.DirectionalLight(0xf4e6cf, 0.5);
    fill.position.set(-4, 2, -3);
    scene.add(fill);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 48), new THREE.MeshStandardMaterial({ color: new THREE.Color("#e3dacb"), roughness: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    ground.position.y = 0;
    scene.add(ground);

    const shadowCatcher = new THREE.Mesh(
      new THREE.PlaneGeometry(6, 6),
      new THREE.ShadowMaterial({ opacity: 0.18 }),
    );
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = 0.01;
    shadowCatcher.receiveShadow = true;
    scene.add(shadowCatcher);

    const { group, parts, primaryMaterials: primaries } = buildModel(productType);
    groupRef.current = group;
    partsRef.current = parts;
    primaryMaterials.current = primaries;
    scene.add(group);
    setStatus("ready");

    let distance = 6.4;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotX = 0;

    function updateCamera() {
      const scale = Math.max(1, distance / 6.4);
      camera.position.set(3.4 * scale, 2.4 * scale, 4.4 * scale);
      camera.lookAt(0, 0.9, 0);
    }

    function onPointerDown(e: PointerEvent) {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      spinRef.current.velocity = 0;
      renderer.domElement.setPointerCapture(e.pointerId);
    }
    function onPointerMove(e: PointerEvent) {
      if (!dragging || !groupRef.current) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      spinRef.current.velocity = dx * 0.006;
      groupRef.current.rotation.y += spinRef.current.velocity;
      targetRotX = Math.max(-0.35, Math.min(0.35, groupRef.current.rotation.x + dy * 0.004));
      groupRef.current.rotation.x = targetRotX;
    }
    function onPointerUp(e: PointerEvent) {
      dragging = false;
      if (renderer.domElement.hasPointerCapture(e.pointerId)) renderer.domElement.releasePointerCapture(e.pointerId);
    }
    function onWheel(e: WheelEvent) {
      e.preventDefault();
      distance = Math.max(3.6, Math.min(11, distance + e.deltaY * 0.0035));
      updateCamera();
    }
    function onKey(e: KeyboardEvent) {
      if (!groupRef.current) return;
      if (e.key === "ArrowLeft") { groupRef.current.rotation.y -= 0.18; e.preventDefault(); }
      if (e.key === "ArrowRight") { groupRef.current.rotation.y += 0.18; e.preventDefault(); }
      if (e.key === "ArrowUp") { groupRef.current.rotation.x = Math.max(-0.35, groupRef.current.rotation.x - 0.08); e.preventDefault(); }
      if (e.key === "ArrowDown") { groupRef.current.rotation.x = Math.min(0.35, groupRef.current.rotation.x + 0.08); e.preventDefault(); }
      if (e.key === "+" || e.key === "=") { distance = Math.max(3.6, distance - 0.5); updateCamera(); }
      if (e.key === "-") { distance = Math.min(11, distance + 0.5); updateCamera(); }
    }

    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointercancel", onPointerUp);
    renderer.domElement.addEventListener("wheel", onWheel, { passive: false });
    renderer.domElement.addEventListener("keydown", onKey);

    const resize = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(mount);

    if (glbUrl && glbUrl.startsWith("/api/")) {
      import("three/examples/jsm/loaders/GLTFLoader.js")
        .then(({ GLTFLoader }) => {
          if (disposed) return;
          new GLTFLoader().load(
            glbUrl,
            (gltf) => {
              if (disposed || !groupRef.current) return;
              group.clear();
              partsRef.current = [];
              gltf.scene.traverse((child) => {
                if ((child as THREE.Mesh).isMesh) {
                  child.castShadow = !isMobile;
                  child.receiveShadow = true;
                }
              });
              group.add(gltf.scene);
              const found: THREE.MeshStandardMaterial[] = [];
              gltf.scene.traverse((child) => {
                const mesh = child as THREE.Mesh;
                if (mesh.isMesh && mesh.material instanceof THREE.MeshStandardMaterial) found.push(mesh.material);
              });
              primaryMaterials.current = found;
            },
            undefined,
            () => { /* keep procedural fallback */ },
          );
        })
        .catch(() => { /* keep procedural fallback */ });
    }

    const clock = new THREE.Clock();
    function animate() {
      if (disposed) return;
      const delta = clock.getDelta();
      if (groupRef.current) {
        if (spinRef.current.auto && !reducedMotion) groupRef.current.rotation.y += delta * 0.35;
        if (!dragging) {
          if (Math.abs(spinRef.current.velocity) > 0.0008) {
            groupRef.current.rotation.y += spinRef.current.velocity;
            spinRef.current.velocity *= 0.94;
          }
        }
      }
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    }
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      renderer.domElement.removeEventListener("pointercancel", onPointerUp);
      renderer.domElement.removeEventListener("wheel", onWheel);
      renderer.domElement.removeEventListener("keydown", onKey);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const material = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(material)) material.forEach((m) => m.dispose());
        else material?.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentElement === mount) mount.removeChild(renderer.domElement);
    };
  }, [productType, productName, glbUrl]);

  useEffect(() => {
    const selected = materials[materialIndex];
    if (!selected) return;
    for (const material of primaryMaterials.current) {
      material.color.set(selected.colourHex);
      material.roughness = Number(selected.roughness) || 0.6;
      material.metalness = Number(selected.metalness) || 0;
      material.needsUpdate = true;
    }
  }, [materialIndex, materials]);

  useEffect(() => {
    spinRef.current.auto = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    explodedRef.current = exploded;
    for (const part of partsRef.current) {
      part.mesh.position.copy(part.base).add(part.dir.clone().multiplyScalar(exploded ? 0.55 : 0));
    }
  }, [exploded]);

  function reset() {
    if (groupRef.current) {
      groupRef.current.rotation.set(0, 0, 0);
      spinRef.current.velocity = 0;
    }
    setExploded(false);
  }

  if (status === "error") {
    return (
      <div className="border border-ink/15 bg-paper p-6">
        {posterUrl ? <img src={posterUrl} alt={`${productName} photograph`} width={800} height={600} className="mb-4 w-full object-cover" /> : null}
        <p className="font-display text-lg">3D view unavailable on this device</p>
        <p className="mt-2 text-sm text-graphite">
          WebGL could not start, so the 3D viewer has been replaced with photography. All dimensions and material details are
          listed in the Specifications and Dimensions sections below.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative">
        <div ref={mountRef} className="h-[320px] w-full touch-none bg-stone-soft sm:h-[420px] lg:h-[520px]" />
        {status === "loading" ? (
          <div className="absolute inset-0 flex items-center justify-center bg-stone-soft" aria-live="polite">
            <p className="text-xs uppercase tracking-[0.18em] text-graphite/70">Preparing 3D view…</p>
          </div>
        ) : null}
        {showDims ? (
          <div className="pointer-events-none absolute inset-0 p-4">
            <div className="absolute left-1/2 top-4 -translate-x-1/2 border border-ink/20 bg-ivory/90 px-2 py-1 text-[0.6rem] uppercase tracking-[0.1em]">
              {dimensions ?? "Dimensions not configured"}
            </div>
            <div className="absolute bottom-4 left-1/2 h-px w-2/3 -translate-x-1/2 bg-ink/40" />
            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-[0.6rem] uppercase tracking-[0.1em] text-graphite">Width</div>
            <div className="absolute right-2 top-1/2 h-1/3 w-px bg-ink/40" />
            <div className="absolute right-3 top-1/2 -translate-y-1/2 rotate-90 text-[0.6rem] uppercase tracking-[0.1em] text-graphite">Height</div>
          </div>
        ) : null}
        <p className="absolute bottom-3 left-3 border border-ink/15 bg-ivory/85 px-2 py-1 text-[0.55rem] uppercase tracking-[0.14em] text-clay">
          DEMO 3D proxy · not a production model
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {materials.length ? (
          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Switch finish">
            {materials.map((material, i) => (
              <button
                key={material.id}
                type="button"
                onClick={() => setMaterialIndex(i)}
                aria-pressed={i === materialIndex}
                className={`flex min-h-9 items-center gap-1.5 border px-2 text-[0.65rem] ${i === materialIndex ? "border-ink bg-ink text-ivory" : "border-ink/25 hover:border-ink"}`}
              >
                <span aria-hidden className="h-2.5 w-2.5 rounded-full border border-ink/20" style={{ backgroundColor: material.colourHex }} />
                {material.name}
              </button>
            ))}
          </div>
        ) : null}
        <Button size="sm" variant="secondary" onClick={() => setAutoRotate((v) => !v)} aria-pressed={autoRotate}>
          {autoRotate ? "Stop rotate" : "Auto-rotate"}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setExploded((v) => !v)} aria-pressed={exploded}>
          {exploded ? "Assemble" : "Exploded"}
        </Button>
        <Button size="sm" variant="secondary" onClick={() => setShowDims((v) => !v)} aria-pressed={showDims}>
          Dimensions
        </Button>
        <Button size="sm" variant="ghost" onClick={reset} className="border border-ink/20">Reset view</Button>
      </div>
      <p className="mt-2 text-xs text-graphite/70">
        Drag to rotate · scroll or +/− to zoom · arrow keys to rotate · R resets from the keyboard. Reduced-motion settings
        disable auto-rotation.
      </p>
    </div>
  );
}
