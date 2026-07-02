    this.updateBalloonPhysics();
    this.updateMovingWalls();
    this.updateFallingSpikes();
    this.evaluateTrolls();
    this.updateFans();
    this.checkCollisions();
    this.updateParticles();
  }

  updateBalloonPhysics() {
    const lvl = this.levels[this.currentLevelIndex];

    // Apply Level 5 horizontal chaser wall movement
    if (lvl.chaseActive) {
      const chaser = lvl.walls.find(w => w.id === 'troll_chaser_wall');
      if (chaser) {
        chaser.x += 1.85; // moves forward steadily
        // Crush balloon if it falls behind the moving wall
        if (this.balloon.x < chaser.x + chaser.w) {
          this.popBalloon();
        }
      }
    }

    // Apply gravity
    this.balloon.vy += this.physics.gravity;

    // Apply drag
    this.balloon.vx *= this.physics.drag;
    this.balloon.vy *= this.physics.drag;

    this.balloon.x += this.balloon.vx;
    this.balloon.y += this.balloon.vy;
  }

  updateFallingSpikes() {
    const lvl = this.levels[this.currentLevelIndex];
    lvl.spikes.forEach(spike => {
      if (spike.vy !== undefined) {
        spike.vy += 0.08; // spike gravity acceleration
        spike.y += spike.vy;
      }
    });
  }// game.js - Sprawling scrolling mechanics, camera tracking, simplified Flappy Bird controls, and dynamic troll behaviors.

class AudioSynth {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn("Web Audio API not supported", e);
    }
  }

  resume() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playPop() {
    if (!this.enabled || !this.ctx) return;
    this.resume();

    const dest = this.ctx.destination;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(150, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.15);
    
    gain.gain.setValueAtTime(0.5, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);

    osc.connect(gain);
    gain.connect(dest);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.15);

    const bufferSize = this.ctx.sampleRate * 0.05;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    
    const noiseFilter = this.ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 1000;

    const noiseGain = this.ctx.createGain();
    noiseGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.05);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(dest);
    noise.start();
    noise.stop(this.ctx.currentTime + 0.05);
  }

  playPuff(duration = 0.12) {
    if (!this.enabled || !this.ctx) return;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const filter = this.ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(90, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + duration);

    filter.type = 'lowpass';
    filter.frequency.value = 250;

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playWin() {
    if (!this.enabled || !this.ctx) return;
    this.resume();

    const notes = [261.63, 329.63, 392.00, 523.25];
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      
      const time = this.ctx.currentTime + index * 0.08;
      gain.gain.setValueAtTime(0, this.ctx.currentTime);
      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.01, time + 0.25);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + 0.35);
    });
  }

  playTroll() {
    if (!this.enabled || !this.ctx) return;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(380, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(80, this.ctx.currentTime + 0.5);

    gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.5);
  }
}

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.audio = new AudioSynth();
    
    // Core game state
    this.levels = [];
    this.currentLevelIndex = 0;
    this.deaths = 0;
    this.levelDeaths = {}; 
    this.timer = 0;
    this.timerInterval = null;
    
    this.gameState = 'start_screen'; 
    this.invertedControls = false;
    this.trollMessageTimeout = null;
    this.particles = [];
    
    // Scrolling camera
    this.camera = { x: 0, y: 0 };

    // Balloon physics
    this.balloon = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      radius: 15,
      color: '#ff007f',
      opacity: 1,
      popped: false
    };

    // Physics parameters
    this.physics = {
      gravity: 0.08,     // Controlled gravity drop
      drag: 0.985,       // Air resistance
      windStrength: 3.2  // Vertical Flap thrust
    };

    // User inputs
    this.mouse = { x: 500, y: 350, clicked: false, holding: false };
    this.isBlowing = false;
    this.activePopups = [];

    // Initialize elements
    this.initLevels();
    this.setupEventListeners();
    this.startState('start_screen');
  }

  cloneLevel(lvl) {
    return {
      id: lvl.id,
      name: lvl.name,
      width: lvl.width || 1000,
      height: lvl.height || 700,
      startPoint: { ...lvl.startPoint },
      exitPoint: { ...lvl.exitPoint },
      walls: lvl.walls.map(w => ({ ...w })),
      spikes: lvl.spikes.map(s => ({ ...s })),
      fans: lvl.fans.map(f => ({ ...f })),
      trolls: lvl.trolls.map(t => ({ ...t, action: t.action })),
      chaseActive: false,
      fakePortal: lvl.fakePortal ? { ...lvl.fakePortal } : null
    };
  }

  initLevels() {
    if (typeof LEVELS !== 'undefined') {
      this.levels = LEVELS.map(lvl => this.cloneLevel(lvl));
      this.levels.forEach(lvl => {
        this.levelDeaths[lvl.id] = 0;
      });
    }
  }

  setupEventListeners() {
    // Mouse movement inside canvas
    this.canvas.addEventListener('mousemove', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.mouse.x = (e.clientX - rect.left) * (this.canvas.width / rect.width);
      this.mouse.y = (e.clientY - rect.top) * (this.canvas.height / rect.height);
    });

    // Clicking / Tapping anywhere on the canvas
    this.canvas.addEventListener('mousedown', (e) => {
      e.preventDefault();
      this.audio.resume();
      this.handleScreenInteraction();
    });

    // Support touch devices (mobile/tablets)
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      this.audio.resume();
      if (e.touches.length > 0) {
        const rect = this.canvas.getBoundingClientRect();
        this.mouse.x = (e.touches[0].clientX - rect.left) * (this.canvas.width / rect.width);
        this.mouse.y = (e.touches[0].clientY - rect.top) * (this.canvas.height / rect.height);
      }
      this.handleScreenInteraction();
    }, { passive: false });

    // Key presses
    window.addEventListener('keydown', (e) => {
      if (e.key === ' ' || e.key === 'r' || e.key === 'R') {
        this.respawnBalloon();
        this.startState('playing');
      }
      if (e.key === 'Escape') {
        if (this.gameState === 'playing') {
          this.startState('paused');
        } else if (this.gameState === 'paused') {
          this.startState('playing');
        }
      }
    });

    // Sound toggle in HUD
    document.querySelector('.sound-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.enabled = !this.audio.enabled;
      e.target.textContent = this.audio.enabled ? '🔊' : '🔇';
    });

    // Level select overlay handler from HUD
    const hudSelect = document.createElement('button');
    hudSelect.id = 'hud-level-select';
    hudSelect.textContent = 'STAGE SELECT';
    hudSelect.style.cssText = 'background: none; border: 1px solid var(--neon-cyan); border-radius: 4px; padding: 4px 8px; font-family: "Press Start 2P", monospace; font-size: 8px; color: var(--neon-cyan); cursor: pointer; pointer-events: auto; margin-left: 15px;';
    hudSelect.addEventListener('click', (e) => {
      e.stopPropagation();
      this.renderLevelSelectGrid();
      this.startState('level_select');
    });
    document.querySelector('.hud-panel:last-child').insertBefore(hudSelect, document.querySelector('.sound-toggle'));

    // HTML Menu Button Bindings
    document.getElementById('btn-play').addEventListener('click', () => {
      this.startState('start_screen');
    });

    document.getElementById('btn-level-select').addEventListener('click', () => {
      this.renderLevelSelectGrid();
      this.startState('level_select');
    });

    document.getElementById('btn-lvl-select-back').addEventListener('click', () => {
      this.startState('start_screen');
    });

    document.getElementById('btn-resume').addEventListener('click', () => {
      this.startState('playing');
    });

    document.getElementById('btn-restart-pause').addEventListener('click', () => {
      this.respawnBalloon();
      this.startState('playing');
    });

    document.getElementById('btn-menu-pause').addEventListener('click', () => {
      this.startState('start_screen');
    });

    document.getElementById('btn-retry-dead').addEventListener('click', () => {
      this.respawnBalloon();
      this.startState('playing');
    });

    document.getElementById('btn-menu-dead').addEventListener('click', () => {
      this.startState('start_screen');
    });

    document.getElementById('btn-next-win').addEventListener('click', () => {
      this.nextLevel();
    });

    document.getElementById('btn-victory-restart').addEventListener('click', () => {
      this.deaths = 0;
      this.timer = 0;
      this.currentLevelIndex = 0;
      this.initLevels();
      this.startState('start_screen');
    });
  }

  handleScreenInteraction() {
    if (this.gameState === 'start_screen') {
      this.startState('playing');
      this.flapBalloon();
    } else if (this.gameState === 'playing') {
      this.flapBalloon();
    } else if (this.gameState === 'dead') {
      this.respawnBalloon();
      this.startState('playing');
      this.flapBalloon();
    } else if (this.gameState === 'win') {
      this.nextLevel();
    } else if (this.gameState === 'victory') {
      this.deaths = 0;
      this.timer = 0;
      this.currentLevelIndex = 0;
      this.initLevels();
      this.startState('start_screen');
    }
  }

  flapBalloon() {
    if (this.balloon.popped) return;
    
    // Upward Flap Impulse
    this.balloon.vy = -this.physics.windStrength;
    
    // Convert screen mouse X to world mouse X using camera
    const worldMouseX = this.mouse.x + this.camera.x;

    // Horizontal wind steering (push away from cursor coordinate)
    const pushDir = this.balloon.x > worldMouseX ? 1 : -1;
    const steerForce = this.invertedControls ? -pushDir : pushDir;
    this.balloon.vx += steerForce * 1.1;
    this.balloon.vx = Math.max(-4, Math.min(4, this.balloon.vx));

    this.audio.playPuff(0.12);

    // Spawn fan blow particles in world coordinates
    const angle = Math.atan2(this.balloon.y - this.mouse.y, this.balloon.x - worldMouseX);
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        x: worldMouseX + nx * 10,
        y: this.mouse.y + ny * 10,
        vx: nx * (7 + Math.random() * 3) + (Math.random() - 0.5) * 1.5,
        vy: ny * (7 + Math.random() * 3) + (Math.random() - 0.5) * 1.5,
        radius: 1 + Math.random() * 2,
        color: this.invertedControls ? 'rgba(255, 0, 127, 0.4)' : 'rgba(0, 240, 255, 0.4)',
        life: 0.5,
        decay: 0.04
      });
    }
  }

  startState(state) {
    this.gameState = state;

    document.querySelectorAll('.overlay').forEach(el => el.classList.remove('active'));

    if (state === 'playing') {
      if (!this.timerInterval) {
        this.timerInterval = setInterval(() => {
          this.timer++;
          document.getElementById('timer-val').textContent = this.timer;
        }, 1000);
      }
    } else {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }

    if (state === 'level_select') {
      document.getElementById('level-select-overlay').classList.add('active');
    } else if (state === 'paused') {
      document.getElementById('pause-overlay').classList.add('active');
    } else if (state === 'victory') {
      document.getElementById('victory-overlay').classList.add('active');
      document.getElementById('final-time').textContent = this.timer;
      document.getElementById('final-deaths').textContent = this.deaths;
    }

    if (state === 'start_screen') {
      this.respawnBalloon();
    }
  }

  renderLevelSelectGrid() {
    const grid = document.querySelector('.level-grid');
    grid.innerHTML = '';
    this.levels.forEach((lvl, index) => {
      const card = document.createElement('div');
      card.className = 'level-card';
      card.innerHTML = `
        <span class="num">${lvl.id}</span>
        <span class="deaths">${this.levelDeaths[lvl.id] || 0} Deaths</span>
      `;
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        this.currentLevelIndex = index;
        this.initLevelState();
        this.startState('start_screen');
      });
      grid.appendChild(card);
    });
  }

  initLevelState() {
    if (typeof LEVELS === 'undefined') return;

    const originalLvl = LEVELS[this.currentLevelIndex];
    const lvl = this.cloneLevel(originalLvl);
    this.levels[this.currentLevelIndex] = lvl;

    // Randomize which pillar acts as the active trap in Level 1
    if (lvl.id === 1) {
      lvl.trapPillarIndex = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
    }

    document.getElementById('level-val').textContent = lvl.name;
    
    this.invertedControls = false;
    this.physics.gravity = 0.08;
    this.physics.windStrength = 3.2;
    this.clearFakePopups();

    // Reset camera position instantly
    this.camera.x = 0;
  }

  respawnBalloon() {
    this.initLevelState();
    const lvl = this.levels[this.currentLevelIndex];

    this.balloon.x = lvl.startPoint.x;
    this.balloon.y = lvl.startPoint.y;
    this.balloon.vx = 0;
    this.balloon.vy = 0;
    this.balloon.opacity = 1;
    this.balloon.popped = false;
    this.particles = [];
  }

  popBalloon() {
    if (this.balloon.popped) return;
    this.balloon.popped = true;
    this.balloon.opacity = 0;

    this.deaths++;
    this.levelDeaths[this.levels[this.currentLevelIndex].id]++;
    document.getElementById('death-val').textContent = this.deaths;

    this.audio.playPop();

    // Spawn explosion particles
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 5;
      this.particles.push({
        x: this.balloon.x,
        y: this.balloon.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 4,
        color: this.balloon.color,
        life: 1.0,
        decay: 0.02 + Math.random() * 0.03
      });
    }

    const container = document.getElementById('game-container');
    container.classList.add('shake');
    setTimeout(() => container.classList.remove('shake'), 400);

    setTimeout(() => {
      if (this.balloon.popped && this.gameState === 'playing') {
        this.startState('dead');
      }
    }, 850);
  }

  nextLevel() {
    this.currentLevelIndex++;
    if (this.currentLevelIndex >= this.levels.length) {
      this.startState('victory');
    } else {
      this.startState('start_screen');
    }
  }

  showTrollMessage(text, isInsult = false) {
    const banner = document.getElementById('troll-banner');
    banner.textContent = text;
    banner.className = 'show';
    if (isInsult) banner.classList.add('insult');

    clearTimeout(this.trollMessageTimeout);
    this.trollMessageTimeout = setTimeout(() => {
      banner.classList.remove('show');
    }, 3200);
  }

  triggerFakePopup() {
    this.audio.playTroll();
    this.showTrollMessage("SECURITY THREAT INCOMING!");

    const popupHtml = `
      <div class="fake-popup" id="alert-popup" style="top: 230px; left: 340px;">
        <div class="popup-header">
          <span>Security Threat Warning</span>
          <div class="popup-close" id="popup-close-btn"></div>
        </div>
        <div class="popup-body">
          <p><strong>Low Battery Alert!</strong></p>
          <p>Your physical battery level is critical (1.4%). Do you want to optimize game resources?</p>
          <button class="popup-btn" id="popup-yes">Yes, Optimize</button>
          <button class="popup-btn" style="background:#8e8e93" id="popup-no">No, Play Dangerous</button>
        </div>
      </div>
    `;

    const container = document.getElementById('game-container');
    container.insertAdjacentHTML('beforeend', popupHtml);
    
    const popupEl = document.getElementById('alert-popup');
    this.activePopups.push(popupEl);

    document.getElementById('popup-yes').addEventListener('mousedown', (e) => {
      e.stopPropagation();
      this.audio.playTroll();
      this.showTrollMessage("Optimization Failure: High pressure wind release!");
      this.balloon.vx -= 13;
      this.balloon.vy -= 3;
    });

    document.getElementById('popup-no').addEventListener('mousedown', (e) => {
      e.stopPropagation();
      this.audio.playTroll();
      this.showTrollMessage("Danger mode activated: Wind shear incoming!");
      this.balloon.vx += 11;
      this.balloon.vy -= 7;
    });

    document.getElementById('popup-close-btn').addEventListener('mousedown', (e) => {
      e.stopPropagation();
      this.clearFakePopups();
      this.showTrollMessage("Warning closed. For now...");
    });
  }

  clearFakePopups() {
    this.activePopups.forEach(p => p.remove());
    this.activePopups = [];
  }

  update() {
    const lvl = this.levels[this.currentLevelIndex];

    // Smooth horizontal camera tracking
    if (this.gameState === 'playing' || this.gameState === 'start_screen') {
      const targetX = this.balloon.x - this.canvas.width / 2;
      this.camera.x += (targetX - this.camera.x) * 0.1;
      this.camera.x = Math.max(0, Math.min(lvl.width - this.canvas.width, this.camera.x));
    }

    if (this.gameState === 'start_screen') {
      // Bob gently at starting point
      this.balloon.x = lvl.startPoint.x;
      this.balloon.y = lvl.startPoint.y + Math.sin(Date.now() / 150) * 4;
      this.balloon.vx = 0;
      this.balloon.vy = 0;
      this.updateParticles();
      return;
    }

    if (this.gameState !== 'playing') {
      this.updateParticles();
      return;
    }

    this.updateBalloonPhysics();
    this.evaluateTrolls();
    this.updateFans();
    this.checkCollisions();
    this.updateParticles();
  }

  updateBalloonPhysics() {
    const lvl = this.levels[this.currentLevelIndex];

    // Apply Level 5 horizontal chaser wall movement
    if (lvl.chaseActive) {
      const chaser = lvl.walls.find(w => w.id === 'troll_chaser_wall');
      if (chaser) {
        chaser.x += 1.85; // moves forward steadily
        // Crush balloon if it falls behind the moving wall
        if (this.balloon.x < chaser.x + chaser.w) {
          this.popBalloon();
        }
      }
    }

    // Apply gravity
    this.balloon.vy += this.physics.gravity;

    // Apply drag
    this.balloon.vx *= this.physics.drag;
    this.balloon.vy *= this.physics.drag;

    this.balloon.x += this.balloon.vx;
    this.balloon.y += this.balloon.vy;
  }

  updateFans() {
    const lvl = this.levels[this.currentLevelIndex];
    lvl.fans.forEach(fan => {
      if (!fan.active) return;

      const fanCenterX = fan.x + fan.w / 2;
      
      // Horizontal blowing vs Vertical blowing range checks
      if (fan.forceX !== 0) { // horizontal blower
        const distToFanCenterY = Math.abs(this.balloon.y - (fan.y + fan.h / 2));
        if (distToFanCenterY < fan.h / 2 + this.balloon.radius) {
          const inHorizontalRange = this.balloon.x > fan.x && this.balloon.x < fan.x + fan.rangeX;
          if (inHorizontalRange) {
            this.balloon.vx += fan.forceX;
            if (Math.random() < 0.25) {
              this.particles.push({
                x: fan.x,
                y: fan.y + Math.random() * fan.h,
                vx: -4 - Math.random() * 3,
                vy: (Math.random() - 0.5) * 1,
                radius: 1.5 + Math.random() * 1.5,
                color: 'rgba(255, 0, 127, 0.25)',
                life: 0.8,
                decay: 0.02
              });
            }
          }
        }
      } else { // vertical blower
        const distToFanCenterX = Math.abs(this.balloon.x - fanCenterX);
        if (distToFanCenterX < fan.w / 2 + this.balloon.radius) {
          const inVerticalRange = fan.forceY < 0 
            ? (this.balloon.y < fan.y && this.balloon.y > fan.y + fan.forceY * fan.rangeY)
            : (this.balloon.y > fan.y && this.balloon.y < fan.y + fan.forceY * fan.rangeY);

          if (inVerticalRange) {
            this.balloon.vy += fan.forceY;
            this.balloon.vx += (fanCenterX - this.balloon.x) * 0.02;

            if (Math.random() < 0.25) {
              const startY = fan.forceY < 0 ? fan.y : fan.y + fan.h;
              const flowDir = fan.forceY < 0 ? -1 : 1;
              this.particles.push({
                x: fan.x + Math.random() * fan.w,
                y: startY,
                vx: (Math.random() - 0.5) * 1,
                vy: flowDir * (4 + Math.random() * 3),
                radius: 1.5 + Math.random() * 1.5,
                color: fan.isTroll ? 'rgba(255, 0, 127, 0.3)' : 'rgba(0, 240, 255, 0.2)',
                life: 0.8,
                decay: 0.02
              });
            }
          }
        }
      }
    });
  }

  updateParticles() {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  evaluateTrolls() {
    const lvl = this.levels[this.currentLevelIndex];
    lvl.trolls.forEach(troll => {
      if (troll.triggered) return;

      const b = troll.bounds;
      const inside = this.balloon.x >= b.x && this.balloon.x <= b.x + b.w &&
                     this.balloon.y >= b.y && this.balloon.y <= b.y + b.h;

      if (inside) {
        troll.triggered = true;
        troll.action(lvl, this);
        this.audio.playTroll();
        this.showTrollMessage(troll.message, true);
      }
    });
  }

  checkCollisions() {
    if (this.balloon.popped) return;
    const lvl = this.levels[this.currentLevelIndex];
    const r = this.balloon.radius;

    // 1. Boundary check: Floor & Ceiling are ALWAYS spikes (deadly!)
    if (this.balloon.y - r <= 25) {
      this.popBalloon();
      return;
    }
    if (this.balloon.y + r >= 675) {
      this.popBalloon();
      return;
    }

    // Level horizontal borders
    const bounce = -0.5;
    if (this.balloon.x - r < 0) {
      this.balloon.x = r;
      this.balloon.vx *= bounce;
    } else if (this.balloon.x + r > lvl.width) {
      this.balloon.x = lvl.width - r;
      this.balloon.vx *= bounce;
    }

    // 2. Wall Collisions (Circle vs AABB)
    lvl.walls.forEach(wall => {
      const closestX = Math.max(wall.x, Math.min(this.balloon.x, wall.x + wall.w));
      const closestY = Math.max(wall.y, Math.min(this.balloon.y, wall.y + wall.h));

      const dx = this.balloon.x - closestX;
      const dy = this.balloon.y - closestY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < r) {
        const overlap = r - dist;
        if (dist === 0) {
          this.balloon.y -= r;
          this.balloon.vy *= bounce;
        } else {
          const nx = dx / dist;
          const ny = dy / dist;
          this.balloon.x += nx * overlap;
          this.balloon.y += ny * overlap;

          const dotProd = this.balloon.vx * nx + this.balloon.vy * ny;
          this.balloon.vx = (this.balloon.vx - 2 * dotProd * nx) * Math.abs(bounce);
          this.balloon.vy = (this.balloon.vy - 2 * dotProd * ny) * Math.abs(bounce);
        }
      }
    });

    // 3. Spike Collisions (Circle vs Triangle)
    lvl.spikes.forEach(spike => {
      if (spike.isFake) return;
      const verts = this.getSpikeVertices(spike);
      if (this.circleIntersectsTriangle(this.balloon, verts)) {
        this.popBalloon();
      }
    });

    // 4. Fake Portal Collision in Level 3
    if (lvl.fakePortal) {
      const dxFake = this.balloon.x - lvl.fakePortal.x;
      const dyFake = this.balloon.y - lvl.fakePortal.y;
      const distFake = Math.sqrt(dxFake * dxFake + dyFake * dyFake);
      if (distFake < r + lvl.fakePortal.radius) {
        this.popBalloon();
      }
    }

    // 5. Exit Portal Collision
    const exit = lvl.exitPoint;
    const dx = this.balloon.x - exit.x;
    const dy = this.balloon.y - exit.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < r + exit.radius) {
      this.audio.playWin();
      this.startState('win');
    }
  }

  getSpikeVertices(spike) {
    const s = spike.size;
    const x = spike.x;
    const y = spike.y;
    
    if (spike.dir === 'up') {
      return [
        { x: x, y: y + s },
        { x: x + s / 2, y: y },
        { x: x + s, y: y + s }
      ];
    } else if (spike.dir === 'down') {
      return [
        { x: x, y: y },
        { x: x + s / 2, y: y + s },
        { x: x + s, y: y }
      ];
    } else if (spike.dir === 'left') {
      return [
        { x: x + s, y: y },
        { x: x, y: y + s / 2 },
        { x: x + s, y: y + s }
      ];
    } else { 
      return [
        { x: x, y: y },
        { x: x + s, y: y + s / 2 },
        { x: x, y: y + s }
      ];
    }
  }

  circleIntersectsTriangle(circle, tri) {
    if (this.pointInTriangle({ x: circle.x, y: circle.y }, tri[0], tri[1], tri[2])) return true;
    if (this.distanceToSegment({ x: circle.x, y: circle.y }, tri[0], tri[1]) < circle.radius) return true;
    if (this.distanceToSegment({ x: circle.x, y: circle.y }, tri[1], tri[2]) < circle.radius) return true;
    if (this.distanceToSegment({ x: circle.x, y: circle.y }, tri[2], tri[0]) < circle.radius) return true;
    return false;
  }

  pointInTriangle(p, a, b, c) {
    const v0 = { x: c.x - a.x, y: c.y - a.y };
    const v1 = { x: b.x - a.x, y: b.y - a.y };
    const v2 = { x: p.x - a.x, y: p.y - a.y };

    const dot00 = v0.x * v0.x + v0.y * v0.y;
    const dot01 = v0.x * v1.x + v0.y * v1.y;
    const dot02 = v0.x * v2.x + v0.y * v2.y;
    const dot11 = v1.x * v1.x + v1.y * v1.y;
    const dot12 = v1.x * v2.x + v1.y * v2.y;

    const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
    const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
    const v = (dot00 * dot12 - dot01 * dot02) * invDenom;

    return (u >= 0) && (v >= 0) && (u + v < 1);
  }

  distanceToSegment(p, a, b) {
    const l2 = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
    if (l2 === 0) return Math.sqrt((p.x - a.x) * (p.x - a.x) + (p.y - a.y) * (p.y - a.y));
    let t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / l2;
    t = Math.max(0, Math.min(1, t));
    const projection = {
      x: a.x + t * (b.x - a.x),
      y: a.y + t * (b.y - a.y)
    };
    const dx = p.x - projection.x;
    const dy = p.y - projection.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  render() {
    const lvl = this.levels[this.currentLevelIndex];

    // 1. Clear viewport (Screen space background)
    this.ctx.fillStyle = '#0b0b11';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // ==========================================
    // TRANSLATE BY CAMERA (World Space rendering)
    // ==========================================
    this.ctx.save();
    this.ctx.translate(-this.camera.x, 0);

    // Draw grid spanning full level width
    this.drawGrid(lvl.width);

    // Draw danger spikes spanning full level width
    this.drawDangerSpikes(lvl.width);

    // Draw fans/vents
    lvl.fans.forEach(fan => {
      if (fan.active) {
        this.ctx.fillStyle = fan.isTroll ? 'rgba(255, 0, 127, 0.03)' : 'rgba(0, 240, 255, 0.02)';
        
        if (fan.forceX !== 0) { // horizontal blower
          this.ctx.fillRect(fan.x - fan.rangeX, fan.y, fan.rangeX, fan.h);
        } else { // vertical blower
          const startY = fan.forceY < 0 ? fan.y + fan.forceY * fan.rangeY : fan.y + fan.h;
          const height = fan.forceY < 0 ? -fan.forceY * fan.rangeY : fan.forceY * fan.rangeY;
          this.ctx.fillRect(fan.x, startY, fan.w, height);

          this.ctx.strokeStyle = fan.isTroll ? 'rgba(255, 0, 127, 0.08)' : 'rgba(0, 240, 255, 0.06)';
          this.ctx.lineWidth = 1;
          for (let x = fan.x + 5; x < fan.x + fan.w; x += 12) {
            this.ctx.beginPath();
            const flowDir = fan.forceY < 0 ? -1 : 1;
            const lineY = startY + ((Date.now() / 8 + x * 2) % height);
            this.ctx.moveTo(x, lineY);
            this.ctx.lineTo(x, lineY + flowDir * 15);
            this.ctx.stroke();
          }
        }
      }

      this.ctx.fillStyle = fan.color;
      this.ctx.fillRect(fan.x, fan.y, fan.w, fan.h);
      
      this.ctx.strokeStyle = '#000';
      this.ctx.lineWidth = 2;
      this.ctx.strokeRect(fan.x, fan.y, fan.w, fan.h);
      this.ctx.beginPath();
      this.ctx.moveTo(fan.x, fan.y);
      this.ctx.lineTo(fan.x + fan.w, fan.y + fan.h);
      this.ctx.moveTo(fan.x + fan.w, fan.y);
      this.ctx.lineTo(fan.x, fan.y + fan.h);
      this.ctx.stroke();
    });

    // Draw gravity flipper line
    if (lvl.id === 4) {
      const lineX = 500;
      this.ctx.strokeStyle = lvl.gravityLineColor || 'rgba(0, 240, 255, 0.3)';
      this.ctx.lineWidth = 3;
      this.ctx.setLineDash([5, 5]);
      this.ctx.shadowBlur = 10;
      this.ctx.shadowColor = lvl.gravityLineColor || 'rgba(0, 240, 255, 0.6)';
      this.ctx.beginPath();
      this.ctx.moveTo(lineX, 100);
      this.ctx.lineTo(lineX, 600);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
      this.ctx.shadowBlur = 0; 
    }

    // Draw level walls
    lvl.walls.forEach(wall => {
      this.ctx.fillStyle = wall.color || '#1e1e38';
      this.ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
      this.ctx.strokeStyle = wall.glowColor || 'rgba(0, 240, 255, 0.3)';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(wall.x, wall.y, wall.w, wall.h);
    });

    // Draw level spikes
    lvl.spikes.forEach(spike => {
      const verts = this.getSpikeVertices(spike);
      this.ctx.fillStyle = spike.isFake ? '#6b1137' : '#221122';
      this.ctx.strokeStyle = spike.isFake ? 'rgba(255, 0, 127, 0.3)' : 'rgba(255, 0, 127, 0.7)';
      this.ctx.lineWidth = 2;
      
      if (!spike.isFake) {
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = 'rgba(255, 0, 127, 0.8)';
      }
      this.ctx.beginPath();
      this.ctx.moveTo(verts[0].x, verts[0].y);
      this.ctx.lineTo(verts[1].x, verts[1].y);
      this.ctx.lineTo(verts[2].x, verts[2].y);
      this.ctx.closePath();
      this.ctx.fill();
      this.ctx.stroke();
      this.ctx.shadowBlur = 0;
    });

    // Draw real Exit Portal
    this.drawPortal(lvl.exitPoint);

    // Draw Fake exit portal in Level 3
    if (lvl.fakePortal) {
      this.drawPortal({ ...lvl.fakePortal, radius: 25 }, true);
    }

    // Draw particles
    this.drawParticles();

    // Draw Balloon
    if (!this.balloon.popped) {
      this.drawBalloon();
    }

    this.ctx.restore();
    // ==========================================
    // RESTORE CONTEXT (Back to Screen Space)
    // ==========================================

    // Draw custom fan blowdryer cursor (relative to mouse position)
    this.drawCursorFan();

    // Draw flashing game overlays on screen
    this.drawOverlayTexts();
  }

  drawGrid(w) {
    this.ctx.strokeStyle = 'rgba(26, 26, 42, 0.3)';
    this.ctx.lineWidth = 1;
    const gridS = 40;
    this.ctx.beginPath();
    for (let x = 0; x < w; x += gridS) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
    }
    for (let y = 0; y < this.canvas.height; y += gridS) {
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(w, this.canvas.height);
    }
    this.ctx.stroke();
  }

  drawDangerSpikes(w) {
    const size = 30;
    const height = 25;
    this.ctx.fillStyle = '#2a0815';
    this.ctx.strokeStyle = '#ff007f';
    this.ctx.lineWidth = 2.5;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = '#ff007f';

    this.ctx.beginPath();
    for (let x = 0; x <= w; x += size) {
      this.ctx.moveTo(x, this.canvas.height);
      this.ctx.lineTo(x + size / 2, this.canvas.height - height);
      this.ctx.lineTo(x + size, this.canvas.height);
    }
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.beginPath();
    for (let x = 0; x <= w; x += size) {
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x + size / 2, height);
      this.ctx.lineTo(x + size, 0);
    }
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.shadowBlur = 0;
  }

  drawPortal(exit, isFake = false) {
    const time = Date.now() / 400;
    
    // Fake portals glow cyan to look distinct if looked closely, or we can make them glow same
    const glowColor = isFake ? 'rgba(0, 240, 255, 0.8)' : 'rgba(57, 255, 20, 0.8)';
    const colorRing1 = isFake ? 'rgba(0, 240, 255, 0.6)' : 'rgba(57, 255, 20, 0.6)';
    const colorRing2 = isFake ? 'rgba(0, 240, 255, 0.9)' : 'rgba(57, 255, 20, 0.9)';
    const colorCenter = isFake ? 'rgba(0, 240, 255, 0.2)' : 'rgba(57, 255, 20, 0.2)';

    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = glowColor;
    
    this.ctx.strokeStyle = colorRing1;
    this.ctx.lineWidth = 3;
    this.ctx.beginPath();
    this.ctx.arc(exit.x, exit.y, exit.radius, time, time + Math.PI * 1.5);
    this.ctx.stroke();

    this.ctx.strokeStyle = colorRing2;
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.arc(exit.x, exit.y, exit.radius - 8, -time * 1.5, -time * 1.5 + Math.PI * 1.2);
    this.ctx.stroke();

    this.ctx.fillStyle = colorCenter;
    this.ctx.beginPath();
    this.ctx.arc(exit.x, exit.y, exit.radius - 12, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  drawBalloon() {
    const b = this.balloon;
    const wobbleY = Math.sin(Date.now() / 150) * 1.5;
    const wobbleW = Math.cos(Date.now() / 150) * 0.8;

    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    this.ctx.lineWidth = 1.2;
    this.ctx.beginPath();
    this.ctx.moveTo(b.x, b.y + b.radius + wobbleY);
    this.ctx.bezierCurveTo(
      b.x - 3, b.y + b.radius + 15 + wobbleY,
      b.x + 3, b.y + b.radius + 25 + wobbleY,
      b.x, b.y + b.radius + 35
    );
    this.ctx.stroke();

    this.ctx.fillStyle = b.color;
    this.ctx.beginPath();
    this.ctx.moveTo(b.x, b.y + b.radius - 2 + wobbleY);
    this.ctx.lineTo(b.x - 4, b.y + b.radius + 4 + wobbleY);
    this.ctx.lineTo(b.x + 4, b.y + b.radius + 4 + wobbleY);
    this.ctx.closePath();
    this.ctx.fill();

    const bGrad = this.ctx.createRadialGradient(
      b.x - b.radius * 0.3, b.y - b.radius * 0.3 + wobbleY, b.radius * 0.1,
      b.x, b.y + wobbleY, b.radius
    );
    bGrad.addColorStop(0, '#ff66b2');
    bGrad.addColorStop(0.4, b.color);
    bGrad.addColorStop(1, '#660033');

    this.ctx.fillStyle = bGrad;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = 'rgba(255, 0, 127, 0.6)';
    this.ctx.beginPath();
    this.ctx.ellipse(b.x, b.y + wobbleY, b.radius + wobbleW, b.radius + 2 + wobbleY * 0.3, 0, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.shadowBlur = 0;
  }

  drawParticles() {
    this.particles.forEach(p => {
      this.ctx.fillStyle = p.color;
      this.ctx.globalAlpha = p.life;
      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      this.ctx.fill();
    });
    this.ctx.globalAlpha = 1.0;
  }

  drawCursorFan() {
    const margin = 10;
    if (this.mouse.x < margin || this.mouse.x > this.canvas.width - margin ||
        this.mouse.y < margin || this.mouse.y > this.canvas.height - margin) {
      return;
    }

    const mx = this.mouse.x;
    const my = this.mouse.y;
    
    // Project balloon to screen space for rotational target calculations
    const bxScreen = this.balloon.x - this.camera.x;
    const byScreen = this.balloon.y;

    const angle = Math.atan2(byScreen - my, bxScreen - mx);

    this.ctx.save();
    this.ctx.translate(mx, my);
    this.ctx.rotate(angle);

    this.ctx.fillStyle = '#222';
    this.ctx.strokeStyle = varString('--neon-cyan') || '#00f0ff';
    this.ctx.lineWidth = 1.5;
    this.ctx.fillRect(-25, -6, 12, 12);
    this.ctx.strokeRect(-25, -6, 12, 12);

    const gradient = this.ctx.createLinearGradient(-15, -12, 10, -12);
    gradient.addColorStop(0, '#333');
    gradient.addColorStop(0.5, '#555');
    gradient.addColorStop(1, '#222');
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(-15, -12, 25, 24);
    this.ctx.strokeRect(-15, -12, 25, 24);

    const cyanVal = varString('--neon-cyan') || '#00f0ff';
    const pinkVal = varString('--neon-pink') || '#ff007f';

    this.ctx.fillStyle = this.mouse.holding ? pinkVal : cyanVal;
    this.ctx.shadowBlur = this.mouse.holding ? 10 : 5;
    this.ctx.shadowColor = this.mouse.holding ? pinkVal : cyanVal;
    this.ctx.fillRect(8, -12, 5, 24);
    this.ctx.shadowBlur = 0;

    if (this.mouse.holding) {
      this.ctx.strokeStyle = '#000';
      this.ctx.lineWidth = 2;
      const bladeSpeed = Date.now() / 20;
      this.ctx.beginPath();
      this.ctx.moveTo(8, Math.sin(bladeSpeed) * 10);
      this.ctx.lineTo(8, -Math.sin(bladeSpeed) * 10);
      this.ctx.stroke();
    }
    this.ctx.restore();

    if (this.gameState === 'playing' && !this.balloon.popped) {
      this.ctx.strokeStyle = this.mouse.holding ? 'rgba(255, 0, 127, 0.4)' : 'rgba(0, 240, 255, 0.15)';
      this.ctx.lineWidth = 1.5;
      this.ctx.setLineDash([4, 6]);
      this.ctx.beginPath();
      this.ctx.moveTo(mx, my);
      this.ctx.lineTo(bxScreen, byScreen);
      this.ctx.stroke();
      this.ctx.setLineDash([]);
    }
  }

  drawOverlayTexts() {
    this.ctx.save();
    
    if (this.gameState === 'start_screen') {
      this.ctx.fillStyle = 'rgba(8, 8, 15, 0.55)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const glow = Math.sin(Date.now() / 250) * 0.5 + 0.5;
      this.ctx.font = '28px "Press Start 2P", Courier, monospace';
      this.ctx.textAlign = 'center';
      
      this.ctx.shadowBlur = 10 * glow;
      this.ctx.shadowColor = '#00f0ff';
      this.ctx.fillStyle = `rgba(0, 240, 255, ${0.4 + 0.6 * glow})`;
      this.ctx.fillText("TAP ANYWHERE TO START", this.canvas.width / 2, this.canvas.height / 2 + 10);

      this.ctx.font = '14px "Press Start 2P", monospace';
      this.ctx.fillStyle = '#8f92a1';
      this.ctx.shadowBlur = 0;
      this.ctx.fillText("Aim fan with mouse | Click to bounce balloon away", this.canvas.width / 2, this.canvas.height / 2 + 60);
    } 
    
    else if (this.gameState === 'dead') {
      this.ctx.fillStyle = 'rgba(255, 0, 127, 0.15)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const glow = Math.sin(Date.now() / 150) * 0.5 + 0.5;
      this.ctx.font = '34px "Press Start 2P", Courier, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.shadowBlur = 12 * glow;
      this.ctx.shadowColor = '#ff007f';
      this.ctx.fillStyle = '#ff007f';
      this.ctx.fillText("POPPED!", this.canvas.width / 2, this.canvas.height / 2 - 20);

      this.ctx.font = '18px "Press Start 2P", monospace';
      this.ctx.fillStyle = `rgba(255, 230, 0, ${0.5 + 0.5 * glow})`;
      this.ctx.shadowBlur = 0;
      this.ctx.fillText("TAP ANYWHERE TO RETRY", this.canvas.width / 2, this.canvas.height / 2 + 30);
    } 
    
    else if (this.gameState === 'win') {
      this.ctx.fillStyle = 'rgba(57, 255, 20, 0.1)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      const glow = Math.sin(Date.now() / 200) * 0.5 + 0.5;
      this.ctx.font = '28px "Press Start 2P", Courier, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.shadowBlur = 10 * glow;
      this.ctx.shadowColor = '#39ff14';
      this.ctx.fillStyle = '#39ff14';
      this.ctx.fillText("STAGE CLEAR!", this.canvas.width / 2, this.canvas.height / 2 - 10);

      this.ctx.font = '16px "Press Start 2P", monospace';
      this.ctx.fillStyle = '#fff';
      this.ctx.shadowBlur = 0;
      this.ctx.fillText("TAP ANYWHERE TO ADVANCE", this.canvas.width / 2, this.canvas.height / 2 + 40);
    }

    this.ctx.restore();
  }

  loop() {
    this.update();
    this.render();
    requestAnimationFrame(() => this.loop());
  }
}

function varString(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

window.addEventListener('load', () => {
  const game = new Game();
  game.loop();
});
