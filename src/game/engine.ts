import { soundEngine } from '../audio/soundEngine';
import {
  Bubble,
  FishingLure,
  FloatingScore,
  HudSnapshot,
  InkCloud,
  NpcFish,
  Particle,
  PearlClam,
  PlayerAvatarId,
  PlayerFish,
  SpeciesId,
  StageConfig,
  StageId,
  YummyBubble,
} from '../types/game';
import {
  drawBubbles,
  drawFishingLure,
  drawFloatingScores,
  drawInkClouds,
  drawNpcExtras,
  drawParticles,
  drawPearlClam,
  drawPlayerSprite,
  drawSpeciesSprite,
  drawUnderwaterBackground,
  drawYummyBubble,
} from './fishRenderer';
import {
  getMaxEdibleNpcTier,
  getPlayerRadiusForTier,
  getStageById,
  SPECIES_DEFS,
} from './species';

const HIGH_SCORE_KEY = 'ocean_frenzy_high_score_v1';

export class OceanFrenzyEngine {
  width = 1280;
  height = 720;
  time = 0;

  stage: StageConfig;
  player: PlayerFish;
  npcs: NpcFish[] = [];
  bubbles: Bubble[] = [];
  particles: Particle[] = [];
  floatingScores: FloatingScore[] = [];
  yummyBubbles: YummyBubble[] = [];
  inkClouds: InkCloud[] = [];
  clam: PearlClam | null = null;
  lure: FishingLure | null = null;

  score = 0;
  highScore = 0;
  lives = 3;
  fishEaten = 0;
  pearlsCollected = 0;
  timeLeftSec: number | null = null;

  frenzyCombo = 0;
  frenzyTimer = 0;
  frenzyMaxWindow = 2.6;
  multiplier = 1;
  frenzyActive = false;

  spawnTimer = 0;
  nextUid = 1;
  chompCooldown = 0;
  keysPressed = new Set<string>();
  pointerActive = false;

  onStageClear: (snapshot: HudSnapshot) => void;
  onGameOver: (snapshot: HudSnapshot) => void;

  constructor(
    stageId: StageId,
    avatar: PlayerAvatarId,
    onStageClear: (snapshot: HudSnapshot) => void,
    onGameOver: (snapshot: HudSnapshot) => void
  ) {
    this.stage = getStageById(stageId);
    this.onStageClear = onStageClear;
    this.onGameOver = onGameOver;
    this.highScore = this.loadHighScore();
    this.player = this.createInitialPlayer(avatar);
    this.resetStage(stageId, avatar);
  }

  private loadHighScore(): number {
    try {
      const raw = localStorage.getItem(HIGH_SCORE_KEY);
      return raw ? Math.max(0, parseInt(raw, 10) || 0) : 0;
    } catch {
      return 0;
    }
  }

  private saveHighScore(val: number) {
    try {
      localStorage.setItem(HIGH_SCORE_KEY, String(val));
    } catch {
      // Ignore storage errors
    }
  }

  private createInitialPlayer(avatar: PlayerAvatarId): PlayerFish {
    return {
      x: this.width * 0.5,
      y: this.height * 0.5,
      vx: 0,
      vy: 0,
      targetX: this.width * 0.5,
      targetY: this.height * 0.5,
      facing: 1,
      tilt: 0,
      tier: 1,
      radius: getPlayerRadiusForTier(1),
      growth: 0,
      ability: 100,
      dashTimer: 0,
      invulnTimer: 2.0,
      mouthOpenTimer: 0,
      stunTimer: 0,
      swimPhase: 0,
      avatar,
    };
  }

  resetStage(stageId: StageId, avatar: PlayerAvatarId) {
    this.stage = getStageById(stageId);
    this.player = this.createInitialPlayer(avatar);
    this.npcs = [];
    this.particles = [];
    this.floatingScores = [];
    this.yummyBubbles = [];
    this.inkClouds = [];

    this.score = 0;
    this.lives = 3;
    this.fishEaten = 0;
    this.pearlsCollected = 0;
    this.timeLeftSec = this.stage.timeLimitSec;

    this.frenzyCombo = 0;
    this.frenzyTimer = 0;
    this.multiplier = 1;
    this.frenzyActive = false;
    this.spawnTimer = 0;

    this.initBubbles();
    this.initStageHazards();
    this.seedInitialFish();
  }

  resize(w: number, h: number) {
    this.width = Math.max(320, w);
    this.height = Math.max(240, h);
    this.player.x = Math.min(Math.max(this.player.x, 30), this.width - 30);
    this.player.y = Math.min(Math.max(this.player.y, 40), this.height - 40);
    if (this.clam) {
      this.clam.x = this.width * 0.72;
      this.clam.y = this.height - 42;
    }
  }

  private initBubbles() {
    this.bubbles = [];
    for (let i = 0; i < 24; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vy: -(24 + Math.random() * 38),
        radius: 2 + Math.random() * 5,
        wobblePhase: Math.random() * Math.PI * 2,
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
  }

  private initStageHazards() {
    if (this.stage.hasPearlClam) {
      this.clam = {
        x: this.width * 0.72,
        y: this.height - 42,
        state: 'closed',
        openAmount: 0,
        timer: 3.5,
        hasPearl: true,
        pearlType: 'white',
      };
    } else {
      this.clam = null;
    }

    if (this.stage.hasFishingLure) {
      this.lure = {
        x: this.width * 0.32,
        y: -40,
        baseY: this.height * 0.55,
        phase: 0,
        active: false,
        timer: 6,
      };
    } else {
      this.lure = null;
    }
  }

  private seedInitialFish() {
    // Seed plenty of small edible fish + 2 medium + 1 predator far away
    for (let i = 0; i < 7; i++) {
      this.spawnNpc(this.stage.speciesPool[0], true);
    }
    const tier2 = this.stage.speciesPool.filter((id) => SPECIES_DEFS[id].tier === 2);
    if (tier2.length > 0) {
      for (let i = 0; i < 3; i++) {
        this.spawnNpc(tier2[i % tier2.length], true);
      }
    }
    const tier3 = this.stage.speciesPool.filter((id) => SPECIES_DEFS[id].tier === 3);
    if (tier3.length > 0) {
      this.spawnNpc(tier3[0], true);
    }
  }

  setPointerTarget(x: number, y: number) {
    this.player.targetX = Math.min(Math.max(x, 24), this.width - 24);
    this.player.targetY = Math.min(Math.max(y, 28), this.height - 32);
    this.pointerActive = true;
  }

  triggerDash() {
    if (this.player.dashTimer > 0 || this.player.ability < 22) return;
    this.player.dashTimer = 0.55;
    this.player.ability = Math.max(0, this.player.ability - 24);
    soundEngine.playDash();

    // Burst bubbles behind player
    for (let i = 0; i < 10; i++) {
      this.particles.push({
        x: this.player.x - this.player.facing * this.player.radius * 0.7,
        y: this.player.y + (Math.random() - 0.5) * 18,
        vx: -this.player.facing * (70 + Math.random() * 90),
        vy: (Math.random() - 0.5) * 40,
        radius: 3 + Math.random() * 4,
        color: '#bae6fd',
        alpha: 0.85,
        life: 0.45,
        maxLife: 0.45,
      });
    }
  }

  update(dt: number, isTitlePreview = false) {
    const clampedDt = Math.min(dt, 0.05);
    this.time += clampedDt;

    this.updateBubbles(clampedDt);
    this.updateParticles(clampedDt);
    this.updateFloatingScores(clampedDt);
    this.updateYummyBubbles(clampedDt);
    this.updateInkClouds(clampedDt);

    if (isTitlePreview) {
      this.updateAmbientPreviewFish(clampedDt);
      return;
    }

    if (this.timeLeftSec !== null) {
      this.timeLeftSec = Math.max(0, this.timeLeftSec - clampedDt);
      if (this.timeLeftSec <= 0) {
        soundEngine.playHurt();
        this.onGameOver(this.getHudSnapshot());
        return;
      }
    }

    this.updatePlayer(clampedDt);
    this.updateFrenzy(clampedDt);
    this.updateClam(clampedDt);
    this.updateLure(clampedDt);
    this.updateSpawning(clampedDt);
    this.updateNpcs(clampedDt);
    this.checkCollisions();
  }

  private updateAmbientPreviewFish(dt: number) {
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.npcs.length < 14) {
      const pool = this.stage.speciesPool;
      this.spawnNpc(pool[Math.floor(Math.random() * pool.length)], false);
      this.spawnTimer = 0.7;
    }
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      npc.swimPhase += dt * 7;
      npc.x += npc.vx * dt;
      npc.y += Math.sin(this.time * 2 + npc.uid) * 16 * dt;
      if (npc.x < -160 || npc.x > this.width + 160) {
        this.npcs.splice(i, 1);
      }
    }
  }

  private updatePlayer(dt: number) {
    const p = this.player;
    p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    p.mouthOpenTimer = Math.max(0, p.mouthOpenTimer - dt);
    p.stunTimer = Math.max(0, p.stunTimer - dt);
    if (this.chompCooldown > 0) this.chompCooldown -= dt;

    // Ability regeneration (Lionfish regenerates slightly faster)
    const regenRate = p.avatar === 'lionfish' ? 14 : 10.5;
    if (p.dashTimer > 0) {
      p.dashTimer = Math.max(0, p.dashTimer - dt);
    } else {
      p.ability = Math.min(100, p.ability + regenRate * dt);
    }

    // Keyboard movement overrides pointer target smoothly
    let kx = 0;
    let ky = 0;
    if (this.keysPressed.has('ArrowLeft') || this.keysPressed.has('KeyA')) kx -= 1;
    if (this.keysPressed.has('ArrowRight') || this.keysPressed.has('KeyD')) kx += 1;
    if (this.keysPressed.has('ArrowUp') || this.keysPressed.has('KeyW')) ky -= 1;
    if (this.keysPressed.has('ArrowDown') || this.keysPressed.has('KeyS')) ky += 1;

    const baseSpeed = p.avatar === 'butterfly' ? 420 : p.avatar === 'triggerfish' ? 430 : 400;
    const speedMult = p.dashTimer > 0 ? 1.85 : 1;

    if (kx !== 0 || ky !== 0) {
      const len = Math.hypot(kx, ky) || 1;
      const desiredVx = (kx / len) * baseSpeed * speedMult;
      const desiredVy = (ky / len) * baseSpeed * speedMult;
      p.vx += (desiredVx - p.vx) * Math.min(1, dt * 12);
      p.vy += (desiredVy - p.vy) * Math.min(1, dt * 12);
      p.targetX = p.x + p.vx * 0.12;
      p.targetY = p.y + p.vy * 0.12;
    } else if (this.pointerActive) {
      const dx = p.targetX - p.x;
      const dy = p.targetY - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const speed = Math.min(baseSpeed * speedMult, dist * 9.5 * speedMult);
        const desiredVx = (dx / dist) * speed;
        const desiredVy = (dy / dist) * speed;
        p.vx += (desiredVx - p.vx) * Math.min(1, dt * 14);
        p.vy += (desiredVy - p.vy) * Math.min(1, dt * 14);
      } else {
        p.vx *= Math.pow(0.05, dt);
        p.vy *= Math.pow(0.05, dt);
      }
    }

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    // Bounds
    const marginX = p.radius * 0.7;
    const marginTop = p.radius * 0.7 + 8;
    const marginBottom = p.radius * 0.7 + 22;
    p.x = Math.min(Math.max(p.x, marginX), this.width - marginX);
    p.y = Math.min(Math.max(p.y, marginTop), this.height - marginBottom);

    // Facing & Banking Tilt
    if (Math.abs(p.vx) > 12) {
      p.facing = p.vx >= 0 ? 1 : -1;
    }
    const targetTilt = Math.max(-0.42, Math.min(0.42, (p.vy / 380) * 0.45));
    p.tilt += (targetTilt - p.tilt) * Math.min(1, dt * 10);

    const moveSpeed = Math.hypot(p.vx, p.vy);
    p.swimPhase += dt * (5 + Math.min(12, moveSpeed * 0.03));

    // Open mouth when edible fish is close in front!
    const edibleTier = getMaxEdibleNpcTier(p.tier);
    for (const npc of this.npcs) {
      if (npc.tier <= edibleTier) {
        const dx = npc.x - p.x;
        const dy = npc.y - p.y;
        const dist = Math.hypot(dx, dy);
        if (dist < p.radius + npc.radius + 45 && dx * p.facing > -10) {
          p.mouthOpenTimer = 0.14;
          break;
        }
      }
    }
  }

  private updateFrenzy(dt: number) {
    if (this.frenzyTimer > 0) {
      this.frenzyTimer -= dt;
      if (this.frenzyTimer <= 0) {
        this.frenzyCombo = 0;
        this.multiplier = 1;
        this.frenzyActive = false;
      }
    }
  }

  private registerEatCombo() {
    this.frenzyCombo += 1;
    this.frenzyTimer = this.frenzyMaxWindow;
    const prevFrenzy = this.frenzyActive;

    if (this.frenzyCombo >= 10) {
      this.multiplier = 5;
      this.frenzyActive = true;
    } else if (this.frenzyCombo >= 6) {
      this.multiplier = 3;
      this.frenzyActive = true;
    } else if (this.frenzyCombo >= 3) {
      this.multiplier = 2;
      this.frenzyActive = true;
    } else {
      this.multiplier = 1;
    }

    if (!prevFrenzy && this.frenzyActive) {
      soundEngine.playFrenzyStart();
    }
  }

  private updateClam(dt: number) {
    if (!this.clam) return;
    const c = this.clam;
    c.timer -= dt;

    if (c.state === 'closed' && c.timer <= 0) {
      c.state = 'opening';
      c.hasPearl = true;
      c.pearlType = Math.random() < 0.25 ? 'gold' : 'white';
    } else if (c.state === 'opening') {
      c.openAmount = Math.min(1, c.openAmount + dt * 1.4);
      if (c.openAmount >= 1) {
        c.state = 'open';
        c.timer = 7.0;
      }
    } else if (c.state === 'open' && c.timer <= 0) {
      c.state = 'closing';
    } else if (c.state === 'closing') {
      c.openAmount = Math.max(0, c.openAmount - dt * 2.1);
      if (c.openAmount <= 0) {
        c.state = 'closed';
        c.timer = 6 + Math.random() * 4;
      }
    }
  }

  private updateLure(dt: number) {
    if (!this.lure) return;
    const l = this.lure;
    l.timer -= dt;
    l.phase += dt * 3.2;

    if (!l.active && l.timer <= 0) {
      l.active = true;
      l.x = 120 + Math.random() * (this.width - 240);
      l.baseY = this.height * (0.3 + Math.random() * 0.35);
      l.y = -30;
      l.timer = 9 + Math.random() * 4;
    } else if (l.active) {
      if (l.timer > 1.2) {
        const targetY = l.baseY + Math.sin(l.phase) * 26;
        l.y += (targetY - l.y) * Math.min(1, dt * 3);
      } else {
        // Pull hook back up out of screen
        l.y -= 260 * dt;
        if (l.y < -60) {
          l.active = false;
          l.timer = 7 + Math.random() * 5;
        }
      }
    }
  }

  private updateSpawning(dt: number) {
    this.spawnTimer -= dt;
    const desiredCount = this.stage.id === 'endless' ? 20 : 17;
    if (this.spawnTimer <= 0 && this.npcs.length < desiredCount) {
      const edibleTier = getMaxEdibleNpcTier(this.player.tier);
      const pool = this.stage.speciesPool;

      // Bias spawning so 65% of spawns are edible, 25% medium, 10% apex predators
      const ediblePool = pool.filter((id) => SPECIES_DEFS[id].tier <= edibleTier);
      const predatorPool = pool.filter((id) => SPECIES_DEFS[id].tier > edibleTier);

      let chosen: SpeciesId;
      if (predatorPool.length > 0 && Math.random() < 0.24) {
        chosen = predatorPool[Math.floor(Math.random() * predatorPool.length)];
      } else if (ediblePool.length > 0) {
        chosen = ediblePool[Math.floor(Math.random() * ediblePool.length)];
      } else {
        chosen = pool[Math.floor(Math.random() * pool.length)];
      }

      // Schooling: boxfish sometimes spawn in pairs/triplets
      if (chosen === 'boxfish' && Math.random() < 0.45 && this.npcs.length < desiredCount - 2) {
        const fromLeft = Math.random() < 0.5;
        const baseY = 70 + Math.random() * (this.height - 150);
        for (let k = 0; k < 3; k++) {
          this.spawnNpc(chosen, false, fromLeft, baseY + (k - 1) * 24, k * 28);
        }
      } else {
        this.spawnNpc(chosen, false);
      }

      this.spawnTimer = 0.55 + Math.random() * 0.45;
    }
  }

  private spawnNpc(
    species: SpeciesId,
    onScreen: boolean,
    forceFromLeft?: boolean,
    forceY?: number,
    extraOffset = 0
  ) {
    const def = SPECIES_DEFS[species];
    const fromLeft = forceFromLeft !== undefined ? forceFromLeft : Math.random() < 0.5;
    const facing: 1 | -1 = fromLeft ? 1 : -1;
    const speedVariance = 0.85 + Math.random() * 0.35;
    const speed = def.baseSpeed * speedVariance;

    const x = onScreen
      ? 80 + Math.random() * (this.width - 160)
      : fromLeft
        ? -def.baseRadius * 2 - extraOffset
        : this.width + def.baseRadius * 2 + extraOffset;

    const y =
      forceY !== undefined
        ? Math.min(Math.max(forceY, 60), this.height - 80)
        : 60 + Math.random() * (this.height - 140);

    this.npcs.push({
      uid: this.nextUid++,
      species,
      tier: def.tier,
      x,
      y,
      vx: facing * speed,
      vy: (Math.random() - 0.5) * 24,
      facing,
      tilt: 0,
      radius: def.baseRadius,
      speed,
      swimPhase: Math.random() * Math.PI * 2,
      mouthOpenTimer: 0,
      stunTimer: 0,
      inkCooldown: 0,
      tailBiteCooldown: 0,
      behavior: 'cruise',
      warningTimer: 0,
    });
  }

  private updateNpcs(dt: number) {
    const p = this.player;
    const edibleTier = getMaxEdibleNpcTier(p.tier);

    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      npc.mouthOpenTimer = Math.max(0, npc.mouthOpenTimer - dt);
      npc.inkCooldown = Math.max(0, npc.inkCooldown - dt);
      npc.tailBiteCooldown = Math.max(0, npc.tailBiteCooldown - dt);
      npc.warningTimer = Math.max(0, npc.warningTimer - dt);

      if (npc.stunTimer > 0) {
        npc.stunTimer = Math.max(0, npc.stunTimer - dt);
        npc.vx *= Math.pow(0.2, dt);
        npc.vy *= Math.pow(0.2, dt);
        npc.x += npc.vx * dt;
        npc.y += npc.vy * dt;
        continue;
      }

      const dx = p.x - npc.x;
      const dy = p.y - npc.y;
      const dist = Math.hypot(dx, dy);

      if (npc.tier > edibleTier && p.invulnTimer <= 0 && dist < 240) {
        // Predator chases player!
        npc.behavior = 'chase';
        npc.warningTimer = 0.35;
        npc.mouthOpenTimer = 0.2;
        const chaseSpeed = npc.speed * 1.18;
        npc.vx += ((dx / (dist || 1)) * chaseSpeed - npc.vx) * Math.min(1, dt * 4.2);
        npc.vy += ((dy / (dist || 1)) * chaseSpeed - npc.vy) * Math.min(1, dt * 4.2);
      } else if (npc.tier <= edibleTier && dist < 135) {
        // Small prey panics and flees!
        npc.behavior = 'flee';
        const fleeSpeed = npc.speed * 1.32;
        npc.vx += ((-dx / (dist || 1)) * fleeSpeed - npc.vx) * Math.min(1, dt * 5);
        npc.vy += ((-dy / (dist || 1)) * fleeSpeed - npc.vy) * Math.min(1, dt * 5);

        // Cuttlefish emits green ink cloud when spooked!
        if (
          this.stage.hasCuttlefishInk &&
          SPECIES_DEFS[npc.species].canInk &&
          npc.inkCooldown <= 0
        ) {
          npc.inkCooldown = 5.5;
          this.inkClouds.push({
            x: npc.x,
            y: npc.y,
            radius: 78,
            alpha: 0.9,
            life: 3.4,
            maxLife: 3.4,
          });
        }
      } else {
        npc.behavior = 'cruise';
        const targetVx = npc.facing * npc.speed;
        npc.vx += (targetVx - npc.vx) * Math.min(1, dt * 2.5);
        npc.vy += (Math.sin(this.time * 1.6 + npc.uid) * 28 - npc.vy) * Math.min(1, dt * 2);
      }

      npc.x += npc.vx * dt;
      npc.y += npc.vy * dt;

      // Vertical bounce inside water column
      if (npc.y < 50) {
        npc.y = 50;
        npc.vy = Math.abs(npc.vy);
      } else if (npc.y > this.height - 65) {
        npc.y = this.height - 65;
        npc.vy = -Math.abs(npc.vy);
      }

      if (Math.abs(npc.vx) > 10) {
        npc.facing = npc.vx >= 0 ? 1 : -1;
      }
      npc.tilt = Math.max(-0.35, Math.min(0.35, (npc.vy / 240) * 0.35));
      npc.swimPhase += dt * (6 + Math.hypot(npc.vx, npc.vy) * 0.025);

      if (npc.x < -190 || npc.x > this.width + 190) {
        this.npcs.splice(i, 1);
      }
    }
  }

  private checkCollisions() {
    const p = this.player;
    const edibleTier = getMaxEdibleNpcTier(p.tier);

    // 1. Check Pearl Clam
    if (this.clam && this.clam.hasPearl && this.clam.openAmount > 0.45) {
      const distToPearl = Math.hypot(p.x - this.clam.x, p.y - (this.clam.y - 6));
      if (distToPearl < p.radius + 20) {
        const isGold = this.clam.pearlType === 'gold';
        const pts = (isGold ? 1000 : 500) * this.multiplier;
        this.clam.hasPearl = false;
        this.pearlsCollected += 1;
        this.addScore(pts);
        p.ability = 100;
        this.addGrowth(isGold ? 28 : 16);
        soundEngine.playPearl();

        this.spawnFloatingScore(
          this.clam.x,
          this.clam.y - 36,
          `+${pts} NGỌC TRAI!`,
          isGold ? '#fde047' : '#f8fafc',
          1.25
        );
        this.spawnBurst(this.clam.x, this.clam.y - 8, isGold ? '#facc15' : '#e2e8f0', 18);
      }
    }

    // 2. Check Fishing Lure Hook Hazard
    if (this.lure && this.lure.active && p.invulnTimer <= 0) {
      const hookDist = Math.hypot(p.x - this.lure.x, p.y - (this.lure.y + 12));
      if (hookDist < p.radius * 0.72 + 12) {
        this.damagePlayer();
        return;
      }
    }

    // 3. Check Fish-to-Fish Interactions
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const npc = this.npcs[i];
      const dx = p.x - npc.x;
      const dy = p.y - npc.y;
      const dist = Math.hypot(dx, dy);

      // Tail-Bite mechanic (Image 4!): Bite tail of larger stunned/predator fish!
      if (
        npc.tier > edibleTier &&
        SPECIES_DEFS[npc.species].canStunTail &&
        npc.tailBiteCooldown <= 0
      ) {
        const tailX = npc.x - npc.facing * npc.radius * 1.15;
        const tailY = npc.y;
        const tailDist = Math.hypot(p.x - tailX, p.y - tailY);
        if (tailDist < p.radius * 0.8 + 18) {
          npc.stunTimer = 2.4;
          npc.tailBiteCooldown = 2.8;
          npc.vx = npc.facing * 120;
          const tailPts = 25 * this.multiplier;
          this.addScore(tailPts);
          this.addGrowth(4);
          p.mouthOpenTimer = 0.2;
          soundEngine.playTailBite();
          this.spawnFloatingScore(tailX, tailY - 18, `+${tailPts}`, '#fde047', 1.15);
          this.spawnBurst(tailX, tailY, '#facc15', 10);
          continue;
        }
      }

      // Eat smaller or equal-tier edible fish!
      if (npc.tier <= edibleTier) {
        if (dist < p.radius * 0.85 + npc.radius * 0.78) {
          const def = SPECIES_DEFS[npc.species];
          this.registerEatCombo();
          const pts = def.points * this.multiplier;
          this.addScore(pts);
          this.fishEaten += 1;
          p.mouthOpenTimer = 0.22;
          p.ability = Math.min(100, p.ability + 7);

          soundEngine.playGulp(this.frenzyCombo);
          this.spawnFloatingScore(
            npc.x,
            npc.y - 12,
            `+${pts}`,
            this.multiplier > 1 ? '#fde047' : '#ffffff',
            this.multiplier > 1 ? 1.15 : 0.95
          );
          this.spawnBurst(npc.x, npc.y, '#bae6fd', 8);

          // Comic "Yummy!" bubble (Image 1 & 3!)
          if (this.fishEaten % 5 === 1 || this.frenzyCombo === 4) {
            this.yummyBubbles.push({
              x: p.x + p.facing * 20,
              y: p.y - p.radius - 42,
              species: npc.species,
              life: 1.25,
              maxLife: 1.25,
            });
          }

          this.npcs.splice(i, 1);
          this.addGrowth(def.growthValue);
          continue;
        }
      } else {
        // Larger predator hurts player (unless stunned or player invulnerable)
        if (npc.stunTimer <= 0 && p.invulnTimer <= 0) {
          const headX = npc.x + npc.facing * npc.radius * 0.4;
          const headDist = Math.hypot(p.x - headX, p.y - npc.y);
          if (headDist < p.radius * 0.65 + npc.radius * 0.55) {
            npc.mouthOpenTimer = 0.35;
            this.damagePlayer();
            return;
          }
        }
      }
    }
  }

  private addScore(points: number) {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.saveHighScore(this.highScore);
    }
  }

  private addGrowth(amount: number) {
    const p = this.player;
    p.growth += amount;
    const ratio = p.growth / this.stage.targetGrowth;

    const [m1, m2] = this.stage.stageMarkers;
    const prevTier = p.tier;

    if (ratio >= 1) {
      if (this.stage.id === 'endless') {
        // Endless loop: keep Apex tier, award +1000 bonus & +1 life!
        p.tier = 4;
        p.radius = getPlayerRadiusForTier(4);
        p.growth = 0;
        this.lives = Math.min(5, this.lives + 1);
        this.addScore(1000 * this.multiplier);
        soundEngine.playLevelUp();
        this.spawnFloatingScore(p.x, p.y - 45, 'VÒNG MỚI +1000!', '#4ade80', 1.35);
      } else {
        p.tier = 4;
        p.radius = getPlayerRadiusForTier(4);
        soundEngine.playStageClear();
        this.onStageClear(this.getHudSnapshot());
      }
      return;
    }

    if (ratio >= m2) {
      p.tier = 3;
    } else if (ratio >= m1) {
      p.tier = 2;
    } else {
      p.tier = 1;
    }

    if (p.tier > prevTier) {
      p.radius = getPlayerRadiusForTier(p.tier);
      p.invulnTimer = 1.4;
      soundEngine.playLevelUp();
      this.spawnFloatingScore(
        p.x,
        p.y - p.radius - 20,
        'TIẾN HÓA!',
        '#4ade80',
        1.35
      );
      this.spawnBurst(p.x, p.y, '#fde047', 22);
    }
  }

  private damagePlayer() {
    this.lives -= 1;
    this.frenzyCombo = 0;
    this.frenzyTimer = 0;
    this.multiplier = 1;
    this.frenzyActive = false;
    soundEngine.playHurt();

    this.spawnBurst(this.player.x, this.player.y, '#ef4444', 18);

    if (this.lives <= 0) {
      this.onGameOver(this.getHudSnapshot());
      return;
    }

    // Respawn safely in center with brief invulnerability
    this.player.x = this.width * 0.5;
    this.player.y = this.height * 0.45;
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.invulnTimer = 2.6;
    this.spawnFloatingScore(this.player.x, this.player.y - 36, '-1 MẠNG!', '#f87171', 1.25);
  }

  private spawnFloatingScore(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1
  ) {
    this.floatingScores.push({
      x,
      y,
      vy: -42,
      text,
      color,
      scale,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private spawnBurst(x: number, y: number, color: string, count: number) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 45 + Math.random() * 130;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        radius: 2.5 + Math.random() * 4,
        color,
        alpha: 0.95,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75,
      });
    }
  }

  private updateBubbles(dt: number) {
    for (const b of this.bubbles) {
      b.y += b.vy * dt;
      if (b.y < -16) {
        b.y = this.height + 12;
        b.x = Math.random() * this.width;
      }
    }
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  private updateFloatingScores(dt: number) {
    for (let i = this.floatingScores.length - 1; i >= 0; i--) {
      const fs = this.floatingScores[i];
      fs.y += fs.vy * dt;
      fs.life -= dt;
      if (fs.life <= 0) this.floatingScores.splice(i, 1);
    }
  }

  private updateYummyBubbles(dt: number) {
    for (let i = this.yummyBubbles.length - 1; i >= 0; i--) {
      const yb = this.yummyBubbles[i];
      yb.y -= 18 * dt;
      yb.life -= dt;
      if (yb.life <= 0) this.yummyBubbles.splice(i, 1);
    }
  }

  private updateInkClouds(dt: number) {
    for (let i = this.inkClouds.length - 1; i >= 0; i--) {
      const c = this.inkClouds[i];
      c.radius += 16 * dt;
      c.life -= dt;
      c.alpha = Math.max(0, (c.life / c.maxLife) * 0.9);
      if (c.life <= 0) this.inkClouds.splice(i, 1);
    }
  }

  render(ctx: CanvasRenderingContext2D, isTitlePreview = false) {
    drawUnderwaterBackground(ctx, this.width, this.height, this.stage.theme, this.time);
    drawBubbles(ctx, this.bubbles, this.time);

    if (this.clam && !isTitlePreview) {
      drawPearlClam(ctx, this.clam, this.time);
    }

    if (this.lure && !isTitlePreview) {
      drawFishingLure(ctx, this.lure);
    }

    // Draw NPC fish
    for (const npc of this.npcs) {
      ctx.save();
      ctx.translate(npc.x, npc.y);
      ctx.scale(npc.facing, 1);
      ctx.rotate(npc.tilt);
      drawSpeciesSprite(
        ctx,
        npc.species,
        npc.radius,
        npc.swimPhase,
        npc.mouthOpenTimer > 0 ? 1 : 0,
        this.time
      );
      ctx.restore();

      if (!isTitlePreview) {
        drawNpcExtras(ctx, npc, getMaxEdibleNpcTier(this.player.tier), this.time);
      }
    }

    if (!isTitlePreview) {
      drawPlayerSprite(ctx, this.player, this.time);
      drawInkClouds(ctx, this.inkClouds);
      drawParticles(ctx, this.particles);

      for (const yb of this.yummyBubbles) {
        drawYummyBubble(ctx, yb);
      }
      drawFloatingScores(ctx, this.floatingScores);
    }
  }

  getHudSnapshot(): HudSnapshot {
    const edibleMax = getMaxEdibleNpcTier(this.player.tier);
    const edibleSpecies = this.stage.speciesPool.filter(
      (id) => SPECIES_DEFS[id].tier <= edibleMax
    );

    return {
      score: this.score,
      highScore: this.highScore,
      multiplier: this.multiplier,
      frenzyActive: this.frenzyActive,
      frenzyCombo: this.frenzyCombo,
      frenzyProgress:
        this.frenzyTimer > 0 ? Math.min(1, this.frenzyTimer / this.frenzyMaxWindow) : 0,
      growth: this.player.growth,
      maxGrowth: this.stage.targetGrowth,
      stageMarkers: this.stage.stageMarkers,
      playerTier: this.player.tier,
      lives: this.lives,
      ability: this.player.ability,
      dashActive: this.player.dashTimer > 0,
      timeLeftSec: this.timeLeftSec,
      fishEaten: this.fishEaten,
      pearlsCollected: this.pearlsCollected,
      edibleSpecies,
      allStageSpecies: this.stage.speciesPool,
      stageId: this.stage.id,
      avatar: this.player.avatar,
    };
  }
}
