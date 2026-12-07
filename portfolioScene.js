import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const SECTION_CAMERA_PRESETS = {
  hero: {
    pos: new THREE.Vector3(-0.6, 0.5, 9.6),
    target: new THREE.Vector3(1.1, 0.0, 0.0),
  },
  about: {
    pos: new THREE.Vector3(-2.4, 1.0, 6.2),
    target: new THREE.Vector3(1.5, 0.15, -0.2),
  },
  skills: {
    pos: new THREE.Vector3(0.0, 4.4, 12.2),
    target: new THREE.Vector3(0.0, -0.1, 0.0),
  },
  projects: {
    pos: new THREE.Vector3(2.6, 0.9, 11.4),
    target: new THREE.Vector3(-0.6, -0.2, -2.4),
  },
  contact: {
    pos: new THREE.Vector3(0.0, -1.3, 8.4),
    target: new THREE.Vector3(0.0, 0.25, 0.0),
  },
};

export class PortfolioScene {
  constructor(canvas, { profile, skills, theme, onSkillHover, onSkillSelect }) {
    this.canvas = canvas;
    this.profile = profile;
    this.skills = skills;
    this.theme = theme;
    this.onSkillHover = onSkillHover;
    this.onSkillSelect = onSkillSelect;

    this.clock = new THREE.Clock();
    this.pointer = new THREE.Vector2(0, 0);
    this.smoothPointer = new THREE.Vector2(0, 0);
    this.raycaster = new THREE.Raycaster();

    this.activeSection = 'hero';
    this.orbitMode = false;
    this.hoveredSkillName = null;
    this.selectedSkillName = null;
    this.animationFrameId = null;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.cameraTargetPos = SECTION_CAMERA_PRESETS.hero.pos.clone();
    this.cameraLookAt = SECTION_CAMERA_PRESETS.hero.target.clone();
    this.currentLookAt = SECTION_CAMERA_PRESETS.hero.target.clone();

    this.skillNodes = [];
    this.projectMonoliths = [];
    this.shards = [];

    this._initRendererAndScene();
    this._initLights();
    this._initStarfield();
    this._initHeroSculpture();
    this._initHologramBadge();
    this._initSkillGalaxy();
    this._initProjectMonoliths();
    this._initControls();
    this._bindEvents();

    this.setTheme(theme);
    this._animate();
  }

  _initRendererAndScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.theme.bgHex);
    this.scene.fog = new THREE.FogExp2(this.theme.fogHex, 0.042);

    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
    this.camera.position.copy(this.cameraTargetPos);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(width, height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
  }

  _initLights() {
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.55);
    this.scene.add(this.ambientLight);

    this.keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    this.keyLight.position.set(6, 8, 7);
    this.scene.add(this.keyLight);

    this.primaryLight = new THREE.PointLight(this.theme.primaryHex, 28, 25, 1.6);
    this.primaryLight.position.set(3.5, 2.5, 4);
    this.scene.add(this.primaryLight);

    this.secondaryLight = new THREE.PointLight(this.theme.secondaryHex, 24, 25, 1.6);
    this.secondaryLight.position.set(-4.5, -2.5, 3);
    this.scene.add(this.secondaryLight);
  }

  _initStarfield() {
    const count = 1500;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const c1 = new THREE.Color(this.theme.primaryHex);
    const c2 = new THREE.Color(this.theme.secondaryHex);
    const c3 = new THREE.Color(0xffffff);

    for (let i = 0; i < count; i++) {
      const radius = 8 + Math.random() * 26;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi) - 2;

      const mix = Math.random();
      const chosen = mix < 0.45 ? c1 : mix < 0.8 ? c2 : c3;
      colors[i * 3] = chosen.r;
      colors[i * 3 + 1] = chosen.g;
      colors[i * 3 + 2] = chosen.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: 0.085,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.starfield = new THREE.Points(geometry, material);
    this.scene.add(this.starfield);

    // Subtle spatial reference grid floor far below
    this.gridHelper = new THREE.GridHelper(36, 36, this.theme.primaryHex, 0x162238);
    this.gridHelper.position.y = -4.8;
    this.gridHelper.material.transparent = true;
    this.gridHelper.material.opacity = 0.22;
    this.scene.add(this.gridHelper);
  }

  _initHeroSculpture() {
    this.coreGroup = new THREE.Group();
    this.coreGroup.position.set(1.6, 0.15, 0);
    this.scene.add(this.coreGroup);

    // Inner metallic torus knot
    const knotGeo = new THREE.TorusKnotGeometry(0.95, 0.28, 128, 24);
    this.knotMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: this.theme.secondaryHex,
      emissiveIntensity: 0.35,
      metalness: 0.85,
      roughness: 0.18,
    });
    this.knotMesh = new THREE.Mesh(knotGeo, this.knotMat);
    this.coreGroup.add(this.knotMesh);

    // Outer geodesic wireframe cage
    const cageGeo = new THREE.IcosahedronGeometry(1.95, 1);
    this.cageMat = new THREE.MeshBasicMaterial({
      color: this.theme.primaryHex,
      wireframe: true,
      transparent: true,
      opacity: 0.34,
    });
    this.cageMesh = new THREE.Mesh(cageGeo, this.cageMat);
    this.coreGroup.add(this.cageMesh);

    // Orbital energy rings
    const ringGeo1 = new THREE.TorusGeometry(2.55, 0.02, 12, 96);
    this.ringMat1 = new THREE.MeshBasicMaterial({
      color: this.theme.accentHex,
      transparent: true,
      opacity: 0.55,
    });
    this.ring1 = new THREE.Mesh(ringGeo1, this.ringMat1);
    this.ring1.rotation.set(Math.PI / 3, 0.4, 0);
    this.coreGroup.add(this.ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.85, 0.015, 12, 96);
    this.ringMat2 = new THREE.MeshBasicMaterial({
      color: this.theme.secondaryHex,
      transparent: true,
      opacity: 0.42,
    });
    this.ring2 = new THREE.Mesh(ringGeo2, this.ringMat2);
    this.ring2.rotation.set(-Math.PI / 4, -0.5, 0.3);
    this.coreGroup.add(this.ring2);

    // Floating geometric shards around core
    const shardGeo = new THREE.OctahedronGeometry(0.14, 0);
    for (let i = 0; i < 10; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: this.theme.primaryHex,
        emissive: this.theme.primaryHex,
        emissiveIntensity: 0.45,
        metalness: 0.6,
        roughness: 0.25,
      });
      const mesh = new THREE.Mesh(shardGeo, mat);
      const angle = (i / 10) * Math.PI * 2;
      const radius = 2.4 + (i % 3) * 0.45;
      const yOffset = ((i % 5) - 2) * 0.42;
      mesh.position.set(Math.cos(angle) * radius, yOffset, Math.sin(angle) * radius);
      this.coreGroup.add(mesh);
      this.shards.push({
        mesh,
        angle,
        radius,
        yOffset,
        speed: 0.35 + (i % 4) * 0.1,
      });
    }
  }

  _buildBadgeCanvasTexture(theme) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576;
    const ctx = canvas.getContext('2d');

    // Dark glass background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    bgGrad.addColorStop(0, '#070d1f');
    bgGrad.addColorStop(0.55, '#0d1730');
    bgGrad.addColorStop(1, '#14102b');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }

    // Glow accent circles
    const glow1 = ctx.createRadialGradient(840, 120, 20, 840, 120, 320);
    glow1.addColorStop(0, `${theme.primary}44`);
    glow1.addColorStop(1, 'transparent');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const glow2 = ctx.createRadialGradient(180, 480, 20, 180, 480, 300);
    glow2.addColorStop(0, `${theme.secondary}44`);
    glow2.addColorStop(1, 'transparent');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer frame border
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

    // Top status bar
    ctx.fillStyle = theme.primary;
    ctx.font = '600 24px "JetBrains Mono", monospace';
    ctx.fillText('IDENTITY // 3D WEBGL PORTFOLIO', 68, 92);

    // Live pill right
    ctx.fillStyle = `${theme.primary}22`;
    ctx.fillRect(740, 58, 218, 46);
    ctx.strokeStyle = theme.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(740, 58, 218, 46);
    ctx.fillStyle = theme.accent;
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText('STATUS: ACTIVE', 762, 88);

    // Main Name
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 84px "Space Grotesk", sans-serif';
    ctx.fillText(this.profile.name, 68, 224);

    // USN Highlight bar
    ctx.fillStyle = `${theme.secondary}2e`;
    ctx.fillRect(68, 266, 510, 74);
    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(68, 266, 510, 74);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '500 26px "JetBrains Mono", monospace';
    ctx.fillText('USN:', 92, 312);

    ctx.fillStyle = theme.primary;
    ctx.font = '700 38px "JetBrains Mono", monospace';
    ctx.fillText(this.profile.usn, 178, 314);

    // Degree & Focus
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(this.profile.degree, 68, 412);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 24px "JetBrains Mono", monospace';
    ctx.fillText('THREE.JS  •  FULL-STACK  •  ALGORITHMS  •  CSE', 68, 464);

    // Bottom progress accent line
    const barGrad = ctx.createLinearGradient(68, 0, 956, 0);
    barGrad.addColorStop(0, theme.primary);
    barGrad.addColorStop(1, theme.secondary);
    ctx.fillStyle = barGrad;
    ctx.fillRect(68, 506, 888, 6);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }

  _initHologramBadge() {
    this.badgeGroup = new THREE.Group();
    this.badgeGroup.position.set(1.55, -0.35, 1.55);
    this.badgeGroup.rotation.set(-0.08, -0.32, 0.02);
    this.scene.add(this.badgeGroup);

    this.badgeTexture = this._buildBadgeCanvasTexture(this.theme);

    const cardGeo = new THREE.BoxGeometry(3.2, 1.8, 0.08);
    const edgeMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.85,
      roughness: 0.25,
    });
    const frontMat = new THREE.MeshBasicMaterial({
      map: this.badgeTexture,
    });

    this.badgeMesh = new THREE.Mesh(cardGeo, [
      edgeMat,
      edgeMat,
      edgeMat,
      edgeMat,
      frontMat,
      edgeMat,
    ]);
    this.badgeGroup.add(this.badgeMesh);

    const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(3.26, 1.86, 0.1));
    this.badgeFrameMat = new THREE.LineBasicMaterial({
      color: this.theme.primaryHex,
      transparent: true,
      opacity: 0.7,
    });
    this.badgeFrame = new THREE.LineSegments(frameGeo, this.badgeFrameMat);
    this.badgeGroup.add(this.badgeFrame);
  }

  _createSkillLabelSprite(text, colorHex) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 96;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = 'rgba(7, 12, 26, 0.82)';
    ctx.beginPath();
    ctx.roundRect(12, 16, 360, 64, 16);
    ctx.fill();

    const colorStr = `#${new THREE.Color(colorHex).getHexString()}`;
    ctx.strokeStyle = colorStr;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(12, 16, 360, 64, 16);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 28px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 1);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0.0,
      depthTest: true,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.45, 0.36, 1);
    sprite.position.y = 0.44;
    return sprite;
  }

  _initSkillGalaxy() {
    this.galaxyGroup = new THREE.Group();
    this.galaxyGroup.position.set(0, -0.1, 0);
    this.scene.add(this.galaxyGroup);

    const nodeGeo = new THREE.DodecahedronGeometry(0.24, 0);
    const haloGeo = new THREE.RingGeometry(0.3, 0.35, 32);

    this.skills.forEach((skill, idx) => {
      const nodeGroup = new THREE.Group();
      const baseAngle = (idx / this.skills.length) * Math.PI * 2;
      const ySpread = ((idx % 3) - 1) * 0.55;

      const mat = new THREE.MeshStandardMaterial({
        color: skill.color,
        emissive: skill.color,
        emissiveIntensity: 0.42,
        metalness: 0.45,
        roughness: 0.25,
      });

      const mesh = new THREE.Mesh(nodeGeo, mat);
      mesh.userData = { skillName: skill.name };
      nodeGroup.add(mesh);

      const haloMat = new THREE.MeshBasicMaterial({
        color: skill.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      halo.rotation.x = Math.PI / 2;
      nodeGroup.add(halo);

      const label = this._createSkillLabelSprite(skill.name, skill.color);
      nodeGroup.add(label);

      nodeGroup.position.set(
        Math.cos(baseAngle) * skill.orbitRadius,
        ySpread,
        Math.sin(baseAngle) * skill.orbitRadius
      );

      this.galaxyGroup.add(nodeGroup);
      this.skillNodes.push({
        skill,
        group: nodeGroup,
        mesh,
        halo,
        label,
        baseAngle,
        ySpread,
      });
    });
  }

  _initProjectMonoliths() {
    this.monolithGroup = new THREE.Group();
    this.monolithGroup.position.set(-0.5, -0.2, -3.5);
    this.scene.add(this.monolithGroup);

    const slabGeo = new THREE.BoxGeometry(1.15, 1.9, 0.14);
    for (let i = 0; i < 4; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x0b1224,
        emissive: i % 2 === 0 ? this.theme.primaryHex : this.theme.secondaryHex,
        emissiveIntensity: 0.22,
        metalness: 0.8,
        roughness: 0.2,
        transparent: true,
        opacity: 0.85,
      });
      const slab = new THREE.Mesh(slabGeo, mat);
      const x = (i - 1.5) * 1.9;
      const z = -Math.abs(i - 1.5) * 0.7;
      slab.position.set(x, (i % 2 === 0 ? 0.2 : -0.2), z);
      slab.rotation.y = (i - 1.5) * -0.18;

      const edges = new THREE.LineSegments(
        new THREE.EdgesGeometry(slabGeo),
        new THREE.LineBasicMaterial({
          color: this.theme.primaryHex,
          transparent: true,
          opacity: 0.65,
        })
      );
      slab.add(edges);

      this.monolithGroup.add(slab);
      this.projectMonoliths.push({ slab, baseY: slab.position.y, offset: i * 0.9 });
    }
  }

  _initControls() {
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.06;
    this.controls.enablePan = false;
    this.controls.minDistance = 4.2;
    this.controls.maxDistance = 18;
    this.controls.enabled = false;
    this.controls.target.copy(this.cameraLookAt);
  }

  _bindEvents() {
    this._onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    };

    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this._checkSkillIntersection(false);
    };

    this._onClick = () => {
      this._checkSkillIntersection(true);
    };

    window.addEventListener('resize', this._onResize);
    window.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('click', this._onClick);
  }

  _checkSkillIntersection(isClick) {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const meshes = this.skillNodes.map((n) => n.mesh);
    const hits = this.raycaster.intersectObjects(meshes, false);

    if (hits.length > 0) {
      const hitName = hits[0].object.userData.skillName;
      if (this.hoveredSkillName !== hitName) {
        this.hoveredSkillName = hitName;
        this.onSkillHover?.(hitName);
      }
      this.canvas.style.cursor = 'pointer';
      if (isClick) {
        this.selectedSkillName = hitName;
        this.onSkillSelect?.(hitName);
      }
    } else {
      if (this.hoveredSkillName !== null) {
        this.hoveredSkillName = null;
        this.onSkillHover?.(null);
      }
      this.canvas.style.cursor = this.orbitMode ? 'grab' : 'default';
    }
  }

  setSection(sectionId) {
    if (!SECTION_CAMERA_PRESETS[sectionId]) return;
    this.activeSection = sectionId;
    const preset = SECTION_CAMERA_PRESETS[sectionId];
    this.cameraTargetPos.copy(preset.pos);
    this.cameraLookAt.copy(preset.target);
  }

  setOrbitMode(enabled) {
    this.orbitMode = enabled;
    this.controls.enabled = enabled;
    this.canvas.style.pointerEvents = enabled ? 'auto' : 'auto';
    if (enabled) {
      this.controls.target.copy(this.currentLookAt);
      this.controls.update();
    } else {
      const preset = SECTION_CAMERA_PRESETS[this.activeSection] || SECTION_CAMERA_PRESETS.hero;
      this.cameraTargetPos.copy(preset.pos);
      this.cameraLookAt.copy(preset.target);
    }
  }

  focusSkill(skillName) {
    this.selectedSkillName = skillName;
  }

  setTheme(theme) {
    this.theme = theme;
    this.scene.background = new THREE.Color(theme.bgHex);
    this.scene.fog.color.setHex(theme.fogHex);

    this.primaryLight.color.setHex(theme.primaryHex);
    this.secondaryLight.color.setHex(theme.secondaryHex);

    this.knotMat.emissive.setHex(theme.secondaryHex);
    this.cageMat.color.setHex(theme.primaryHex);
    this.ringMat1.color.setHex(theme.accentHex);
    this.ringMat2.color.setHex(theme.secondaryHex);
    this.badgeFrameMat.color.setHex(theme.primaryHex);

    this.shards.forEach((s) => {
      s.mesh.material.color.setHex(theme.primaryHex);
      s.mesh.material.emissive.setHex(theme.primaryHex);
    });

    if (this.badgeTexture) {
      this.badgeTexture.dispose();
    }
    this.badgeTexture = this._buildBadgeCanvasTexture(theme);
    this.badgeMesh.material[4].map = this.badgeTexture;
    this.badgeMesh.material[4].needsUpdate = true;
  }

  _animate() {
    this.animationFrameId = requestAnimationFrame(() => this._animate());

    const elapsed = this.clock.getElapsedTime();
    const motionScale = this.reducedMotion ? 0.15 : 1;

    // Smooth pointer parallax
    this.smoothPointer.lerp(this.pointer, 0.06);

    // Animate hero sculpture
    this.knotMesh.rotation.x = elapsed * 0.28 * motionScale;
    this.knotMesh.rotation.y = elapsed * 0.42 * motionScale;
    this.cageMesh.rotation.y = -elapsed * 0.16 * motionScale;
    this.cageMesh.rotation.z = elapsed * 0.1 * motionScale;
    this.ring1.rotation.z = elapsed * 0.35 * motionScale;
    this.ring2.rotation.z = -elapsed * 0.28 * motionScale;

    this.shards.forEach((s) => {
      const a = s.angle + elapsed * s.speed * motionScale;
      s.mesh.position.x = Math.cos(a) * s.radius;
      s.mesh.position.z = Math.sin(a) * s.radius;
      s.mesh.position.y = s.yOffset + Math.sin(elapsed * 1.4 + s.angle) * 0.18 * motionScale;
      s.mesh.rotation.x += 0.015 * motionScale;
      s.mesh.rotation.y += 0.02 * motionScale;
    });

    // Subtle floating motion for Hologram Badge
    this.badgeGroup.position.y = -0.35 + Math.sin(elapsed * 1.3) * 0.09 * motionScale;
    this.badgeGroup.rotation.y = -0.32 + this.smoothPointer.x * 0.18;
    this.badgeGroup.rotation.x = -0.08 - this.smoothPointer.y * 0.12;

    // Orbit skill galaxy nodes
    const showSkillLabels = this.activeSection === 'skills' || this.orbitMode;
    this.skillNodes.forEach((item) => {
      const isActive =
        item.skill.name === this.hoveredSkillName || item.skill.name === this.selectedSkillName;
      const scaledRadius = item.skill.orbitRadius * 0.85;
      const a = item.baseAngle + elapsed * item.skill.orbitSpeed * 0.45 * motionScale;
      item.group.position.x = Math.cos(a) * scaledRadius;
      item.group.position.z = Math.sin(a) * scaledRadius;
      item.group.position.y =
        item.ySpread + Math.sin(elapsed * 1.1 + item.baseAngle) * 0.14 * motionScale;

      item.mesh.rotation.y += 0.015 * motionScale;
      const targetScale = isActive ? 1.48 : 1.0;
      item.mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      item.halo.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
      item.mesh.material.emissiveIntensity = isActive ? 0.95 : 0.42;

      const targetLabelOpacity = showSkillLabels || isActive ? 1.0 : 0.0;
      item.label.material.opacity += (targetLabelOpacity - item.label.material.opacity) * 0.1;
      item.label.visible = item.label.material.opacity > 0.02;
    });

    // Float project monoliths
    this.projectMonoliths.forEach((m) => {
      m.slab.position.y = m.baseY + Math.sin(elapsed * 0.9 + m.offset) * 0.16 * motionScale;
    });

    // Gentle nebula drift
    this.starfield.rotation.y = elapsed * 0.02 * motionScale;

    // Camera choreography or OrbitControls
    if (this.orbitMode) {
      this.controls.update();
    } else {
      const parallaxX = this.smoothPointer.x * 0.45;
      const parallaxY = this.smoothPointer.y * 0.28;
      const desiredPos = new THREE.Vector3(
        this.cameraTargetPos.x + parallaxX,
        this.cameraTargetPos.y + parallaxY,
        this.cameraTargetPos.z
      );
      this.camera.position.lerp(desiredPos, 0.055);
      this.currentLookAt.lerp(this.cameraLookAt, 0.06);
      this.camera.lookAt(this.currentLookAt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pointermove', this._onPointerMove);
    this.canvas.removeEventListener('click', this._onClick);
    this.controls?.dispose();
    this.badgeTexture?.dispose();
    this.renderer.dispose();
  }
}
