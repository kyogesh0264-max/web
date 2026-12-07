import './styles/main.css';
import { PORTFOLIO_DATA, THEME_PRESETS } from './data/portfolioData.js';
import { PortfolioScene } from './scene/PortfolioScene.js';
import { renderPortfolio } from './ui/renderPortfolio.js';

const appRoot = document.getElementById('app');
const canvas = document.getElementById('bg-canvas');
const fallbackBanner = document.getElementById('webgl-fallback');

let sceneController = null;
let uiController = null;

uiController = renderPortfolio(appRoot, {
  onThemeChange: (preset) => {
    sceneController?.setTheme(preset);
  },
  onSectionChange: (sectionId) => {
    sceneController?.setSection(sectionId);
  },
  onOrbitToggle: (enabled) => {
    sceneController?.setOrbitMode(enabled);
  },
  onSkillFocus: (skillName) => {
    sceneController?.focusSkill(skillName);
  },
});

try {
  sceneController = new PortfolioScene(canvas, {
    profile: PORTFOLIO_DATA.profile,
    skills: PORTFOLIO_DATA.skills,
    theme: THEME_PRESETS.cyber,
    onSkillHover: () => {},
    onSkillSelect: (skillName) => {
      uiController?.highlightSkillFrom3D(skillName);
      uiController?.showToast(`Spotlighted 3D skill node: ${skillName}`);
    },
  });
} catch (err) {
  console.warn('WebGL initialization failed:', err);
  fallbackBanner?.classList.remove('hidden');
}

window.addEventListener('beforeunload', () => {
  sceneController?.dispose();
});
