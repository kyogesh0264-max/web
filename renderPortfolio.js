import { PORTFOLIO_DATA, THEME_PRESETS } from '../data/portfolioData.js';

export function renderPortfolio(root, { onThemeChange, onSectionChange, onOrbitToggle, onSkillFocus }) {
  const { profile, skills, projects, journey } = PORTFOLIO_DATA;

  root.innerHTML = `
    <header class="site-header">
      <a class="brand" href="#hero" data-nav="hero">
        <span class="brand-mark">${profile.monogram}</span>
        <span class="brand-meta">
          <span class="brand-name">${profile.name}</span>
          <span class="brand-usn">USN: ${profile.usn}</span>
        </span>
      </a>

      <nav class="nav-links" aria-label="Primary Navigation">
        <a class="nav-link active" href="#hero" data-nav="hero">Home</a>
        <a class="nav-link" href="#about" data-nav="about">About</a>
        <a class="nav-link" href="#skills" data-nav="skills">Skills</a>
        <a class="nav-link" href="#projects" data-nav="projects">Projects</a>
        <a class="nav-link" href="#contact" data-nav="contact">Contact</a>
      </nav>

      <div class="header-actions">
        <div class="theme-pills" role="group" aria-label="3D Theme Switcher">
          <button class="theme-dot active" data-theme-btn="cyber" title="Cyber Neon" aria-label="Cyber Neon theme"></button>
          <button class="theme-dot" data-theme-btn="emerald" title="Matrix Emerald" aria-label="Matrix Emerald theme"></button>
          <button class="theme-dot" data-theme-btn="solar" title="Solar Flare" aria-label="Solar Flare theme"></button>
        </div>
        <button id="orbit-toggle-btn" class="btn btn-glass btn-orbit" type="button" aria-pressed="false">
          Explore 3D
        </button>
      </div>
    </header>

    <aside class="section-rail" aria-label="Section Progress">
      <button class="rail-dot active" data-jump="hero" title="Home"></button>
      <button class="rail-dot" data-jump="about" title="About"></button>
      <button class="rail-dot" data-jump="skills" title="Skills"></button>
      <button class="rail-dot" data-jump="projects" title="Projects"></button>
      <button class="rail-dot" data-jump="contact" title="Contact"></button>
    </aside>

    <div id="orbit-hud" class="orbit-hud hidden">
      <span class="orbit-hud-text">3D FREE ORBIT — Drag to Rotate • Scroll to Zoom • Click Skill Nodes</span>
      <button id="orbit-exit-btn" class="btn btn-primary btn-orbit" type="button">Return to Portfolio</button>
    </div>

    <main class="portfolio-main">
      <!-- HERO -->
      <section id="hero" class="hero-section" data-section="hero">
        <div class="hero-panel">
          <div class="usn-chip">
            <span class="usn-pulse"></span>
            <span>USN: <strong>${profile.usn}</strong> • ${profile.batch}</span>
          </div>

          <h1 class="hero-title">
            <span class="gradient-text">${profile.name}</span>
          </h1>
          <p class="hero-degree">${profile.degree}</p>
          <p class="hero-desc">${profile.tagline}</p>

          <div class="badge-row">
            ${profile.roleBadges.map((b) => `<span class="pill-tag">${b}</span>`).join('')}
          </div>

          <div class="hero-cta">
            <a class="btn btn-primary" href="#projects">View Projects</a>
            <button id="hero-orbit-btn" class="btn btn-glass" type="button">Inspect 3D Scene</button>
            <a class="btn btn-glass" href="#contact">Get in Touch</a>
          </div>
        </div>

        <div class="hero-spacer">
          <div class="scene-hint-card">
            <div class="scene-hint-title">Interactive 3D Canvas</div>
            Move your cursor to tilt the holographic <strong>${profile.name} (${profile.usn})</strong> plaque, or click <strong>Inspect 3D Scene</strong> to orbit freely around the WebGL sculpture.
          </div>
        </div>
      </section>

      <!-- ABOUT -->
      <section id="about" class="section" data-section="about">
        <div class="section-header">
          <span class="eyebrow">01 / Academic & Technical Profile</span>
          <h2 class="section-title">Engineering software with depth and precision.</h2>
          <p class="section-subtitle">
            Combining Computer Science fundamentals with real-time 3D web graphics and clean UI architecture.
          </p>
        </div>

        <div class="about-grid">
          <div class="glass-card">
            ${profile.bio.map((p) => `<p style="margin-top:0;color:var(--text-soft)">${p}</p>`).join('')}
            <div class="stats-grid">
              ${profile.highlights
                .map(
                  (item) => `
                  <div class="stat-box">
                    <div class="stat-label">${item.label}</div>
                    <div class="stat-value ${item.mono ? 'mono' : ''}">${item.value}</div>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>

          <div class="glass-card">
            <h3 style="margin-top:0;font-family:var(--font-display)">Academic & Builder Journey</h3>
            <div class="timeline">
              ${journey
                .map(
                  (j) => `
                  <div class="timeline-item">
                    <div class="timeline-period">${j.period}</div>
                    <div class="timeline-title">${j.title}</div>
                    <div class="timeline-org">${j.org}</div>
                    <p class="timeline-detail">${j.detail}</p>
                  </div>
                `
                )
                .join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- SKILLS -->
      <section id="skills" class="section" data-section="skills">
        <div class="section-header">
          <span class="eyebrow">02 / Interactive 3D Skill Galaxy</span>
          <h2 class="section-title">Technologies & Core CS Stack</h2>
          <p class="section-subtitle">
            Click any card below—or click an orbiting 3D node directly in the WebGL galaxy—to highlight it.
          </p>
        </div>

        <div class="skills-toolbar">
          <div class="filter-tabs" role="tablist" aria-label="Skill Categories">
            <button class="filter-btn active" data-skill-filter="All">All</button>
            <button class="filter-btn" data-skill-filter="Languages">Languages</button>
            <button class="filter-btn" data-skill-filter="Web & 3D">Web & 3D</button>
            <button class="filter-btn" data-skill-filter="Core CS & Tools">Core CS & Tools</button>
          </div>
          <div id="skill-focus-banner" class="skill-focus-banner">
            3D Node Focus: Click a skill to spotlight
          </div>
        </div>

        <div id="skills-grid" class="skills-grid"></div>
      </section>

      <!-- PROJECTS -->
      <section id="projects" class="section" data-section="projects">
        <div class="section-header">
          <span class="eyebrow">03 / Featured Work & Experiments</span>
          <h2 class="section-title">Selected Projects</h2>
          <p class="section-subtitle">
            Interactive 3D-tilting project cards configured in <code>src/data/portfolioData.js</code> for easy customization.
          </p>
        </div>

        <div class="projects-grid">
          ${projects
            .map(
              (proj) => `
              <article class="glass-card project-card" data-project-id="${proj.id}" tabindex="0" role="button" aria-label="Inspect ${proj.title}">
                <div>
                  <div class="project-meta">
                    <span>${proj.category}</span>
                    <span>${proj.year}</span>
                  </div>
                  <h3 class="project-title">${proj.title}</h3>
                  <p class="project-sub">${proj.subtitle}</p>
                  <p class="project-desc">${proj.description}</p>
                </div>

                <div>
                  <div class="tech-stack">
                    ${proj.tech.map((t) => `<span class="tech-pill">${t}</span>`).join('')}
                  </div>
                  <div class="project-footer">
                    <span>${proj.demoLabel}</span>
                    <span>Inspect Details →</span>
                  </div>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      </section>

      <!-- CONTACT -->
      <section id="contact" class="section" data-section="contact">
        <div class="section-header">
          <span class="eyebrow">04 / Connect & Collaborate</span>
          <h2 class="section-title">Let’s build something remarkable.</h2>
          <p class="section-subtitle">
            Open to student collaborations, hackathons, open-source contributions, and software internships.
          </p>
        </div>

        <div class="contact-grid">
          <div class="glass-card identity-box">
            <h3 style="margin:0;font-family:var(--font-display)">Student Identity & Links</h3>
            <div class="copy-row">
              <div>
                <div class="stat-label">Full Name</div>
                <div class="stat-value">${profile.name}</div>
              </div>
              <button class="btn btn-glass btn-orbit" type="button" data-copy="${profile.name}">Copy</button>
            </div>

            <div class="copy-row">
              <div>
                <div class="stat-label">USN</div>
                <div class="stat-value mono">${profile.usn}</div>
              </div>
              <button class="btn btn-glass btn-orbit" type="button" data-copy="${profile.usn}">Copy USN</button>
            </div>

            <div class="copy-row">
              <div>
                <div class="stat-label">Email</div>
                <div class="stat-value" style="font-size:0.9rem">${profile.email}</div>
              </div>
              <button class="btn btn-glass btn-orbit" type="button" data-copy="${profile.email}">Copy</button>
            </div>

            <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.4rem">
              <a class="btn btn-glass" href="${profile.github}" target="_blank" rel="noreferrer">GitHub Profile</a>
              <a class="btn btn-glass" href="${profile.linkedin}" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>

          <form id="contact-form" class="glass-card contact-form" novalidate>
            <h3 style="margin:0;font-family:var(--font-display)">Send a Message</h3>
            <div class="field-group">
              <label for="sender-name">Your Name</label>
              <input id="sender-name" name="name" type="text" placeholder="Enter your name" required />
            </div>
            <div class="field-group">
              <label for="sender-email">Email Address</label>
              <input id="sender-email" name="email" type="email" placeholder="you@example.com" required />
            </div>
            <div class="field-group">
              <label for="sender-msg">Message</label>
              <textarea id="sender-msg" name="message" rows="4" placeholder="Project idea, internship opportunity, or hello..." required></textarea>
            </div>
            <button class="btn btn-primary" type="submit">Send Message</button>
          </form>
        </div>
      </section>

      <footer class="site-footer">
        <strong>${profile.name}</strong> • USN <span class="mono">${profile.usn}</span> • Built with Three.js & WebGL
      </footer>
    </main>

    <div id="project-modal" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="modal-panel">
        <div class="modal-header">
          <div>
            <div id="modal-category" class="eyebrow" style="margin-bottom:0.3rem"></div>
            <h3 id="modal-title" style="margin:0;font-family:var(--font-display);font-size:1.6rem"></h3>
          </div>
          <button id="modal-close-btn" class="modal-close" type="button" aria-label="Close modal">✕</button>
        </div>
        <p id="modal-desc" style="color:var(--text-soft)"></p>
        <ul id="modal-highlights" class="modal-list"></ul>
        <div id="modal-tech" class="tech-stack"></div>
      </div>
    </div>

    <div id="toast" class="toast hidden" role="status"></div>
  `;

  // Render Skills & Category Filtering
  const skillsGrid = root.querySelector('#skills-grid');
  const focusBanner = root.querySelector('#skill-focus-banner');
  let activeCategory = 'All';
  let activeSkillName = null;

  function drawSkills() {
    const filtered =
      activeCategory === 'All'
        ? skills
        : skills.filter((s) => s.category === activeCategory);

    skillsGrid.innerHTML = filtered
      .map(
        (s) => `
        <div class="glass-card skill-card ${activeSkillName === s.name ? 'highlighted' : ''}" data-skill-card="${s.name}">
          <div class="skill-top">
            <span class="skill-name">${s.name}</span>
            <span class="skill-cat">${s.category}</span>
          </div>
          <p class="skill-summary">${s.summary}</p>
          <div class="skill-bar-track">
            <div class="skill-bar-fill" style="width:${s.level}%"></div>
          </div>
        </div>
      `
      )
      .join('');

    skillsGrid.querySelectorAll('[data-skill-card]').forEach((card) => {
      card.addEventListener('click', () => {
        const name = card.getAttribute('data-skill-card');
        setFocusedSkill(name);
        onSkillFocus?.(name);
      });
    });
  }

  function setFocusedSkill(name) {
    activeSkillName = name;
    focusBanner.textContent = name
      ? `3D Node Spotlight: ${name}`
      : '3D Node Focus: Click a skill to spotlight';
    drawSkills();
  }

  drawSkills();

  root.querySelectorAll('[data-skill-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCategory = btn.getAttribute('data-skill-filter');
      root.querySelectorAll('[data-skill-filter]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      drawSkills();
    });
  });

  // Theme Switcher
  root.querySelectorAll('[data-theme-btn]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const themeId = btn.getAttribute('data-theme-btn');
      const preset = THEME_PRESETS[themeId];
      if (!preset) return;
      document.body.setAttribute('data-theme', themeId);
      root.querySelectorAll('[data-theme-btn]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      onThemeChange?.(preset);
    });
  });

  // Free 3D Orbit Toggle
  const orbitToggleBtn = root.querySelector('#orbit-toggle-btn');
  const heroOrbitBtn = root.querySelector('#hero-orbit-btn');
  const orbitExitBtn = root.querySelector('#orbit-exit-btn');
  const orbitHud = root.querySelector('#orbit-hud');
  let orbitEnabled = false;

  function toggleOrbit(forceState) {
    orbitEnabled = typeof forceState === 'boolean' ? forceState : !orbitEnabled;
    document.body.classList.toggle('orbit-active', orbitEnabled);
    orbitHud.classList.toggle('hidden', !orbitEnabled);
    orbitToggleBtn.classList.toggle('active', orbitEnabled);
    orbitToggleBtn.setAttribute('aria-pressed', String(orbitEnabled));
    orbitToggleBtn.textContent = orbitEnabled ? 'Exit 3D' : 'Explore 3D';
    onOrbitToggle?.(orbitEnabled);
  }

  orbitToggleBtn.addEventListener('click', () => toggleOrbit());
  heroOrbitBtn.addEventListener('click', () => toggleOrbit(true));
  orbitExitBtn.addEventListener('click', () => toggleOrbit(false));

  // Section Navigation & IntersectionObserver for 3D Camera Choreography
  const navLinks = root.querySelectorAll('[data-nav]');
  const railDots = root.querySelectorAll('[data-jump]');

  function setActiveNav(sectionId) {
    navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('data-nav') === sectionId));
    railDots.forEach((d) => d.classList.toggle('active', d.getAttribute('data-jump') === sectionId));
  }

  railDots.forEach((dot) => {
    dot.addEventListener('click', () => {
      const target = dot.getAttribute('data-jump');
      document.getElementById(target)?.scrollIntoView({ behavior: 'smooth' });
    });
  });

  const sections = Array.from(root.querySelectorAll('[data-section]'));
  let lastActiveSection = 'hero';

  function updateActiveSectionFromScroll() {
    const viewportMid = window.innerHeight * 0.45;
    let bestSection = lastActiveSection;
    let bestDistance = Infinity;

    for (const sec of sections) {
      const rect = sec.getBoundingClientRect();
      const secMid = rect.top + rect.height * 0.5;
      const dist = Math.abs(secMid - viewportMid);
      if (rect.bottom > 100 && rect.top < window.innerHeight - 100 && dist < bestDistance) {
        bestDistance = dist;
        bestSection = sec.getAttribute('data-section');
      }
    }

    if (bestSection !== lastActiveSection) {
      lastActiveSection = bestSection;
      setActiveNav(bestSection);
      onSectionChange?.(bestSection);
    }
  }

  window.addEventListener('scroll', updateActiveSectionFromScroll, { passive: true });
  updateActiveSectionFromScroll();

  // 3D Card Tilt & Project Modal
  const modal = root.querySelector('#project-modal');
  const modalTitle = root.querySelector('#modal-title');
  const modalCategory = root.querySelector('#modal-category');
  const modalDesc = root.querySelector('#modal-desc');
  const modalHighlights = root.querySelector('#modal-highlights');
  const modalTech = root.querySelector('#modal-tech');
  const modalCloseBtn = root.querySelector('#modal-close-btn');

  function openProjectModal(projId) {
    const proj = projects.find((p) => p.id === projId);
    if (!proj) return;
    modalCategory.textContent = `${proj.category} • ${proj.year}`;
    modalTitle.textContent = proj.title;
    modalDesc.textContent = proj.description;
    modalHighlights.innerHTML = proj.highlights.map((h) => `<li>${h}</li>`).join('');
    modalTech.innerHTML = proj.tech.map((t) => `<span class="tech-pill">${t}</span>`).join('');
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  modalCloseBtn.addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      if (orbitEnabled) toggleOrbit(false);
    }
  });

  root.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
    card.addEventListener('click', () => {
      openProjectModal(card.getAttribute('data-project-id'));
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openProjectModal(card.getAttribute('data-project-id'));
      }
    });
  });

  // Toast & Copy Buttons
  const toastEl = root.querySelector('#toast');
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3000);
  }

  root.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const val = btn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(val);
        showToast(`Copied "${val}" to clipboard`);
      } catch {
        showToast(`Value: ${val}`);
      }
    });
  });

  // Contact Form Validation
  const form = root.querySelector('#contact-form');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();

    if (!name || !email.includes('@') || message.length < 4) {
      showToast('Please enter a valid name, email, and message.');
      return;
    }

    form.reset();
    showToast(`Message ready for ${profile.name} (${profile.usn}) — thanks, ${name}!`);
  });

  return {
    highlightSkillFrom3D(skillName) {
      setFocusedSkill(skillName);
    },
    showToast,
  };
}
