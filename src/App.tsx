/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Plus, 
  Copy, 
  Clipboard, 
  Trash2, 
  Eye, 
  Code2, 
  Layers, 
  Zap, 
  Github,
  Monitor,
  Check
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---

interface CodeBlock {
  html: string;
  css: string;
  js: string;
}

interface Variant {
  id: string;
  name: string;
  code: CodeBlock;
}

interface ComponentData {
  id: string;
  name: string;
  category: string;
  tags: string[];
  authorId: string;
  authorName: string;
  createdAt: number;
  code: CodeBlock;
  variants: Variant[];
}

// --- Utils ---

const CDN_LIBS = {
  // --- 1. THE TRINITY: 3D, WEBGL & RENDERING ---
  three: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  threeOrbit: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js',
  threeGLTF: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js',
  threeDraco: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/DRACOLoader.js',
  threeCSS3D: 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/renderers/CSS3DRenderer.js',
  babylon: 'https://cdn.babylonjs.com/babylon.js',
  babylonGui: 'https://cdn.babylonjs.com/gui/babylon.gui.min.js',
  babylonLoaders: 'https://cdn.babylonjs.com/loaders/babylonjs.loaders.min.js',
  ogl: 'https://unpkg.com/ogl',
  regl: 'https://unpkg.com/regl@2.1.0/dist/regl.min.js',
  playCanvas: 'https://code.playcanvas.com/playcanvas-latest.js',
  filament: 'https://unpkg.com/filament@latest/filament.js',
  aframe: 'https://aframe.io/releases/1.5.0/aframe.min.js',
  zdog: 'https://unpkg.com/zdog@1.1.3/dist/zdog.dist.min.js',
  litegl: 'https://cdn.jsdelivr.net/npm/litegl.js@latest/build/litegl.min.js',
  claygl: 'https://cdn.jsdelivr.net/npm/claygl@latest/dist/claygl.min.js',
  grimoire: 'https://cdn.jsdelivr.net/npm/grimoirejs@latest/build/grimoire.min.js',
  whs: 'https://cdn.jsdelivr.net/npm/whs@latest/build/whs.min.js',
  verge3d: 'https://cdn.soft8soft.com/v3d/v3d.js',
  scenejs: 'https://daybrush.com/scenejs/release/latest/dist/scene.min.js',
  lume: 'https://unpkg.com/lume@0.3.0-alpha.31/dist/index.js',
  modelViewer: 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.4.0/model-viewer.min.js',

  // --- 2. 2D, SVG & CANVAS ENGINES ---
  pixi: 'https://cdnjs.cloudflare.com/ajax/libs/pixi.js/7.3.2/pixi.min.js',
  pixiFilters: 'https://cdn.jsdelivr.net/npm/pixi-filters@latest/dist/pixi-filters.js',
  p5: 'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/p5.min.js',
  p5Sound: 'https://cdnjs.cloudflare.com/ajax/libs/p5.js/1.9.0/addons/p5.sound.min.js',
  two: 'https://cdnjs.cloudflare.com/ajax/libs/two.js/0.7.13/two.min.js',
  fabric: 'https://cdnjs.cloudflare.com/ajax/libs/fabric.js/5.3.1/fabric.min.js',
  konva: 'https://cdnjs.cloudflare.com/ajax/libs/konva/9.3.3/konva.min.js',
  paper: 'https://cdnjs.cloudflare.com/ajax/libs/paper.js/0.12.17/paper-full.min.js',
  snap: 'https://cdnjs.cloudflare.com/ajax/libs/snap.svg/0.5.1/snap.svg-min.js',
  svgjs: 'https://cdnjs.cloudflare.com/ajax/libs/svg.js/3.2.0/svg.min.js',
  rough: 'https://cdnjs.cloudflare.com/ajax/libs/rough.js/4.6.6/rough.js',

  // --- 3. GOD-LEVEL ANIMATION ENGINES ---
  gsap: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
  scrollTrigger: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js',
  draggable: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/Draggable.min.js',
  motionPath: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/MotionPathPlugin.min.js',
  textPlugin: 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/TextPlugin.min.js',
  anime: 'https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js',
  framer: 'https://cdn.jsdelivr.net/npm/framer-motion@10.16.4/dist/framer-motion.js',
  velocity: 'https://cdnjs.cloudflare.com/ajax/libs/velocity/1.5.2/velocity.min.js',
  popmotion: 'https://cdnjs.cloudflare.com/ajax/libs/popmotion/11.0.5/dist/popmotion.global.min.js',
  mojs: 'https://cdnjs.cloudflare.com/ajax/libs/mo-js/0.288.2/mo.min.js',
  typed: 'https://cdnjs.cloudflare.com/ajax/libs/typed.js/2.1.0/typed.umd.js',
  vivus: 'https://cdnjs.cloudflare.com/ajax/libs/vivus/0.4.6/vivus.min.js',
  lottie: 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js',
  typeit: 'https://unpkg.com/typeit@8.7.1/dist/index.umd.js',

  // --- 4. PHYSICS & LIQUID DYNAMICS ---
  cannon: 'https://cdnjs.cloudflare.com/ajax/libs/cannon.js/0.6.2/cannon.min.js',
  matter: 'https://cdnjs.cloudflare.com/ajax/libs/matter-js/0.19.0/matter.min.js',
  ammo: 'https://cdnjs.cloudflare.com/ajax/libs/ammo.js/0.0.10/ammo.min.js',
  rapier: 'https://cdn.jsdelivr.net/npm/@dimforge/rapier2d@latest/rapier.js',

  // --- 5. QUANTUM MATH, AI & LOGIC ---
  math: 'https://cdnjs.cloudflare.com/ajax/libs/mathjs/12.4.0/math.js',
  tf: 'https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.17.0/dist/tf.min.js',
  brain: 'https://cdn.jsdelivr.net/npm/brain.js@2.0.0-beta.2/dist/brain-browser.min.js',
  gpu: 'https://cdn.jsdelivr.net/npm/gpu.js@latest/dist/gpu-browser.min.js',

  // --- 6. VFX, PARTICLES & GLITCH ---
  tsparticles: 'https://cdnjs.cloudflare.com/ajax/libs/tsparticles/2.12.0/tsparticles.bundle.min.js',
  particlesjs: 'https://cdn.jsdelivr.net/particles.js/2.0.0/particles.min.js',
  confetti: 'https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.2/dist/confetti.browser.min.js',
  splitting: 'https://unpkg.com/splitting/dist/splitting.min.js',
  baffle: 'https://cdn.jsdelivr.net/npm/baffle@0.3.6/dist/baffle.min.js',
  vanta: 'https://cdn.jsdelivr.net/npm/vanta@latest/dist/vanta.waves.min.js',

  // --- 7. AUDIO & NEURAL SOUND ---
  tone: 'https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js',
  howler: 'https://cdnjs.cloudflare.com/ajax/libs/howler/2.2.4/howler.min.js',

  // --- 8. DATA VISUALIZATION ---
  d3: 'https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js',
  chart: 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.js',

  // --- 9. SYSTEM & DEBUGGING ---
  stats: 'https://cdnjs.cloudflare.com/ajax/libs/stats.js/r17/stats.min.js',
  tweakpane: 'https://cdn.jsdelivr.net/npm/tweakpane@3.1.9/dist/tweakpane.min.js',
};

const TAG_KEYWORDS = ['glow', 'neon', 'hover', 'animated', 'cyberpunk', '3d', 'futuristic', 'omega', 'god-level', 'glitch'];

const detectTags = (html: string, css: string): string[] => {
  const combined = (html + css).toLowerCase();
  return TAG_KEYWORDS.filter(tag => combined.includes(tag));
};

const formatJSObject = (data: ComponentData): string => {
  const escapeString = (str: string) => {
    if (str.includes('\n') || str.includes('`')) {
      return `\`${str.replace(/`/g, '\\`').replace(/\$/g, '\\$')}\``;
    }
    return `"${str.replace(/"/g, '\\"')}"`;
  };

  const formatCode = (code: CodeBlock) => {
    return `{
    html: ${escapeString(code.html)},
    css: ${escapeString(code.css)},
    js: ${escapeString(code.js)}
  }`;
  };

  const variantsStr = data.variants.map(v => {
    return `    {
      id: "${v.id}",
      name: "${v.name}",
      code: ${formatCode(v.code).split('\n').join('\n      ')}
    }`;
  }).join(',\n');

  return `{
  id: "${data.id}",
  name: "${data.name}",
  category: "${data.category}",
  tags: [${data.tags.map(t => `"${t}"`).join(', ')}],
  authorId: "${data.authorId}",
  authorName: "${data.authorName}",
  createdAt: ${data.createdAt},
  code: ${formatCode(data.code).split('\n').join('\n  ')},
  variants: [
${variantsStr}
  ]
}`;
};

// --- Components ---

const CodeTextarea = ({ 
  label, 
  value, 
  onChange, 
  language 
}: { 
  label: string; 
  value: string; 
  onChange: (val: string) => void;
  language: string;
}) => {
  const handlePaste = async () => {
    try {
      // Try the modern Clipboard API first
      if (navigator.clipboard && typeof navigator.clipboard.readText === 'function') {
        const text = await navigator.clipboard.readText();
        if (text) {
          onChange(text);
          return;
        }
      }
      throw new Error('Clipboard access denied or not supported');
    } catch (err) {
      console.warn('Clipboard API failed, using fallback:', err);
      // Fallback: Use prompt as a reliable way to get text from user in restricted iframes
      const fallbackText = window.prompt(`Paste your ${label} code here:`);
      if (fallbackText !== null) {
        onChange(fallbackText);
      }
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <div className="flex items-center justify-between px-1">
        <label className="text-[10px] font-mono text-text-dim uppercase tracking-wider font-semibold">
          {label} ({language})
        </label>
        <button 
          onClick={handlePaste}
          className="flex items-center gap-1 text-[10px] text-text-dim hover:text-brand transition-colors uppercase font-bold tracking-tighter"
        >
          <Clipboard size={10} />
          Paste
        </button>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-32 bg-bg-deep border border-border-dim p-3 font-mono text-[12px] text-cyan-400 focus:outline-none focus:border-brand/50 resize-y transition-all leading-relaxed"
        placeholder={`Enter ${label} code...`}
        spellCheck={false}
      />
    </div>
  );
};

export default function App() {
  const generateRandomId = (prefix = 'comp') => `${prefix}-${Math.random().toString(36).substr(2, 6)}`;

  const [componentId, setComponentId] = useState(generateRandomId('btn-cyber'));
  const [createdAt] = useState(Date.now());
  const [name, setName] = useState('Cyberpunk Glitch');
  const [category, setCategory] = useState('Buttons');
  const [mainCode, setMainCode] = useState<CodeBlock>({
    html: '<button class="cybr-btn">CYBER<span aria-hidden>_</span>\n  <span class="cybr-btn__glitch">CYBER_</span>\n</button>',
    css: `.cybr-btn {
  --primary: #ff003c;
  --shadow-primary: #00e6f6;
  padding: 16px 32px;
  background: var(--primary);
  color: white;
  border: none;
  font-family: 'Space Grotesk', sans-serif;
  font-weight: bold;
  letter-spacing: 2px;
  position: relative;
  cursor: pointer;
  box-shadow: 4px 4px 0px var(--shadow-primary);
}

.cybr-btn:hover {
  filter: brightness(1.1);
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0px var(--shadow-primary);
}`,
    js: ''
  });
  const [variants, setVariants] = useState<Variant[]>([
    {
      id: 'v1',
      name: 'Electric Blue',
      code: {
        html: '<button class="v-blue">ELECTRIC</button>',
        css: `.v-blue {
  padding: 12px 24px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  box-shadow: 0 0 15px rgba(0,123,255,0.5);
  cursor: pointer;
}`,
        js: ''
      }
    }
  ]);
  const [previewKey, setPreviewKey] = useState(0);
  const [copied, setCopied] = useState(false);

  const loadSample = () => {
    setComponentId('nexus-core-artifact');
    setName('Quantum Singularity Sphere');
    setCategory('Animations');
    setMainCode({
      html: `<div id="canvas-container"></div>`,
      css: `#canvas-container {
  width: 100%;
  height: 100%;
  position: absolute;
}`,
      js: `// Nexus Infusion Protocol
const container = document.getElementById('canvas-container');

// Three.js Scene Setup
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// Geometry Creation
const geometry = new THREE.IcosahedronGeometry(2, 64);
const material = new THREE.MeshPhongMaterial({
  color: 0x6366f1,
  wireframe: true,
  transparent: true,
  opacity: 0.4,
  side: THREE.DoubleSide
});
const sphere = new THREE.Mesh(geometry, material);
scene.add(sphere);

// Lighting
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);
const pointLight = new THREE.PointLight(0x00e6f6, 2);
pointLight.position.set(5, 5, 5);
scene.add(pointLight);

camera.position.z = 5;

// GSAP Infusion
gsap.to(sphere.rotation, {
  y: Math.PI * 2,
  x: Math.PI,
  duration: 20,
  repeat: -1,
  ease: "none"
});

gsap.to(material, {
  opacity: 0.8,
  duration: 2,
  repeat: -1,
  yoyo: true,
  ease: "sine.inOut"
});

// Render Loop
function animate() {
  requestAnimationFrame(animate);
  
  const time = Date.now() * 0.001;
  sphere.scale.setScalar(1 + Math.sin(time) * 0.1);
  
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
console.log('Singularity manifested.');`
    });
    setVariants([
      {
        id: 'v1',
        name: 'Omega Void',
        code: {
          html: '<div class="void-center">VOID CORE ACTIVATED</div>',
          css: `.void-center { font-size: 20px; color: #ff003c; border: 1px solid #ff003c; padding: 20px; }`,
          js: ''
        }
      }
    ]);
  };

  const resetAll = () => {
    const newId = generateRandomId('comp');
    setComponentId(newId);
    setName('New Component');
    setMainCode({ html: '', css: '', js: '' });
    setVariants([]);
  };

  const tags = useMemo(() => detectTags(mainCode.html, mainCode.css), [mainCode.html, mainCode.css]);

  const outputData: ComponentData = {
    id: componentId,
    name,
    category,
    tags,
    authorId: 'system',
    authorName: 'BJU-VERSE',
    createdAt,
    code: mainCode,
    variants
  };

  const formattedOutput = useMemo(() => formatJSObject(outputData), [outputData]);

  const addVariant = () => {
    const newVariant: Variant = {
      id: `v${variants.length + 1}`,
      name: `Variant ${variants.length + 1}`,
      code: { html: '', css: '', js: '' }
    };
    setVariants([...variants, newVariant]);
  };

  const removeVariant = (id: string) => {
    setVariants(variants.filter(v => v.id !== id));
  };

  const updateVariant = (id: string, updates: Partial<Variant>) => {
    setVariants(variants.map(v => v.id === id ? { ...v, ...updates } : v));
  };

  const updateVariantCode = (id: string, codeUpdates: Partial<CodeBlock>) => {
    setVariants(variants.map(v => 
      v.id === id ? { ...v, code: { ...v.code, ...codeUpdates } } : v
    ));
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Re-render preview when main code changes
  useEffect(() => {
    setPreviewKey(prev => prev + 1);
  }, [mainCode]);

  return (
    <div className="flex flex-col h-screen bg-bg-deep text-text-main overflow-hidden font-sans select-none">
      {/* Top Header */}
      <header className="h-12 border-b border-border-dim flex items-center justify-between px-6 bg-bg-surface shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-brand shadow-[0_0_8px_rgba(99,102,241,0.5)]"></div>
          <span className="font-bold tracking-tight text-sm uppercase">
            UI Component Builder <span className="text-brand">Pro</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-[11px] font-mono text-text-dim">
          <span>v2.4.0</span>
          <div className="h-4 w-[1px] bg-border-dim"></div>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_6px_rgba(34,197,94,0.5)]"></span> 
            SYSTEM READY
          </span>
          <button className="ml-2 p-1.5 hover:bg-border-dim rounded transition-colors text-text-dim hover:text-text-main">
            <Github size={14} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Panel: Inputs */}
        <section className="w-[550px] border-r border-border-dim flex flex-col bg-bg-panel overflow-y-auto custom-scrollbar">
          <div className="p-4 space-y-10">
            {/* Main Component Config */}
            <section className="space-y-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-dim">Main Component</h2>
                <div className="flex gap-1">
                  <button 
                    onClick={loadSample}
                    className="px-2 py-1 bg-border-dim rounded text-[10px] hover:bg-bg-surface transition-colors uppercase font-bold text-text-dim hover:text-text-main"
                  >
                    Load Template
                  </button>
                  <button 
                    onClick={resetAll}
                    className="px-2 py-1 bg-border-dim rounded text-[10px] hover:bg-red-500/20 hover:text-red-400 transition-colors uppercase font-bold text-text-dim"
                  >
                    Reset All
                  </button>
                  <button 
                    onClick={() => setComponentId(generateRandomId(name.toLowerCase().replace(/\s+/g, '-')))}
                    className="px-2 py-1 bg-border-dim rounded text-[10px] hover:bg-bg-surface transition-colors uppercase font-bold text-text-dim hover:text-brand"
                  >
                    Regen ID
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-text-dim uppercase tracking-widest font-semibold">Component ID</label>
                  <input 
                    value={componentId}
                    onChange={(e) => setComponentId(e.target.value)}
                    className="w-full bg-bg-deep border border-border-dim px-3 py-2 text-[12px] font-mono text-brand focus:outline-none focus:border-brand/50"
                    placeholder="btn-cyber-2"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-text-dim uppercase tracking-widest font-semibold">Display Name</label>
                  <input 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-bg-deep border border-border-dim px-3 py-2 text-[12px] font-mono text-text-main focus:outline-none focus:border-brand/50"
                    placeholder="Master Button"
                  />
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-mono text-text-dim uppercase tracking-widest font-semibold">Component Category</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-bg-deep border border-border-dim px-3 py-2 text-[12px] font-mono text-brand focus:outline-none focus:border-brand/50 appearance-none cursor-pointer"
                  >
                    {[
                      'Buttons', 'Animations', 'Backgrounds', 'Cards', 'Forms', 
                      'Hover Effects', 'Icons', 'Inputs', 'Loaders', 'Sliders', 
                      'Social UI', 'Text'
                    ].map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <CodeTextarea 
                  label="HTML" 
                  value={mainCode.html} 
                  onChange={(val) => setMainCode({ ...mainCode, html: val })} 
                  language="markup"
                />
                <CodeTextarea 
                  label="CSS" 
                  value={mainCode.css} 
                  onChange={(val) => setMainCode({ ...mainCode, css: val })} 
                  language="css"
                />
                <CodeTextarea 
                  label="JS" 
                  value={mainCode.js} 
                  onChange={(val) => setMainCode({ ...mainCode, js: val })} 
                  language="javascript"
                />
              </div>
            </section>

            {/* Variants Section */}
            <section className="space-y-6 pb-20">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-dim">Variants</h2>
                <button 
                  onClick={addVariant}
                  className="px-3 py-1 bg-brand hover:bg-brand-hover text-white text-[11px] font-bold rounded uppercase tracking-wider transition-all shadow-lg shadow-brand/20 flex items-center gap-1.5"
                >
                  <Plus size={12} />
                  Add Variant
                </button>
              </div>

              <div className="space-y-6">
                <AnimatePresence initial={false}>
                  {variants.map((variant) => (
                    <motion.div 
                      key={variant.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="p-4 bg-bg-surface border border-border-dim rounded space-y-4 relative group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-[11px] font-mono font-bold text-brand uppercase tracking-tighter">
                            ID: {variant.id}
                          </span>
                          <input 
                            value={variant.name}
                            onChange={(e) => updateVariant(variant.id, { name: e.target.value })}
                            className="bg-transparent border-none focus:outline-none text-[12px] font-bold text-text-main w-32"
                          />
                        </div>
                        <button 
                          onClick={() => removeVariant(variant.id)}
                          className="text-text-dim hover:text-red-400 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-4">
                        <CodeTextarea 
                          label="HTML" 
                          value={variant.code.html} 
                          onChange={(val) => updateVariantCode(variant.id, { html: val })} 
                          language="markup"
                        />
                        <CodeTextarea 
                          label="CSS" 
                          value={variant.code.css} 
                          onChange={(val) => updateVariantCode(variant.id, { css: val })} 
                          language="css"
                        />
                        <CodeTextarea 
                          label="JS" 
                          value={variant.code.js} 
                          onChange={(val) => updateVariantCode(variant.id, { js: val })} 
                          language="javascript"
                        />
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {variants.length === 0 && (
                  <div className="text-center py-12 border border-dashed border-border-dim rounded bg-bg-surface/30">
                    <Layers className="mx-auto text-border-dim mb-2" size={24} />
                    <p className="text-text-dim text-[10px] font-mono uppercase tracking-widest">Drop Component Here</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </section>

        {/* Right Panel: Preview + Output */}
        <section className="flex-1 flex flex-col bg-bg-deep overflow-hidden">
          {/* Live Preview */}
          <div className="h-[40%] flex flex-col border-b border-border-dim">
            <div className="px-5 py-3 border-b border-border-dim flex items-center justify-between bg-bg-surface">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_6px_rgba(239,68,68,0.5)]"></div>
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-dim">Live Canvas</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-text-dim font-bold px-2 py-0.5 bg-bg-panel border border-border-dim rounded">VIEWPORT: 1024x768</span>
              </div>
            </div>
            
            <div className="flex-1 bg-bg-surface/50 flex flex-col items-center justify-center relative overflow-hidden group">
              <div 
                className="absolute inset-0 opacity-5" 
                style={{ backgroundImage: 'radial-gradient(var(--color-border-dim) 1px, transparent 1px)', backgroundSize: '20px 20px' }}
              ></div>
              
              <div className="absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="px-1.5 py-0.5 bg-bg-deep border border-border-dim text-[9px] font-mono text-text-dim uppercase">Sync: Active</span>
              </div>
              
              <div className="relative z-10 w-full h-full flex items-center justify-center overflow-hidden">
                <iframe
                  title="Preview"
                  className="w-full h-full border-none rounded bg-transparent"
                  srcDoc={`
                    <!DOCTYPE html>
                    <html style="height: 100%;">
                      <head>
                        <meta charset="utf-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap" rel="stylesheet">
                        
                        <!-- Core God-Level Libraries -->
                        <script src="${CDN_LIBS.three}"></script>
                        <script src="${CDN_LIBS.gsap}"></script>
                        <script src="${CDN_LIBS.anime}"></script>
                        <script src="${CDN_LIBS.p5}"></script>
                        <script src="${CDN_LIBS.matter}"></script>
                        <script src="${CDN_LIBS.math}"></script>
                        <script src="${CDN_LIBS.howler}"></script>
                        <script src="${CDN_LIBS.tsparticles}"></script>
                        
                        <style>
                          * { box-sizing: border-box; }
                          html, body { 
                            margin: 0; 
                            padding: 0;
                            width: 100%;
                            height: 100%;
                            overflow: hidden;
                          }
                          body { 
                            display: flex; 
                            align-items: center; 
                            justify-content: center; 
                            background: transparent;
                            color: white;
                            font-family: 'Space Grotesk', -apple-system, sans-serif;
                          }
                          
                          #nexus-singularity-root {
                            width: 100%;
                            height: 100%;
                            display: grid;
                            place-items: center;
                            position: relative;
                            overflow: hidden;
                          }
                          
                          ${mainCode.css}
                        </style>
                      </head>
                      <body>
                        <div id="nexus-singularity-root">
                          ${mainCode.html}
                        </div>
                        
                        <script>
                          // Absolute Authority Error Handling
                          window.onerror = function(msg, url, line) {
                            console.error('SINGULARITY ERROR:', msg, 'at line:', line);
                            return false;
                          };

                          (function() {
                            try {
                              ${mainCode.js}
                            } catch (e) {
                              console.error('Nexus Infusion Failure:', e);
                            }
                          })();
                        </script>
                      </body>
                    </html>
                  `}
                  key={previewKey}
                />
              </div>

              {/* Tags display */}
              <div className="mt-auto pb-4 flex flex-wrap gap-2 justify-center">
                {tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 bg-brand/10 border border-brand/20 text-brand text-[9px] font-mono font-bold rounded uppercase tracking-tighter">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Structured Output */}
          <div className="flex-1 flex flex-col min-h-0">
            <div className="px-5 py-3 border-b border-border-dim flex items-center justify-between bg-bg-surface">
              <div className="flex items-center gap-2">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-dim">Object Output</h2>
                <span className="px-1.5 py-0.5 bg-border-dim text-brand text-[9px] font-mono rounded font-bold uppercase">Raw</span>
              </div>
              <button 
                onClick={handleCopy}
                className={`px-4 py-1.5 rounded font-bold text-[11px] transition-all uppercase tracking-wider ${
                  copied 
                  ? 'bg-green-500 text-white shadow-[0_0_12px_rgba(34,197,94,0.3)]' 
                  : 'bg-white text-black hover:bg-gray-200'
                }`}
              >
                {copied ? 'Copied ✅' : 'Copy Component'}
              </button>
            </div>
            <div className="flex-1 p-4 bg-bg-deep overflow-hidden">
              <div className="h-full bg-[#050608] border border-border-dim rounded p-4 font-mono text-[12px] text-gray-400 overflow-auto custom-scrollbar leading-relaxed">
                <div className="text-purple-400 italic mb-2">// Auto-generated Component Object</div>
                <pre className="text-text-dim/80">
                  {formattedOutput.split('\n').map((line, i) => {
                    const indent = line.match(/^\s*/)?.[0] || '';
                    const content = line.trim();
                    if (!content) return <div key={i} className="h-4"></div>;
                    
                    // Simple highlighting for preview
                    const isKey = content.includes(':');
                    const isString = content.includes('"') || content.includes('`');
                    
                    return (
                      <div key={i} className="whitespace-pre">
                        {indent}
                        <span className={isKey ? "text-blue-300" : isString ? "text-green-300" : "text-orange-300"}>
                          {content}
                        </span>
                      </div>
                    );
                  })}
                </pre>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Toolbar */}
      <footer className="h-8 bg-bg-surface border-t border-border-dim px-6 flex items-center justify-between text-[10px] text-text-dim shrink-0">
        <div className="flex gap-4">
          <span className="flex items-center gap-1.5"><span className="text-brand">●</span> TAGS DETECTED: {tags.length}</span>
          <span>● MEMORY SECURE: OK</span>
        </div>
        <div className="flex gap-6 uppercase font-bold tracking-tighter">
          <span>AUTHOR: {outputData.authorName}</span>
          <span className="text-text-main font-mono">ID: {componentId}</span>
        </div>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0B0C10;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #282A36;
          border-radius: 0;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #323544;
        }
      `}</style>
    </div>
  );
}
