import { Color, Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import { createAtlas } from './atlas';
import { createField } from './field';
import { createMachine } from './machine';
import { createSky } from './sky';

const FOV = 32;
const CAMERA_Z = 10;
const VIEW_HEIGHT = 2 * CAMERA_Z * Math.tan((FOV * Math.PI) / 360);
const SECTIONS = ['about', 'services', 'skills', 'projects', 'resources', 'terminal', 'contact'];

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smooth = (t) => t * t * (3 - 2 * t);

export const createWorld = async ({ canvas, area, framed, still, onLost }) => {
  const narrow = window.matchMedia('(max-width: 900px)');
  const compact = narrow.matches;
  const atlas = await createAtlas();
  const renderer = new WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setClearColor(new Color(0x0b0c10));
  renderer.autoClear = true;
  let density = Math.min(window.devicePixelRatio, compact ? 1.5 : 1.75);
  renderer.setPixelRatio(density);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.z = CAMERA_Z;

  const sky = createSky({ atlas, glyphs: compact ? 60 : 150 });
  const field = createField({
    count: compact ? 6000 : 16000,
    prime: compact ? 6007 : 16001,
  });
  const machine = createMachine({ atlas, framed });
  const stand = new Group();
  stand.add(machine.engine);
  scene.add(...sky.objects, ...field.objects, machine.floor, stand);

  const pose = framed ? { x: 0.12, y: -1.36, z: 0 } : { x: 0.36, y: -0.82, z: 0.2 };
  const pointer = { x: 0, y: 0, active: false };
  const eased = { x: 0, y: 0, active: false };
  const spin = { x: 0, y: 0, vx: 0, vy: 0, held: false };
  const view = { width: 1, height: 1, unit: 1 };
  let tops = [];
  let running = false;
  let frame = 0;
  let last = 0;
  let time = 4;
  let stage = 0;
  let gain = 1;
  let pulse = 1;
  let presses = 0;
  let slow = 0;
  let measured = 0;

  const measure = () => {
    tops = SECTIONS.map((id) => {
      const section = document.getElementById(id);
      return section ? section.getBoundingClientRect().top + window.scrollY : Infinity;
    });
  };

  const readScroll = () => {
    const line = window.scrollY;
    let target = 0;
    let depth = 0;
    tops.forEach((top, i) => {
      const progress = clamp((line + view.height * 0.8 - top) / (view.height * 0.6));
      target += progress;
      if (progress > 0) depth = clamp((line - top - view.height * 0.1) / (view.height * 0.45));
      if (i === tops.length - 1 && progress > 0) depth *= 0.3;
    });
    return { target: still ? 0 : target, depth, scroll: line / view.height };
  };

  const render = (delta) => {
    const { target, depth, scroll } = readScroll();
    const follow = running ? 1 - Math.exp(-delta * 5) : 1;
    stage += (target - stage) * follow;
    gain += ((narrow.matches ? 0.5 - depth * 0.32 : 1 - depth * 0.86) - gain) * follow;
    pulse = Math.min(1, pulse + delta * 0.55);

    const box = area.getBoundingClientRect();
    const onScreen = box.bottom > -view.height * 0.35 && box.top < view.height;
    stand.visible = onScreen;
    machine.floor.visible = onScreen;
    if (onScreen) {
      const size = (Math.min(box.width, box.height) / 2) * view.unit;
      const x = (box.left + box.width / 2 - view.width / 2) * view.unit;
      const y = (view.height / 2 - box.top - box.height / 2) * view.unit;
      const away = clamp(scroll * 1.25);
      const scale = size / (framed ? 1.62 : 2.12);
      stand.position.set(x, y + Math.sin(time * 0.7) * 0.035, 0);
      stand.scale.setScalar(scale);
      if (!spin.held) {
        spin.vx *= Math.exp(-delta * 2.2);
        spin.vy *= Math.exp(-delta * 2.2);
        spin.x += spin.vx * delta - spin.x * delta * 0.5;
        spin.y += spin.vy * delta - spin.y * delta * 0.5;
      }
      stand.rotation.set(
        pose.x - eased.y * (framed ? 0.08 : 0.14) + spin.x + away * 0.45,
        pose.y + (narrow.matches && !framed ? 0.2 : 0) + eased.x * (framed ? 0.12 : 0.24) + spin.y + Math.sin(time * 0.23) * 0.07 + away * 0.3,
        pose.z,
      );
      machine.floor.position.set(x, y, -2.4);
      machine.floor.scale.setScalar(size * 2);
      machine.update({ now: time, delta, pointer: eased, open: smooth(away), still: !running });
    }
    field.update({ time, stage, gain, pointer: eased, pulse });
    sky.render(renderer, {
      time,
      scroll,
      pointer: eased,
      dim: 1 - clamp(stage) * 0.3,
    });
    renderer.render(scene, camera);
  };

  const adapt = (delta) => {
    measured += 1;
    slow += delta > 0.026 ? 1 : 0;
    if (measured < 90) return;
    if (slow > 45 && density > 0.8) {
      density = Math.max(0.75, density * 0.75);
      renderer.setPixelRatio(density);
      resize();
      if (density < 1) field.lighten(0.6);
    }
    measured = 0;
    slow = 0;
  };

  const tick = (now) => {
    const elapsed = Math.max(now - last, 0) / 1000;
    const delta = Math.min(elapsed, 0.05);
    last = now;
    time += delta;
    const follow = 1 - Math.exp(-delta * 3.5);
    eased.x += (pointer.x - eased.x) * follow;
    eased.y += (pointer.y - eased.y) * follow;
    eased.active = pointer.active;
    render(delta);
    if (elapsed < 0.2) adapt(elapsed);
    frame = requestAnimationFrame(tick);
  };

  const redraw = () => {
    if (!frame) render(0);
  };

  function resize() {
    view.width = canvas.clientWidth;
    view.height = canvas.clientHeight;
    if (!view.width || !view.height) return;
    renderer.setSize(view.width, view.height, false);
    camera.aspect = view.width / view.height;
    camera.updateProjectionMatrix();
    view.unit = VIEW_HEIGHT / view.height;
    const pixels = (view.height * renderer.getPixelRatio()) / (VIEW_HEIGHT / CAMERA_Z);
    const span = { x: VIEW_HEIGHT * camera.aspect, y: VIEW_HEIGHT };
    sky.resize({ width: view.width, height: view.height, pixels, span });
    field.resize({ pixels, span, compact: narrow.matches });
    const size = (Math.min(area.clientWidth, area.clientHeight) / 2) * view.unit;
    machine.resize({ ratio: camera.aspect, pixels: (pixels * size) / (framed ? 1.62 : 2.12) });
    measure();
    redraw();
  }

  const handlePointer = (event) => {
    if (event.pointerType !== 'mouse') return;
    pointer.x = (event.clientX / view.width) * 2 - 1;
    pointer.y = 1 - (event.clientY / view.height) * 2;
    pointer.active = true;
  };
  const handleOut = () => {
    pointer.active = false;
  };
  const grip = { x: 0, y: 0, at: 0 };
  const handleGrab = (event) => {
    if (!running) return;
    spin.held = true;
    grip.x = event.clientX;
    grip.y = event.clientY;
    grip.at = performance.now();
    area.setPointerCapture(event.pointerId);
  };
  const handleDrag = (event) => {
    if (!spin.held) return;
    const now = performance.now();
    const span = Math.max((now - grip.at) / 1000, 0.008);
    const dx = (event.clientX - grip.x) * 0.008;
    const dy = (event.clientY - grip.y) * 0.006;
    spin.y += dx;
    spin.x = clamp(spin.x + dy, -0.8, 0.8);
    spin.vy = clamp(dx / span, -4, 4) * 0.45;
    spin.vx = clamp(dy / span, -2, 2) * 0.35;
    grip.x = event.clientX;
    grip.y = event.clientY;
    grip.at = now;
  };
  const handleRelease = () => {
    spin.held = false;
  };
  const handleLost = (event) => {
    event.preventDefault();
    cancelAnimationFrame(frame);
    frame = 0;
    running = false;
    onLost();
  };

  const listeners = [
    [window, 'pointermove', handlePointer],
    [document.documentElement, 'pointerleave', handleOut],
    [window, 'scroll', redraw],
    [area, 'pointerdown', handleGrab],
    [area, 'pointermove', handleDrag],
    [area, 'pointerup', handleRelease],
    [area, 'pointercancel', handleRelease],
    [canvas, 'webglcontextlost', handleLost],
  ];
  listeners.forEach(([target, type, listener]) =>
    target.addEventListener(type, listener, type === 'webglcontextlost' ? undefined : { passive: true }),
  );
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  observer.observe(area);
  observer.observe(document.body);
  resize();

  return {
    press(result) {
      machine.press(result, !running);
      presses += 1;
      sky.scramble(presses);
      if (result.hops && running) pulse = 0;
      redraw();
    },
    setRunning(value) {
      if (running === value) return;
      running = value;
      cancelAnimationFrame(frame);
      frame = 0;
      if (running) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    },
    dispose() {
      running = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      listeners.forEach(([target, type, listener]) => target.removeEventListener(type, listener));
      scene.traverse((object) => {
        object.geometry?.dispose();
        object.material?.dispose();
      });
      sky.dispose();
      atlas.dispose();
      renderer.dispose();
    },
  };
};
