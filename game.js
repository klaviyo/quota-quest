import { LEVELS } from './levels.js';

// =============================================================================
// KLAVIYO COLOR PALETTE
// =============================================================================
const COLORS = {
  charcoal: '#232426',
  cotton: '#FFFAF3',
  poppy: '#EF6351',
  sage: '#BBC7B6',
  lavender: '#C9AEF1',
  lemon: '#F9FD99',
  sand: '#E9DCC6',
  white: '#FFFFFF',
  success: '#4CAF50'
};

// =============================================================================
// GAME STATE
// =============================================================================
let currentLevel = 0;
let scores = [];
let currentLevelData = null;
let gameLoop = null;
let arenaActive = false;
let dialogVisible = false;

// Player customization
let playerConfig = {
  name: 'Player',
  hat: 'none',
  top: 'shirt',
  shoes: 'dress'
};

// Progress tracking
let gameProgress = {
  gamesPlayed: 0,
  bestLevel: 0,
  timesCompleted: 0,
  totalScores: [],
  lastPlayed: null
};

// API endpoint - uses relative URL for production (Vercel), falls back to localhost for dev
const API_URL = window.location.hostname === 'localhost'
  ? 'http://localhost:3000/api/grade'
  : '/api/grade';

// =============================================================================
// LOCAL STORAGE
// =============================================================================
function loadProgress() {
  try {
    const saved = localStorage.getItem('quotaCrusherProgress');
    if (saved) {
      gameProgress = { ...gameProgress, ...JSON.parse(saved) };
    }
    const savedConfig = localStorage.getItem('quotaCrusherPlayer');
    if (savedConfig) {
      playerConfig = { ...playerConfig, ...JSON.parse(savedConfig) };
    }
  } catch (e) {
    console.log('Could not load progress:', e);
  }
  updateProgressDisplay();
  updateCustomizationUI();
}

function saveProgress() {
  try {
    localStorage.setItem('quotaCrusherProgress', JSON.stringify(gameProgress));
    localStorage.setItem('quotaCrusherPlayer', JSON.stringify(playerConfig));
  } catch (e) {
    console.log('Could not save progress:', e);
  }
}

function updateProgressDisplay() {
  document.getElementById('games-played').textContent = gameProgress.gamesPlayed;
  document.getElementById('best-level').textContent = gameProgress.bestLevel;
  document.getElementById('total-completed').textContent = gameProgress.timesCompleted;

  if (gameProgress.totalScores.length > 0) {
    const avg = Math.round(gameProgress.totalScores.reduce((a, b) => a + b, 0) / gameProgress.totalScores.length);
    document.getElementById('avg-score').textContent = avg;
  }
}

// =============================================================================
// AVATAR CUSTOMIZATION
// =============================================================================
function setupCustomization() {
  const nameInput = document.getElementById('player-name');
  nameInput.value = playerConfig.name;
  nameInput.addEventListener('input', (e) => {
    playerConfig.name = e.target.value || 'Player';
    saveProgress();
  });

  document.querySelectorAll('.option-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const type = btn.dataset.type;
      const value = btn.dataset.value;

      document.querySelectorAll(`.option-btn[data-type="${type}"]`).forEach(b => {
        b.classList.remove('selected');
      });
      btn.classList.add('selected');

      playerConfig[type] = value;
      saveProgress();
      drawAvatarPreview();
    });
  });

  drawAvatarPreview();
}

function updateCustomizationUI() {
  document.getElementById('player-name').value = playerConfig.name;

  ['hat', 'top', 'shoes'].forEach(type => {
    document.querySelectorAll(`.option-btn[data-type="${type}"]`).forEach(btn => {
      btn.classList.toggle('selected', btn.dataset.value === playerConfig[type]);
    });
  });
}

function drawAvatarPreview() {
  const canvas = document.getElementById('avatar-preview-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawCharacter(ctx, 50, 70, 2.5, playerConfig, true);
}

// =============================================================================
// CHARACTER SPRITE DRAWING
// =============================================================================
function drawCharacter(ctx, x, y, scale, config, isPlayer = true) {
  const s = scale;

  ctx.save();
  ctx.translate(x, y);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 18 * s, 8 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = COLORS.charcoal;
  ctx.fillRect(-5 * s, 8 * s, 3 * s, 10 * s);
  ctx.fillRect(2 * s, 8 * s, 3 * s, 10 * s);

  // Shoes
  const shoeColors = { dress: '#3d2314', sneakers: '#ffffff', boots: '#5c4033' };
  ctx.fillStyle = shoeColors[config.shoes] || shoeColors.dress;
  ctx.fillRect(-6 * s, 16 * s, 5 * s, 3 * s);
  ctx.fillRect(1 * s, 16 * s, 5 * s, 3 * s);

  if (config.shoes === 'sneakers') {
    ctx.fillStyle = COLORS.poppy;
    ctx.fillRect(-5 * s, 17 * s, 3 * s, 1 * s);
    ctx.fillRect(2 * s, 17 * s, 3 * s, 1 * s);
  }

  // Body/Torso
  const topColors = {
    shirt: isPlayer ? COLORS.sage : COLORS.poppy,
    vest: '#8B4513',
    sweater: COLORS.lavender
  };
  ctx.fillStyle = topColors[config.top] || topColors.shirt;
  ctx.fillRect(-7 * s, -4 * s, 14 * s, 14 * s);

  if (config.top === 'shirt') {
    ctx.fillStyle = COLORS.cotton;
    ctx.beginPath();
    ctx.moveTo(-2 * s, -4 * s);
    ctx.lineTo(0, -1 * s);
    ctx.lineTo(2 * s, -4 * s);
    ctx.fill();
  }

  if (config.top === 'vest') {
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(-6 * s, -2 * s, 2 * s, 10 * s);
    ctx.fillRect(4 * s, -2 * s, 2 * s, 10 * s);
  }

  if (config.top === 'sweater') {
    ctx.fillStyle = COLORS.cotton;
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(-6 * s, (i * 4 - 2) * s, 12 * s, 1 * s);
    }
  }

  // Arms
  ctx.fillStyle = topColors[config.top] || topColors.shirt;
  ctx.fillRect(-10 * s, -2 * s, 4 * s, 10 * s);
  ctx.fillRect(6 * s, -2 * s, 4 * s, 10 * s);

  // Hands
  ctx.fillStyle = '#FDBF84';
  ctx.fillRect(-10 * s, 6 * s, 4 * s, 3 * s);
  ctx.fillRect(6 * s, 6 * s, 4 * s, 3 * s);

  // Head
  ctx.fillStyle = '#FDBF84';
  ctx.fillRect(-6 * s, -16 * s, 12 * s, 13 * s);

  // Hair
  ctx.fillStyle = isPlayer ? '#4a3728' : COLORS.charcoal;
  ctx.fillRect(-7 * s, -18 * s, 14 * s, 5 * s);
  ctx.fillRect(-7 * s, -16 * s, 2 * s, 3 * s);
  ctx.fillRect(5 * s, -16 * s, 2 * s, 3 * s);

  // Eyes
  ctx.fillStyle = COLORS.charcoal;
  ctx.fillRect(-4 * s, -12 * s, 2 * s, 2 * s);
  ctx.fillRect(2 * s, -12 * s, 2 * s, 2 * s);

  // Eye shine
  ctx.fillStyle = COLORS.white;
  ctx.fillRect(-4 * s, -12 * s, 1 * s, 1 * s);
  ctx.fillRect(2 * s, -12 * s, 1 * s, 1 * s);

  // Mouth
  ctx.fillStyle = isPlayer ? COLORS.poppy : COLORS.charcoal;
  ctx.fillRect(-2 * s, -8 * s, 4 * s, 1 * s);

  // Hat
  if (config.hat === 'cap') {
    ctx.fillStyle = COLORS.poppy;
    ctx.fillRect(-8 * s, -20 * s, 16 * s, 4 * s);
    ctx.fillRect(-10 * s, -17 * s, 8 * s, 2 * s);
  } else if (config.hat === 'tophat') {
    ctx.fillStyle = COLORS.charcoal;
    ctx.fillRect(-6 * s, -28 * s, 12 * s, 10 * s);
    ctx.fillRect(-9 * s, -19 * s, 18 * s, 3 * s);
    ctx.fillStyle = COLORS.poppy;
    ctx.fillRect(-5 * s, -21 * s, 10 * s, 2 * s);
  }

  ctx.restore();
}

function drawProspect(ctx, x, y, scale, frame, isChasing = true) {
  const s = scale;
  const bounce = isChasing ? Math.sin(frame * 0.15) * 2 : 0;

  ctx.save();
  ctx.translate(x, y + bounce);

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 18 * s, 8 * s, 3 * s, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(-5 * s, 8 * s, 3 * s, 10 * s);
  ctx.fillRect(2 * s, 8 * s, 3 * s, 10 * s);

  // Shoes
  ctx.fillStyle = '#2d1810';
  ctx.fillRect(-6 * s, 16 * s, 5 * s, 3 * s);
  ctx.fillRect(1 * s, 16 * s, 5 * s, 3 * s);

  // Body - business suit
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(-7 * s, -4 * s, 14 * s, 14 * s);

  // Tie
  ctx.fillStyle = COLORS.poppy;
  ctx.beginPath();
  ctx.moveTo(0, -4 * s);
  ctx.lineTo(-2 * s, 0);
  ctx.lineTo(0, 8 * s);
  ctx.lineTo(2 * s, 0);
  ctx.closePath();
  ctx.fill();

  // Arms
  ctx.fillStyle = '#2c3e50';
  ctx.fillRect(-10 * s, -2 * s, 4 * s, 10 * s);
  ctx.fillRect(6 * s, -2 * s, 4 * s, 10 * s);

  // Hands
  ctx.fillStyle = '#FDBF84';
  ctx.fillRect(-10 * s, 6 * s, 4 * s, 3 * s);
  ctx.fillRect(6 * s, 6 * s, 4 * s, 3 * s);

  // Head
  ctx.fillStyle = '#FDBF84';
  ctx.fillRect(-6 * s, -16 * s, 12 * s, 13 * s);

  // Hair
  ctx.fillStyle = '#2c2c2c';
  ctx.fillRect(-7 * s, -18 * s, 14 * s, 4 * s);

  // Eyes
  ctx.fillStyle = COLORS.charcoal;
  ctx.fillRect(-4 * s, -12 * s, 2 * s, 2 * s);
  ctx.fillRect(2 * s, -12 * s, 2 * s, 2 * s);

  // Determined expression
  ctx.fillStyle = COLORS.charcoal;
  ctx.fillRect(-3 * s, -8 * s, 6 * s, 1 * s);

  // Exclamation mark (only when chasing)
  if (isChasing) {
    ctx.fillStyle = COLORS.poppy;
    ctx.fillRect(-1 * s, -26 * s, 2 * s, 6 * s);
    ctx.fillRect(-1 * s, -18 * s, 2 * s, 2 * s);
  } else {
    // Question mark when not chasing yet
    ctx.fillStyle = COLORS.lemon;
    ctx.font = `bold ${12 * s}px Inter`;
    ctx.textAlign = 'center';
    ctx.fillText('?', 0, -20 * s);
  }

  ctx.restore();
}

// Draw office coworkers at water cooler
function drawWaterCoolerGroup(ctx, x, y, tileSize, frame) {
  // Water cooler
  ctx.fillStyle = '#a0c4e8';
  ctx.fillRect(x + tileSize/2 - 8, y + 10, 16, 24);
  ctx.fillStyle = '#4a90d9';
  ctx.fillRect(x + tileSize/2 - 6, y + 14, 12, 16);

  // Two coworkers chatting
  const offsets = [[-12, 0], [12, 0]];
  offsets.forEach(([ox, oy], i) => {
    const cx = x + tileSize/2 + ox;
    const cy = y + tileSize/2 + oy;
    const bob = Math.sin(frame * 0.1 + i) * 1;

    // Simple coworker sprite
    ctx.fillStyle = i === 0 ? '#6b8e7d' : '#b8a088';
    ctx.fillRect(cx - 5, cy - 8 + bob, 10, 12);
    ctx.fillStyle = '#FDBF84';
    ctx.fillRect(cx - 4, cy - 14 + bob, 8, 8);
    ctx.fillStyle = '#4a3728';
    ctx.fillRect(cx - 4, cy - 16 + bob, 8, 3);
  });
}

// =============================================================================
// AUDIO ENGINE
// =============================================================================
class SoundEngine {
  constructor() {
    this.audioContext = null;
    this.enabled = true;
  }

  init() {
    if (!this.audioContext) {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  beep(frequency = 440, duration = 0.1, type = 'square') {
    if (!this.enabled || !this.audioContext) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, this.audioContext.currentTime);

    gainNode.gain.setValueAtTime(0.08, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  move() { this.beep(220, 0.03, 'square'); }
  bump() { this.beep(150, 0.08, 'square'); setTimeout(() => this.beep(100, 0.08, 'square'), 40); }
  encounter() { this.beep(440, 0.1, 'square'); setTimeout(() => this.beep(550, 0.1, 'square'), 80); setTimeout(() => this.beep(660, 0.12, 'square'), 160); }
  success() { [523, 659, 784, 1047].forEach((freq, i) => { setTimeout(() => this.beep(freq, 0.12, 'square'), i * 80); }); }
  failure() { this.beep(200, 0.15, 'sawtooth'); setTimeout(() => this.beep(150, 0.2, 'sawtooth'), 120); }
  levelComplete() { [392, 440, 494, 523, 587, 659, 784].forEach((freq, i) => { setTimeout(() => this.beep(freq, 0.1, 'square'), i * 60); }); }
  victory() { [523, 523, 523, 659, 784, 784, 659, 784, 1047].forEach((freq, i) => { setTimeout(() => this.beep(freq, 0.15, 'square'), i * 120); }); }
  levelStart() { this.beep(330, 0.08, 'square'); setTimeout(() => this.beep(440, 0.08, 'square'), 80); setTimeout(() => this.beep(550, 0.12, 'square'), 160); }
}

const sound = new SoundEngine();

// =============================================================================
// GAME ARENA - With Progressive Difficulty
// =============================================================================
class GameArena {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');

    this.tileSize = 48;
    this.cols = Math.floor(this.canvas.width / this.tileSize);
    this.rows = Math.floor(this.canvas.height / this.tileSize);

    // Player
    this.player = { x: 2, y: Math.floor(this.rows / 2), scale: 1.2 };

    // Multiple prospects for harder levels
    this.prospects = [];

    // Obstacles and decorations
    this.obstacles = [];
    this.furniture = [];
    this.decorations = []; // Non-blocking visual elements

    // Input
    this.keys = {};
    this.moveDelay = 0;
    this.playerMoveRate = 6;

    // Animation & timing
    this.frame = 0;
    this.levelStartTime = 0;
    this.chaseDelay = 60; // ~1 second at 60fps before prospects start chasing

    this.setupKeyboardInput();
  }

  setupKeyboardInput() {
    document.addEventListener('keydown', (e) => {
      if (!arenaActive || dialogVisible) return;
      const key = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(key)) {
        e.preventDefault();
        this.keys[key] = true;
      }
    });

    document.addEventListener('keyup', (e) => {
      this.keys[e.key.toLowerCase()] = false;
    });
  }

  // Get difficulty tier (increases every 3 levels)
  getDifficultyTier(levelIndex) {
    return Math.floor(levelIndex / 3);
  }

  generateLevel(levelIndex) {
    this.player.x = 2;
    this.player.y = Math.floor(this.rows / 2);
    this.levelStartTime = 0;
    this.frame = 0;

    const tier = this.getDifficultyTier(levelIndex);

    // Generate prospects based on difficulty
    this.generateProspects(levelIndex, tier);

    // Generate obstacles based on difficulty
    this.generateObstacles(levelIndex, tier);
  }

  generateProspects(levelIndex, tier) {
    this.prospects = [];

    // Number of prospects: 1 for tier 0, 2 for tier 1-2, 3 for tier 3+
    const numProspects = Math.min(1 + Math.floor(tier / 2), 3);

    // Base positions for prospects
    const basePositions = [
      { x: this.cols - 4, y: 2 },
      { x: this.cols - 3, y: this.rows - 3 },
      { x: Math.floor(this.cols / 2), y: 2 },
      { x: this.cols - 4, y: Math.floor(this.rows / 2) }
    ];

    // Vary positions based on level
    const shuffled = [...basePositions].sort(() => Math.random() - 0.5);

    for (let i = 0; i < numProspects; i++) {
      const pos = shuffled[i % shuffled.length];
      this.prospects.push({
        x: pos.x + (levelIndex % 3) - 1,
        y: Math.max(2, Math.min(this.rows - 3, pos.y + (i * 2))),
        moveTimer: i * 10, // Stagger movement
        moveDelay: Math.max(10, 18 - tier * 2), // Faster at higher tiers
        scale: 1.2
      });
    }
  }

  generateObstacles(levelIndex, tier) {
    this.obstacles = [];
    this.furniture = [];
    this.decorations = [];

    // Walls
    for (let x = 0; x < this.cols; x++) {
      this.obstacles.push({ x, y: 0, type: 'wall' });
      this.obstacles.push({ x, y: this.rows - 1, type: 'wall' });
    }
    for (let y = 1; y < this.rows - 1; y++) {
      this.obstacles.push({ x: 0, y, type: 'wall' });
      this.obstacles.push({ x: this.cols - 1, y, type: 'wall' });
    }

    // Base furniture count increases with tier
    const baseFurnitureCount = 2 + tier;

    // Furniture types based on difficulty
    const furnitureTypes = ['desk', 'table', 'plant', 'cabinet'];
    if (tier >= 2) furnitureTypes.push('waterCooler');

    // Generate random furniture avoiding player start and exits
    const usedPositions = new Set();
    usedPositions.add(`2,${Math.floor(this.rows / 2)}`); // Player start
    usedPositions.add(`${this.cols - 2},${Math.floor(this.rows / 2)}`); // Exit

    // Add some structured furniture based on level theme
    const levelThemes = [
      // Levels 1-3: Simple office
      [{ x: 5, y: 3, type: 'desk' }],
      [{ x: 4, y: 2, type: 'cabinet' }, { x: 10, y: 6, type: 'plant' }],
      [{ x: 8, y: 4, type: 'table' }],
      // Levels 4-6: Busier office
      [{ x: 6, y: 3, type: 'desk' }, { x: 6, y: 6, type: 'desk' }],
      [{ x: 5, y: 2, type: 'waterCooler' }, { x: 10, y: 5, type: 'plant' }],
      [{ x: 4, y: 4, type: 'cabinet' }, { x: 11, y: 4, type: 'cabinet' }],
      // Levels 7-9: Complex layout
      [{ x: 5, y: 3, type: 'desk' }, { x: 9, y: 3, type: 'desk' }, { x: 7, y: 6, type: 'waterCooler' }],
      [{ x: 6, y: 2, type: 'table' }, { x: 6, y: 3, type: 'table' }, { x: 6, y: 4, type: 'table' }],
      [{ x: 4, y: 5, type: 'plant' }, { x: 8, y: 2, type: 'cabinet' }, { x: 11, y: 6, type: 'waterCooler' }],
    ];

    // Get base layout for this level (cycle through themes)
    const themeIndex = levelIndex % levelThemes.length;
    const baseLayout = levelThemes[themeIndex] || [];

    baseLayout.forEach(item => {
      const key = `${item.x},${item.y}`;
      if (!usedPositions.has(key)) {
        this.obstacles.push(item);
        this.furniture.push(item);
        usedPositions.add(key);
      }
    });

    // Add extra random obstacles based on tier
    const extraObstacles = tier;
    for (let i = 0; i < extraObstacles; i++) {
      let attempts = 0;
      while (attempts < 20) {
        const x = 3 + Math.floor(Math.random() * (this.cols - 6));
        const y = 2 + Math.floor(Math.random() * (this.rows - 4));
        const key = `${x},${y}`;

        if (!usedPositions.has(key)) {
          const type = furnitureTypes[Math.floor(Math.random() * furnitureTypes.length)];
          this.obstacles.push({ x, y, type });
          this.furniture.push({ x, y, type });
          usedPositions.add(key);
          break;
        }
        attempts++;
      }
    }
  }

  isBlocked(x, y) {
    if (x < 1 || x >= this.cols - 1 || y < 1 || y >= this.rows - 1) return true;
    return this.obstacles.some(o => o.x === x && o.y === y);
  }

  isProspectAt(x, y, excludeIndex = -1) {
    return this.prospects.some((p, i) => i !== excludeIndex && p.x === x && p.y === y);
  }

  update() {
    this.frame++;
    this.levelStartTime++;

    // Player movement
    if (this.moveDelay <= 0) {
      let dx = 0, dy = 0;

      if (this.keys['arrowup'] || this.keys['w']) dy = -1;
      else if (this.keys['arrowdown'] || this.keys['s']) dy = 1;
      else if (this.keys['arrowleft'] || this.keys['a']) dx = -1;
      else if (this.keys['arrowright'] || this.keys['d']) dx = 1;

      if (dx !== 0 || dy !== 0) {
        const newX = this.player.x + dx;
        const newY = this.player.y + dy;

        if (!this.isBlocked(newX, newY) && !this.isProspectAt(newX, newY)) {
          this.player.x = newX;
          this.player.y = newY;
          sound.move();
        } else {
          sound.bump();
        }

        this.moveDelay = this.playerMoveRate;

        if (this.isNearAnyProspect()) {
          this.onProspectCollision();
          return;
        }
      }
    } else {
      this.moveDelay--;
    }

    // Prospect chasing (after delay)
    const isChasing = this.levelStartTime > this.chaseDelay;

    if (isChasing) {
      this.prospects.forEach((prospect, index) => {
        prospect.moveTimer++;
        if (prospect.moveTimer >= prospect.moveDelay) {
          prospect.moveTimer = 0;
          this.moveProspect(prospect, index);
        }
      });
    }

    if (this.isNearAnyProspect()) {
      this.onProspectCollision();
    }
  }

  isNearAnyProspect() {
    return this.prospects.some(prospect => {
      const dx = Math.abs(this.player.x - prospect.x);
      const dy = Math.abs(this.player.y - prospect.y);
      return (dx <= 1 && dy <= 1) && (dx + dy <= 1);
    });
  }

  moveProspect(prospect, index) {
    const dx = this.player.x - prospect.x;
    const dy = this.player.y - prospect.y;

    let newX = prospect.x;
    let newY = prospect.y;

    if (Math.abs(dx) >= Math.abs(dy)) {
      newX = prospect.x + (dx > 0 ? 1 : -1);
      if (this.isBlocked(newX, newY) || this.isProspectAt(newX, newY, index)) {
        newX = prospect.x;
        newY = prospect.y + (dy > 0 ? 1 : (dy < 0 ? -1 : 0));
      }
    } else {
      newY = prospect.y + (dy > 0 ? 1 : -1);
      if (this.isBlocked(prospect.x, newY) || this.isProspectAt(prospect.x, newY, index)) {
        newY = prospect.y;
        newX = prospect.x + (dx > 0 ? 1 : (dx < 0 ? -1 : 0));
      }
    }

    if (!this.isBlocked(newX, newY) && !this.isProspectAt(newX, newY, index)) {
      prospect.x = newX;
      prospect.y = newY;
    }
  }

  onProspectCollision() {
    sound.encounter();
    arenaActive = false;
    if (gameLoop) {
      cancelAnimationFrame(gameLoop);
      gameLoop = null;
    }
    showChallengeDialog();
  }

  render() {
    const ctx = this.ctx;
    const isChasing = this.levelStartTime > this.chaseDelay;

    // Background - office floor
    ctx.fillStyle = COLORS.sand;
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Floor pattern
    ctx.strokeStyle = 'rgba(35, 36, 38, 0.1)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= this.cols; x++) {
      ctx.beginPath();
      ctx.moveTo(x * this.tileSize, 0);
      ctx.lineTo(x * this.tileSize, this.canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y <= this.rows; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * this.tileSize);
      ctx.lineTo(this.canvas.width, y * this.tileSize);
      ctx.stroke();
    }

    // Draw walls
    this.obstacles.filter(o => o.type === 'wall').forEach(wall => {
      ctx.fillStyle = COLORS.charcoal;
      ctx.fillRect(wall.x * this.tileSize, wall.y * this.tileSize, this.tileSize, this.tileSize);
      ctx.fillStyle = 'rgba(255,255,255,0.1)';
      ctx.fillRect(wall.x * this.tileSize + 2, wall.y * this.tileSize + 2, this.tileSize - 4, 4);
    });

    // Draw furniture
    this.furniture.forEach(item => {
      const cx = item.x * this.tileSize + this.tileSize / 2;
      const cy = item.y * this.tileSize + this.tileSize / 2;
      const x = item.x * this.tileSize;
      const y = item.y * this.tileSize;

      if (item.type === 'desk') {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(cx - 20, cy - 12, 40, 24);
        ctx.fillStyle = '#654321';
        ctx.fillRect(cx - 18, cy - 10, 36, 20);
        ctx.fillStyle = COLORS.charcoal;
        ctx.fillRect(cx - 8, cy - 8, 16, 12);
        ctx.fillStyle = '#4a90d9';
        ctx.fillRect(cx - 6, cy - 6, 12, 8);
      } else if (item.type === 'table') {
        ctx.fillStyle = '#D2691E';
        ctx.fillRect(cx - 18, cy - 10, 36, 20);
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(cx - 16, cy - 8, 32, 16);
      } else if (item.type === 'plant') {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(cx - 8, cy + 4, 16, 12);
        ctx.fillStyle = COLORS.sage;
        ctx.beginPath();
        ctx.arc(cx, cy - 4, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7a9e74';
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 6, 8, 0, Math.PI * 2);
        ctx.fill();
      } else if (item.type === 'cabinet') {
        ctx.fillStyle = '#696969';
        ctx.fillRect(cx - 12, cy - 16, 24, 32);
        ctx.fillStyle = '#808080';
        ctx.fillRect(cx - 10, cy - 14, 20, 8);
        ctx.fillRect(cx - 10, cy - 4, 20, 8);
        ctx.fillRect(cx - 10, cy + 6, 20, 8);
        ctx.fillStyle = COLORS.charcoal;
        ctx.fillRect(cx + 4, cy - 10, 4, 2);
        ctx.fillRect(cx + 4, cy, 4, 2);
        ctx.fillRect(cx + 4, cy + 10, 4, 2);
      } else if (item.type === 'waterCooler') {
        drawWaterCoolerGroup(ctx, x, y, this.tileSize, this.frame);
      }
    });

    // Draw exit door
    const exitX = (this.cols - 2) * this.tileSize;
    const exitY = Math.floor(this.rows / 2) * this.tileSize;
    ctx.fillStyle = '#654321';
    ctx.fillRect(exitX + 8, exitY + 4, this.tileSize - 16, this.tileSize - 8);
    ctx.fillStyle = COLORS.poppy;
    ctx.fillRect(exitX + 12, exitY + 8, this.tileSize - 24, this.tileSize - 16);
    ctx.fillStyle = COLORS.lemon;
    ctx.beginPath();
    ctx.arc(exitX + this.tileSize - 18, exitY + this.tileSize / 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = COLORS.cotton;
    ctx.font = 'bold 10px Inter';
    ctx.textAlign = 'center';
    ctx.fillText('EXIT', exitX + this.tileSize / 2, exitY + this.tileSize / 2 + 3);

    // Draw prospects
    this.prospects.forEach(prospect => {
      const prospectX = prospect.x * this.tileSize + this.tileSize / 2;
      const prospectY = prospect.y * this.tileSize + this.tileSize / 2;
      drawProspect(ctx, prospectX, prospectY, prospect.scale, this.frame, isChasing);
    });

    // Draw player
    const playerX = this.player.x * this.tileSize + this.tileSize / 2;
    const playerY = this.player.y * this.tileSize + this.tileSize / 2;
    drawCharacter(ctx, playerX, playerY, this.player.scale, playerConfig, true);

    // Player name
    ctx.fillStyle = COLORS.charcoal;
    ctx.font = 'bold 12px Inter';
    ctx.textAlign = 'center';
    ctx.fillText(playerConfig.name, playerX, playerY - 28 * this.player.scale);

    // HUD
    ctx.fillStyle = COLORS.charcoal;
    ctx.font = 'bold 14px Inter';
    ctx.textAlign = 'left';

    if (!isChasing) {
      const remaining = Math.ceil((this.chaseDelay - this.levelStartTime) / 60);
      ctx.fillStyle = COLORS.lemon;
      ctx.fillText(`Get ready... ${remaining}`, 10, this.canvas.height - 12);
    } else {
      const nearestDist = Math.min(...this.prospects.map(p =>
        Math.abs(this.player.x - p.x) + Math.abs(this.player.y - p.y)
      ));

      if (nearestDist <= 4) {
        ctx.fillStyle = COLORS.poppy;
        ctx.fillText(`⚠ PROSPECT${this.prospects.length > 1 ? 'S' : ''} INCOMING!`, 10, this.canvas.height - 12);
      } else {
        ctx.fillText(`${this.prospects.length} prospect${this.prospects.length > 1 ? 's' : ''} chasing you!`, 10, this.canvas.height - 12);
      }
    }

    // Difficulty indicator
    const tier = this.getDifficultyTier(currentLevel);
    if (tier > 0) {
      ctx.fillStyle = COLORS.poppy;
      ctx.textAlign = 'right';
      ctx.fillText('★'.repeat(tier + 1), this.canvas.width - 10, this.canvas.height - 12);
    }
  }
}

let arena = null;

// =============================================================================
// SCREEN MANAGEMENT
// =============================================================================
function showScreen(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
}

// =============================================================================
// CHALLENGE DIALOG (Overlay instead of full screen)
// =============================================================================
function showChallengeDialog() {
  dialogVisible = true;

  const dialog = document.getElementById('challenge-dialog');
  const overlay = document.getElementById('dialog-overlay');

  // Reset section visibility (in case previous challenge showed result)
  document.getElementById('dialog-question-section').classList.remove('hidden');
  document.getElementById('dialog-input-section').classList.remove('hidden');
  document.getElementById('dialog-result-section').classList.add('hidden');
  document.getElementById('dialog-loading').classList.remove('visible');

  // Populate dialog content
  document.getElementById('dialog-prospect-name').textContent = currentLevelData.prospectName;
  document.getElementById('dialog-dialogue').textContent = currentLevelData.prospectDialogue;
  document.getElementById('dialog-question').textContent = currentLevelData.question;
  document.getElementById('dialog-category').textContent = currentLevelData.category;
  document.getElementById('dialog-hint-text').textContent = currentLevelData.hint;
  document.getElementById('dialog-response-input').value = '';
  document.getElementById('dialog-hint-section').classList.remove('visible');
  document.getElementById('dialog-submit-btn').disabled = false;

  overlay.classList.add('visible');
  dialog.classList.add('visible');

  setTimeout(() => document.getElementById('dialog-response-input').focus(), 100);
}

function hideChallengeDialog() {
  dialogVisible = false;
  document.getElementById('challenge-dialog').classList.remove('visible');
  document.getElementById('dialog-overlay').classList.remove('visible');
}

window.toggleDialogHint = function() {
  document.getElementById('dialog-hint-section').classList.toggle('visible');
};

window.submitDialogResponse = async function() {
  const userResponse = document.getElementById('dialog-response-input').value.trim();

  if (!userResponse) {
    sound.bump();
    alert('Please enter a response before submitting!');
    return;
  }

  document.getElementById('dialog-submit-btn').disabled = true;
  document.getElementById('dialog-loading').classList.add('visible');

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userResponse,
        referenceAnswer: currentLevelData.referenceAnswer,
        scenario: currentLevelData.question
      })
    });

    if (!response.ok) throw new Error('Failed to grade response');

    const result = await response.json();
    document.getElementById('dialog-loading').classList.remove('visible');
    showDialogResult(result.score, result.feedback);
  } catch (error) {
    console.error('Grading error:', error);
    sound.failure();
    document.getElementById('dialog-loading').classList.remove('visible');
    alert('Error connecting to grading server. Make sure the server is running on port 3000.');
    document.getElementById('dialog-submit-btn').disabled = false;
  }
};

function showDialogResult(score, feedback) {
  const passed = score >= currentLevelData.passingScore;
  scores.push(score);

  gameProgress.totalScores.push(score);
  saveProgress();

  if (passed) {
    sound.success();
  } else {
    sound.failure();
  }

  // Hide question, show result
  document.getElementById('dialog-question-section').classList.add('hidden');
  document.getElementById('dialog-input-section').classList.add('hidden');
  document.getElementById('dialog-result-section').classList.remove('hidden');

  const resultTitle = document.getElementById('dialog-result-title');
  const scoreDisplay = document.getElementById('dialog-score-display');

  if (passed) {
    resultTitle.textContent = 'SUCCESS!';
    resultTitle.className = 'dialog-result-title success';
    scoreDisplay.className = 'dialog-score pass';
  } else {
    resultTitle.textContent = 'NOT QUITE!';
    resultTitle.className = 'dialog-result-title failure';
    scoreDisplay.className = 'dialog-score fail';
  }

  scoreDisplay.textContent = `${score}/100`;
  document.getElementById('dialog-feedback-text').textContent = feedback;
  document.getElementById('dialog-reference-answer').textContent = currentLevelData.referenceAnswer;

  document.getElementById('dialog-next-btn').style.display = passed ? 'inline-block' : 'none';
  document.getElementById('dialog-retry-btn').style.display = passed ? 'none' : 'inline-block';
}

window.dialogNextLevel = function() {
  sound.levelComplete();
  hideChallengeDialog();
  resetDialogState();

  if (currentLevel < LEVELS.length - 1) {
    setTimeout(() => loadArena(currentLevel + 1), 400);
  } else {
    gameProgress.timesCompleted++;
    saveProgress();
    setTimeout(() => showVictory(), 400);
  }
};

window.dialogRetryLevel = function() {
  scores.pop();
  hideChallengeDialog();
  resetDialogState();
  setTimeout(() => loadArena(currentLevel), 200);
};

function resetDialogState() {
  document.getElementById('dialog-question-section').classList.remove('hidden');
  document.getElementById('dialog-input-section').classList.remove('hidden');
  document.getElementById('dialog-result-section').classList.add('hidden');
  document.getElementById('dialog-submit-btn').disabled = false;
}

// =============================================================================
// GAME FLOW
// =============================================================================
window.startGame = function () {
  sound.init();
  sound.success();

  currentLevel = 0;
  scores = [];

  gameProgress.gamesPlayed++;
  gameProgress.lastPlayed = new Date().toISOString();
  saveProgress();

  if (!arena) {
    arena = new GameArena('game-canvas');
  }

  loadArena(0);
};

function loadArena(levelIndex) {
  currentLevel = levelIndex;
  currentLevelData = LEVELS[levelIndex];

  sound.levelStart();

  if (levelIndex + 1 > gameProgress.bestLevel) {
    gameProgress.bestLevel = levelIndex + 1;
    saveProgress();
  }

  document.getElementById('arena-location').textContent = currentLevelData.location;
  document.getElementById('arena-level-number').textContent = currentLevelData.id;
  document.getElementById('target-prospect').textContent = currentLevelData.prospectName;

  const progress = (levelIndex / LEVELS.length) * 100;
  document.getElementById('arena-progress-fill').style.width = `${progress}%`;

  arena.generateLevel(levelIndex);
  showScreen('arena-screen');

  arenaActive = true;
  dialogVisible = false;
  runGameLoop();
}

function runGameLoop() {
  if (!arenaActive) return;
  arena.update();
  arena.render();
  gameLoop = requestAnimationFrame(runGameLoop);
}

// Keep legacy functions for result screen (in case dialog fails)
function showChallenge() {
  showChallengeDialog();
}

window.toggleHint = function () {
  document.getElementById('hint-section').classList.toggle('visible');
};

window.submitResponse = async function () {
  // Redirect to dialog version
  await window.submitDialogResponse();
};

function displayResult(score, feedback) {
  showDialogResult(score, feedback);
}

window.nextLevel = function () {
  window.dialogNextLevel();
};

window.retryLevel = function () {
  window.dialogRetryLevel();
};

function showVictory() {
  sound.victory();

  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

  document.getElementById('levels-completed').textContent = LEVELS.length;
  document.getElementById('average-score').textContent = avgScore;
  document.getElementById('best-run').textContent = gameProgress.timesCompleted;

  showScreen('victory-screen');
  updateProgressDisplay();
}

window.restartGame = function () {
  currentLevel = 0;
  scores = [];
  showScreen('start-screen');
  updateProgressDisplay();
};

// =============================================================================
// INITIALIZATION
// =============================================================================
function updateLevelCounts() {
  const totalLevels = LEVELS.length;
  ['arena-total-levels', 'total-levels', 'victory-total-levels'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = totalLevels;
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadProgress();
  setupCustomization();
  updateLevelCounts();
  showScreen('start-screen');
});
