import {
  Bubble,
  FishingLure,
  FloatingScore,
  InkCloud,
  NpcFish,
  Particle,
  PearlClam,
  PlayerAvatarId,
  PlayerFish,
  SpeciesId,
  StageConfig,
  YummyBubble,
} from '../types/game';

/**
 * Draws the layered underwater reef backdrop inspired by the Feeding Frenzy screenshots:
 * - turquoise: bright coral cavern with rock shelves & central pillar
 * - purple: mystical deep ruins with ancient stone amphorae & glowing vents
 * - abyss: deep sapphire twilight chasm with bioluminescent corals
 */
export function drawUnderwaterBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  theme: StageConfig['theme'],
  time: number
) {
  // Base ocean vertical gradient
  const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (theme === 'turquoise') {
    bgGrad.addColorStop(0, '#3be2f7');
    bgGrad.addColorStop(0.28, '#14a6d8');
    bgGrad.addColorStop(0.7, '#0a6196');
    bgGrad.addColorStop(1, '#042d4f');
  } else if (theme === 'purple') {
    bgGrad.addColorStop(0, '#4f6de8');
    bgGrad.addColorStop(0.32, '#5a3ec8');
    bgGrad.addColorStop(0.75, '#462696');
    bgGrad.addColorStop(1, '#241252');
  } else {
    bgGrad.addColorStop(0, '#27b8e6');
    bgGrad.addColorStop(0.3, '#0b68a8');
    bgGrad.addColorStop(0.75, '#07356e');
    bgGrad.addColorStop(1, '#031533');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Animated diagonal sun shafts from surface
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sway = Math.sin(time * 0.45 + i * 1.1) * 35;
    const xStart = w * (0.08 + i * 0.17) + sway;
    const beamGrad = ctx.createLinearGradient(xStart, 0, xStart + 120, h * 0.85);
    if (theme === 'purple') {
      beamGrad.addColorStop(0, 'rgba(180, 175, 255, 0.14)');
      beamGrad.addColorStop(1, 'rgba(120, 90, 220, 0)');
    } else {
      beamGrad.addColorStop(0, 'rgba(195, 250, 255, 0.2)');
      beamGrad.addColorStop(1, 'rgba(80, 210, 245, 0)');
    }
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(xStart - 25, 0);
    ctx.lineTo(xStart + 70, 0);
    ctx.lineTo(xStart + 210, h * 0.9);
    ctx.lineTo(xStart + 30, h * 0.9);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant rock silhouettes
  ctx.save();
  ctx.fillStyle =
    theme === 'purple'
      ? 'rgba(35, 18, 82, 0.42)'
      : theme === 'abyss'
        ? 'rgba(4, 24, 58, 0.48)'
        : 'rgba(8, 66, 108, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.52);
  ctx.quadraticCurveTo(w * 0.14, h * 0.35, w * 0.28, h * 0.58);
  ctx.quadraticCurveTo(w * 0.48, h * 0.42, w * 0.68, h * 0.6);
  ctx.quadraticCurveTo(w * 0.85, h * 0.38, w, h * 0.48);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Central stone pillar / ruins silhouette
  ctx.save();
  const pillarX = theme === 'purple' ? w * 0.64 : w * 0.48;
  const pillarGrad = ctx.createLinearGradient(pillarX - 90, h * 0.42, pillarX + 90, h);
  if (theme === 'purple') {
    pillarGrad.addColorStop(0, '#72569e');
    pillarGrad.addColorStop(1, '#341e63');
  } else {
    pillarGrad.addColorStop(0, '#3a86a8');
    pillarGrad.addColorStop(1, '#10354f');
  }
  ctx.fillStyle = pillarGrad;
  ctx.strokeStyle = 'rgba(0,0,0,0.28)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(pillarX - 75, h);
  ctx.quadraticCurveTo(pillarX - 65, h * 0.62, pillarX - 48, h * 0.52);
  ctx.quadraticCurveTo(pillarX, h * 0.45, pillarX + 52, h * 0.53);
  ctx.quadraticCurveTo(pillarX + 75, h * 0.68, pillarX + 95, h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Highlight cap on pillar
  ctx.fillStyle =
    theme === 'purple' ? 'rgba(182, 152, 224, 0.28)' : 'rgba(128, 222, 242, 0.25)';
  ctx.beginPath();
  ctx.ellipse(pillarX, h * 0.52, 54, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Left & Right rocky reef ledges (classic arcade framing)
  const drawReefShelf = (side: 'left' | 'right', yRatio: number, shelfW: number) => {
    ctx.save();
    const isLeft = side === 'left';
    const baseColor =
      theme === 'purple' ? '#583f8c' : theme === 'abyss' ? '#1c4d7a' : '#2d7ea3';
    const edgeColor =
      theme === 'purple' ? '#8c6ec2' : theme === 'abyss' ? '#3d82b8' : '#65bede';

    ctx.fillStyle = baseColor;
    ctx.strokeStyle = 'rgba(6, 18, 34, 0.45)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (isLeft) {
      ctx.moveTo(0, h * (yRatio - 0.08));
      ctx.quadraticCurveTo(shelfW * 0.65, h * (yRatio - 0.1), shelfW, h * yRatio);
      ctx.quadraticCurveTo(shelfW * 0.72, h * (yRatio + 0.09), 0, h * (yRatio + 0.12));
    } else {
      ctx.moveTo(w, h * (yRatio - 0.08));
      ctx.quadraticCurveTo(w - shelfW * 0.65, h * (yRatio - 0.1), w - shelfW, h * yRatio);
      ctx.quadraticCurveTo(w - shelfW * 0.72, h * (yRatio + 0.09), w, h * (yRatio + 0.12));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Shelf top rim highlight
    ctx.fillStyle = edgeColor;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    if (isLeft) {
      ctx.ellipse(shelfW * 0.42, h * (yRatio - 0.04), shelfW * 0.45, 11, 0.05, 0, Math.PI * 2);
    } else {
      ctx.ellipse(w - shelfW * 0.42, h * (yRatio - 0.04), shelfW * 0.45, 11, -0.05, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  };

  drawReefShelf('left', 0.48, w * 0.2);
  drawReefShelf('right', 0.66, w * 0.22);

  // Seafloor foreground coral & swaying kelp
  ctx.save();
  const floorGrad = ctx.createLinearGradient(0, h - 56, 0, h);
  floorGrad.addColorStop(0, theme === 'purple' ? '#361a6b' : '#093459');
  floorGrad.addColorStop(1, theme === 'purple' ? '#1a0a3b' : '#03172b');
  ctx.fillStyle = floorGrad;
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h - 38);
  ctx.quadraticCurveTo(w * 0.25, h - 55, w * 0.5, h - 32);
  ctx.quadraticCurveTo(w * 0.75, h - 14, w, h - 42);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Swaying seaweeds
  const kelpPositions = [0.06, 0.11, 0.22, 0.78, 0.91, 0.95];
  kelpPositions.forEach((pos, idx) => {
    const kx = w * pos;
    const kh = 55 + (idx % 3) * 26;
    const sway = Math.sin(time * 1.8 + idx) * 10;
    ctx.strokeStyle =
      theme === 'purple' ? '#6d4db8' : theme === 'abyss' ? '#1f7a8c' : '#2ea86f';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(kx, h - 14);
    ctx.quadraticCurveTo(kx + sway, h - kh * 0.55, kx + sway * 1.3, h - kh);
    ctx.stroke();
  });

  // Purple coral tubes (lower left & right)
  const drawCoralCluster = (cx: number, cy: number, color1: string, color2: string) => {
    const tubes = [
      { dx: -16, h: 36, r: 7 },
      { dx: 0, h: 48, r: 8 },
      { dx: 15, h: 30, r: 6 },
    ];
    tubes.forEach((t, i) => {
      ctx.fillStyle = i % 2 === 0 ? color1 : color2;
      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(cx + t.dx - t.r, cy - t.h, t.r * 2, t.h, t.r);
      ctx.fill();
      ctx.stroke();
    });
  };
  drawCoralCluster(w * 0.08, h - 14, '#f97316', '#facc15');
  drawCoralCluster(w * 0.88, h - 14, '#a855f7', '#fb923c');
  ctx.restore();
}

export function drawBubbles(ctx: CanvasRenderingContext2D, bubbles: Bubble[], time: number) {
  ctx.save();
  for (const b of bubbles) {
    const x = b.x + Math.sin(time * 2.5 + b.wobblePhase) * 4;
    ctx.globalAlpha = b.alpha;
    ctx.strokeStyle = 'rgba(220, 248, 255, 0.85)';
    ctx.fillStyle = 'rgba(180, 240, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(x, b.y, b.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Specular dot
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.arc(x - b.radius * 0.32, b.y - b.radius * 0.32, Math.max(1, b.radius * 0.25), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawPearlClam(ctx: CanvasRenderingContext2D, clam: PearlClam, time: number) {
  ctx.save();
  ctx.translate(clam.x, clam.y);

  const r = 46;
  const open = clam.openAmount; // 0..1

  // Shadow on seafloor
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 14, r * 1.15, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Bottom shell
  const bottomGrad = ctx.createLinearGradient(0, -10, 0, 20);
  bottomGrad.addColorStop(0, '#5d4b63');
  bottomGrad.addColorStop(1, '#2c2233');
  ctx.fillStyle = bottomGrad;
  ctx.strokeStyle = '#181020';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(0, 4, r, 19, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Pink inner flesh when opening
  if (open > 0.05) {
    ctx.fillStyle = '#f472b6';
    ctx.beginPath();
    ctx.ellipse(0, 2, r * 0.78, 12 * open + 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Glowing Pearl inside
  if (clam.hasPearl && open > 0.2) {
    const pulse = 1 + Math.sin(time * 5) * 0.07;
    const pr = 14 * Math.min(1, open * 1.1) * pulse;
    const isGold = clam.pearlType === 'gold';

    // Glow halo
    const halo = ctx.createRadialGradient(0, -5, 2, 0, -5, pr * 2.4);
    halo.addColorStop(0, isGold ? 'rgba(253, 224, 71, 0.85)' : 'rgba(255, 255, 255, 0.9)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, -5, pr * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Pearl orb
    const pearlGrad = ctx.createRadialGradient(-4, -9, 2, 0, -5, pr);
    if (isGold) {
      pearlGrad.addColorStop(0, '#ffffff');
      pearlGrad.addColorStop(0.35, '#fef08a');
      pearlGrad.addColorStop(1, '#ca8a04');
    } else {
      pearlGrad.addColorStop(0, '#ffffff');
      pearlGrad.addColorStop(0.5, '#e2e8f0');
      pearlGrad.addColorStop(1, '#94a3b8');
    }
    ctx.fillStyle = pearlGrad;
    ctx.beginPath();
    ctx.arc(0, -5, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top hinged shell lid
  ctx.save();
  ctx.translate(0, -2);
  const lidY = -open * 34;
  const lidScaleY = 1 - open * 0.35;
  ctx.translate(0, lidY);
  ctx.scale(1, lidScaleY);

  const topGrad = ctx.createLinearGradient(-r, -28, r, 10);
  topGrad.addColorStop(0, '#78687d');
  topGrad.addColorStop(0.5, '#4c3f52');
  topGrad.addColorStop(1, '#2a2030');
  ctx.fillStyle = topGrad;
  ctx.strokeStyle = '#181020';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.bezierCurveTo(-r * 0.9, -36, r * 0.9, -36, r, 0);
  ctx.quadraticCurveTo(0, 12, -r, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shell ridges
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 10, 4);
    ctx.lineTo(i * 16, -24);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
}

export function drawFishingLure(ctx: CanvasRenderingContext2D, lure: FishingLure) {
  if (!lure.active) return;
  ctx.save();

  // Fishing line from top
  ctx.strokeStyle = 'rgba(235, 250, 255, 0.72)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lure.x, 0);
  ctx.lineTo(lure.x, lure.y - 16);
  ctx.stroke();

  ctx.translate(lure.x, lure.y);
  ctx.rotate(Math.sin(lure.phase) * 0.14);

  // Rainbow segmented crankbait lure (like Image 3!)
  const lureGrad = ctx.createLinearGradient(-22, 0, 18, 0);
  lureGrad.addColorStop(0, '#ef4444');
  lureGrad.addColorStop(0.45, '#facc15');
  lureGrad.addColorStop(0.75, '#22c55e');
  lureGrad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = lureGrad;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lure eye
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(-11, -2, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-11, -2, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Sharp steel hook underneath
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(6, 9);
  ctx.lineTo(6, 22);
  ctx.arc(1, 22, 5, 0, Math.PI, false);
  ctx.stroke();

  // Danger badge indicator
  ctx.fillStyle = '#fbbf24';
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(10, -17);
  ctx.lineTo(-10, -17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', 0, -19.5);

  ctx.restore();
}

export function drawInkClouds(ctx: CanvasRenderingContext2D, clouds: InkCloud[]) {
  ctx.save();
  for (const c of clouds) {
    const grad = ctx.createRadialGradient(c.x, c.y, c.radius * 0.15, c.x, c.y, c.radius);
    grad.addColorStop(0, `rgba(16, 120, 42, ${c.alpha * 0.78})`);
    grad.addColorStop(0.55, `rgba(22, 163, 74, ${c.alpha * 0.45})`);
    grad.addColorStop(1, 'rgba(22, 163, 74, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws any NPC fish species facing RIGHT (+X) centered at (0,0) with given radius r.
 */
export function drawSpeciesSprite(
  ctx: CanvasRenderingContext2D,
  species: SpeciesId,
  r: number,
  swimPhase: number,
  mouthOpen = 0,
  time = 0
) {
  const wag = Math.sin(swimPhase) * (r * 0.16);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  switch (species) {
    case 'boxfish': {
      // Cute golden-orange spotted little fish (Image 2)
      // Tail
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, 0);
      ctx.lineTo(-r * 1.25, -r * 0.42 + wag * 0.6);
      ctx.lineTo(-r * 1.25, r * 0.42 + wag * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Body
      const grad = ctx.createRadialGradient(r * 0.2, -r * 0.2, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#fde047');
      grad.addColorStop(0.65, '#f59e0b');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.88, r * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spots
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.18, r * 0.11, 0, Math.PI * 2);
      ctx.arc(-r * 0.05, r * 0.22, r * 0.09, 0, Math.PI * 2);
      ctx.arc(-r * 0.42, r * 0.08, r * 0.08, 0, Math.PI * 2);
      ctx.fill();

      // Eye
      drawCartoonEye(ctx, r * 0.42, -r * 0.15, r * 0.2);
      break;
    }

    case 'snapper': {
      // Crimson-red reef snapper (Image 1 & 3)
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.8;

      // Tail
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, 0);
      ctx.lineTo(-r * 1.32, -r * 0.52 + wag * 0.7);
      ctx.lineTo(-r * 1.18, wag * 0.35);
      ctx.lineTo(-r * 1.32, r * 0.52 + wag * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Dorsal fin
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath();
      ctx.moveTo(-r * 0.45, -r * 0.5);
      ctx.quadraticCurveTo(-r * 0.05, -r * 0.92, r * 0.35, -r * 0.45);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Body
      const grad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.65);
      grad.addColorStop(0, '#991b1b');
      grad.addColorStop(0.45, '#ef4444');
      grad.addColorStop(1, '#fca5a5');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.92, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Mouth & Eye
      drawSimpleMouth(ctx, r * 0.8, r * 0.14, r * 0.2, mouthOpen);
      drawCartoonEye(ctx, r * 0.48, -r * 0.14, r * 0.19);
      break;
    }

    case 'cichlid': {
      // Yellow-orange body with turquoise dorsal fin (Image 1)
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;

      // Turquoise tail & dorsal
      ctx.fillStyle = '#06b6d4';
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, 0);
      ctx.lineTo(-r * 1.3, -r * 0.48 + wag * 0.6);
      ctx.lineTo(-r * 1.3, r * 0.48 + wag * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.5);
      ctx.quadraticCurveTo(0, -r * 0.9, r * 0.4, -r * 0.48);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Body
      const grad = ctx.createLinearGradient(-r, 0, r, 0);
      grad.addColorStop(0, '#f59e0b');
      grad.addColorStop(0.65, '#fbbf24');
      grad.addColorStop(1, '#0891b2');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 0.58, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Stripes
      ctx.fillStyle = 'rgba(234, 88, 12, 0.45)';
      ctx.fillRect(-r * 0.35, -r * 0.36, r * 0.14, r * 0.72);
      ctx.fillRect(-r * 0.05, -r * 0.42, r * 0.14, r * 0.84);

      drawCartoonEye(ctx, r * 0.45, -r * 0.14, r * 0.19);
      break;
    }

    case 'cuttlefish': {
      // Red/crimson Cuttlefish / Squid (Image 2)
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.8;

      // Trailing tentacles (on the left since facing right)
      ctx.strokeStyle = '#dc2626';
      ctx.lineWidth = Math.max(2, r * 0.13);
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.62, i * r * 0.13);
        ctx.quadraticCurveTo(
          -r * 1.05,
          i * r * 0.18 + wag * 0.8,
          -r * 1.45,
          i * r * 0.22 - wag * 0.7
        );
        ctx.stroke();
      }

      // Mantle fin skirt
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.8;
      ctx.fillStyle = '#f87171';
      ctx.beginPath();
      ctx.ellipse(-r * 0.05, -r * 0.42, r * 0.75, r * 0.22, -0.08, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Main streamlined cuttlefish body
      const grad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
      grad.addColorStop(0, '#991b1b');
      grad.addColorStop(0.5, '#ef4444');
      grad.addColorStop(1, '#fecaca');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(r * 1.0, 0);
      ctx.quadraticCurveTo(r * 0.4, -r * 0.55, -r * 0.65, -r * 0.34);
      ctx.lineTo(-r * 0.65, r * 0.34);
      ctx.quadraticCurveTo(r * 0.4, r * 0.55, r * 1.0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // White striped pattern
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let s = -2; s <= 2; s++) {
        ctx.fillRect(s * r * 0.22, -r * 0.26, r * 0.08, r * 0.52);
      }

      drawCartoonEye(ctx, r * 0.36, -r * 0.08, r * 0.17);
      break;
    }

    case 'barracuda': {
      // Long aggressive silver-green spotted Barracuda (Image 2 & 4)
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 2;

      // Tail fin
      ctx.fillStyle = '#94a3b8';
      ctx.beginPath();
      ctx.moveTo(-r * 1.02, 0);
      ctx.lineTo(-r * 1.55, -r * 0.48 + wag * 0.65);
      ctx.lineTo(-r * 1.32, wag * 0.25);
      ctx.lineTo(-r * 1.55, r * 0.48 + wag * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Two sharp dorsal fins
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.moveTo(-r * 0.55, -r * 0.28);
      ctx.lineTo(-r * 0.4, -r * 0.62);
      ctx.lineTo(-r * 0.18, -r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-r * 0.05, -r * 0.32);
      ctx.lineTo(r * 0.14, -r * 0.62);
      ctx.lineTo(r * 0.3, -r * 0.3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Elongated torpedo body
      const grad = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.4);
      grad.addColorStop(0, '#64748b');
      grad.addColorStop(0.45, '#cbd5e1');
      grad.addColorStop(1, '#f8fafc');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.15, r * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Dark speckles
      ctx.fillStyle = '#1e293b';
      const spots = [
        [-0.5, -0.08],
        [-0.35, 0.05],
        [-0.18, -0.12],
        [0.02, 0.04],
        [0.2, -0.07],
        [-0.65, 0.02],
      ];
      spots.forEach(([sx, sy]) => {
        ctx.beginPath();
        ctx.arc(r * sx, r * sy, r * 0.055, 0, Math.PI * 2);
        ctx.fill();
      });

      // Underbite fierce jaw & teeth
      ctx.fillStyle = '#991b1b';
      const jawOpen = 0.08 + mouthOpen * 0.24;
      ctx.beginPath();
      ctx.moveTo(r * 0.65, r * 0.04);
      ctx.lineTo(r * 1.18, -r * jawOpen * 0.4);
      ctx.lineTo(r * 1.2, r * (0.14 + jawOpen));
      ctx.closePath();
      ctx.fill();

      // Teeth
      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 3; t++) {
        ctx.beginPath();
        ctx.moveTo(r * (0.76 + t * 0.13), r * 0.04);
        ctx.lineTo(r * (0.81 + t * 0.13), r * 0.15);
        ctx.lineTo(r * (0.86 + t * 0.13), r * 0.04);
        ctx.fill();
      }

      // Angry brow + eye
      drawCartoonEye(ctx, r * 0.64, -r * 0.1, r * 0.14, true);
      break;
    }

    case 'leopard_shark':
    case 'great_shark': {
      const isLeopard = species === 'leopard_shark';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;

      // Tail crescent
      ctx.fillStyle = isLeopard ? '#e7d2a8' : '#475569';
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, 0);
      ctx.lineTo(-r * 1.55, -r * 0.65 + wag * 0.6);
      ctx.lineTo(-r * 1.25, wag * 0.25);
      ctx.lineTo(-r * 1.48, r * 0.48 + wag * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Iconic tall dorsal fin
      ctx.fillStyle = isLeopard ? '#6b4c35' : '#334155';
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, -r * 0.42);
      ctx.quadraticCurveTo(-r * 0.05, -r * 1.05, r * 0.18, -r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Shark body
      const grad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
      if (isLeopard) {
        grad.addColorStop(0, '#c7a474');
        grad.addColorStop(0.55, '#f5e6c8');
        grad.addColorStop(1, '#ffffff');
      } else {
        grad.addColorStop(0, '#334155');
        grad.addColorStop(0.52, '#94a3b8');
        grad.addColorStop(1, '#f8fafc');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(r * 1.15, r * 0.04);
      ctx.quadraticCurveTo(r * 0.55, -r * 0.55, -r * 0.95, -r * 0.22);
      ctx.lineTo(-r * 0.95, r * 0.18);
      ctx.quadraticCurveTo(r * 0.45, r * 0.56, r * 1.15, r * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Leopard spots or Great White gills
      if (isLeopard) {
        ctx.fillStyle = '#4a2c18';
        const leopardSpots = [
          [-0.45, -0.15, 0.14],
          [-0.1, -0.22, 0.16],
          [0.25, -0.18, 0.14],
          [-0.65, 0.02, 0.11],
          [-0.28, 0.08, 0.12],
          [0.1, 0.06, 0.11],
        ];
        leopardSpots.forEach(([sx, sy, sr]) => {
          ctx.beginPath();
          ctx.ellipse(r * sx, r * sy, r * sr, r * sr * 0.72, 0.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Gills
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1.8;
      for (let g = 0; g < 3; g++) {
        ctx.beginPath();
        ctx.arc(r * (0.32 + g * 0.08), r * 0.02, r * 0.18, -0.6, 0.6);
        ctx.stroke();
      }

      // Sharp jaw + serrated teeth
      ctx.fillStyle = '#7f1d1d';
      const openAmt = 0.06 + mouthOpen * 0.25;
      ctx.beginPath();
      ctx.moveTo(r * 0.58, r * 0.12);
      ctx.lineTo(r * 1.05, r * (0.08 - openAmt * 0.3));
      ctx.lineTo(r * 0.98, r * (0.26 + openAmt));
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 4; t++) {
        ctx.beginPath();
        ctx.moveTo(r * (0.64 + t * 0.09), r * 0.12);
        ctx.lineTo(r * (0.68 + t * 0.09), r * 0.22);
        ctx.lineTo(r * (0.72 + t * 0.09), r * 0.12);
        ctx.fill();
      }

      // Pectoral fin
      ctx.fillStyle = isLeopard ? '#9c7853' : '#475569';
      ctx.beginPath();
      ctx.moveTo(r * 0.15, r * 0.24);
      ctx.lineTo(-r * 0.18, r * 0.65);
      ctx.lineTo(r * 0.32, r * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      drawCartoonEye(ctx, r * 0.7, -r * 0.12, r * 0.13, true);
      break;
    }

    case 'anglerfish': {
      // Glowing lime-green deep-sea Anglerfish (Image 4!)
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 2;

      // Tail
      ctx.fillStyle = '#84cc16';
      ctx.beginPath();
      ctx.moveTo(-r * 0.72, 0);
      ctx.lineTo(-r * 1.32, -r * 0.42 + wag * 0.7);
      ctx.lineTo(-r * 1.32, r * 0.42 + wag * 0.7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bulbous glowing body
      const grad = ctx.createRadialGradient(r * 0.15, -r * 0.15, r * 0.1, 0, 0, r);
      grad.addColorStop(0, '#ecfccb');
      grad.addColorStop(0.55, '#a3e635');
      grad.addColorStop(1, '#3f6212');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 0.74, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Bioluminescent lure antenna arching over head
      const glowPulse = 0.75 + Math.sin(time * 6) * 0.25;
      ctx.strokeStyle = '#bef264';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r * 0.2, -r * 0.62);
      ctx.quadraticCurveTo(r * 0.85, -r * 1.25, r * 1.28, -r * 0.55);
      ctx.stroke();

      const lureGlow = ctx.createRadialGradient(
        r * 1.28,
        -r * 0.55,
        1,
        r * 1.28,
        -r * 0.55,
        r * 0.42
      );
      lureGlow.addColorStop(0, `rgba(255, 255, 230, ${glowPulse})`);
      lureGlow.addColorStop(0.4, `rgba(190, 242, 100, ${glowPulse * 0.7})`);
      lureGlow.addColorStop(1, 'rgba(163, 230, 53, 0)');
      ctx.fillStyle = lureGlow;
      ctx.beginPath();
      ctx.arc(r * 1.28, -r * 0.55, r * 0.42, 0, Math.PI * 2);
      ctx.fill();

      // Wide toothy lower jaw
      ctx.fillStyle = '#365314';
      ctx.beginPath();
      ctx.ellipse(r * 0.36, r * 0.24, r * 0.55, r * (0.24 + mouthOpen * 0.18), -0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 4; t++) {
        ctx.beginPath();
        ctx.moveTo(r * (0.1 + t * 0.16), r * 0.36);
        ctx.lineTo(r * (0.16 + t * 0.16), r * 0.14);
        ctx.lineTo(r * (0.22 + t * 0.16), r * 0.36);
        ctx.fill();
      }

      // Large dark deep-sea eye
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(r * 0.44, -r * 0.22, r * 0.22, r * 0.17, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(r * 0.48, -r * 0.26, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }

  ctx.restore();
}

export function drawPlayerSprite(
  ctx: CanvasRenderingContext2D,
  player: PlayerFish,
  time: number
) {
  const r = player.radius;
  const wag = Math.sin(player.swimPhase) * (r * 0.14);
  const mouth = player.mouthOpenTimer > 0 ? 1 : 0;

  ctx.save();
  ctx.translate(player.x, player.y);

  // Invulnerability blink
  if (player.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0) {
    ctx.globalAlpha = 0.45;
  }

  // Dash speed aura
  if (player.dashTimer > 0) {
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.6);
    aura.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    aura.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.scale(player.facing, 1);
  ctx.rotate(player.tilt);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (player.avatar === 'butterfly') {
    // Iconic Blue-Yellow Butterflyfish from Image 2!
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;

    // Yellow-striped tail
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(-r * 1.25, -r * 0.45 + wag * 0.7);
    ctx.lineTo(-r * 1.25, r * 0.45 + wag * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall yellow dorsal & anal trim
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, 0, r * 0.88, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // White inner body
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.76, r * 0.74, 0, 0, Math.PI * 2);
    ctx.fill();

    // Royal blue bands (like Image 2)
    ctx.fillStyle = '#2563eb';
    ctx.beginPath();
    ctx.ellipse(-r * 0.28, -r * 0.06, r * 0.24, r * 0.56, 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(r * 0.22, -r * 0.04, r * 0.16, r * 0.58, -0.1, 0, Math.PI * 2);
    ctx.fill();

    // Eye-spot near tail
    ctx.fillStyle = '#1e3a8a';
    ctx.beginPath();
    ctx.arc(-r * 0.6, 0, r * 0.14, 0, Math.PI * 2);
    ctx.fill();

    // Cute snout & mouth
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(r * 0.78, r * 0.08, r * 0.22, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawSimpleMouth(ctx, r * 0.86, r * 0.1, r * 0.18, mouth);

    drawCartoonEye(ctx, r * 0.45, -r * 0.14, r * 0.2);
  } else if (player.avatar === 'lionfish') {
    // Iconic Red-Orange Striped Lionfish from Image 1!
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2;

    // Spotted fan tail
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(-r * 1.38, -r * 0.55 + wag * 0.7);
    ctx.lineTo(-r * 1.38, r * 0.55 + wag * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dramatic fanned dorsal spines
    ctx.strokeStyle = '#ea580c';
    ctx.lineWidth = Math.max(2.5, r * 0.12);
    for (let i = 0; i < 7; i++) {
      const ang = -Math.PI * 0.82 + i * 0.2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * r * 0.35, Math.sin(ang) * r * 0.35);
      ctx.lineTo(
        Math.cos(ang) * r * 1.18 + wag * 0.25,
        Math.sin(ang) * r * 1.18
      );
      ctx.stroke();
    }

    // Feathery white pectoral plumes underneath
    ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, r * 0.48, r * 0.55, r * 0.24, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Striped body
    const grad = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
    grad.addColorStop(0, '#c2410c');
    grad.addColorStop(0.5, '#ea580c');
    grad.addColorStop(1, '#fed7aa');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.85, r * 0.58, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream vertical tiger stripes
    ctx.fillStyle = '#fff7ed';
    for (let s = -2; s <= 1; s++) {
      ctx.fillRect(s * r * 0.24, -r * 0.45, r * 0.09, r * 0.9);
    }

    drawSimpleMouth(ctx, r * 0.78, r * 0.1, r * 0.2, mouth);
    drawCartoonEye(ctx, r * 0.48, -r * 0.14, r * 0.18);
  } else {
    // Vibrant Green-Yellow Triggerfish from Image 4!
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2.1;

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.lineTo(-r * 1.28, -r * 0.46 + wag * 0.7);
    ctx.lineTo(-r * 1.28, r * 0.46 + wag * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spiky dorsal mohawk
    ctx.fillStyle = '#bef264';
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, -r * 0.48);
    ctx.lineTo(-r * 0.05, -r * 0.98);
    ctx.lineTo(r * 0.28, -r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const grad = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
    grad.addColorStop(0, '#15803d');
    grad.addColorStop(0.5, '#84cc16');
    grad.addColorStop(1, '#fef08a');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.88, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Diagonal dark stripes
    ctx.strokeStyle = '#14532d';
    ctx.lineWidth = Math.max(2, r * 0.1);
    for (let s = -1; s <= 1; s++) {
      ctx.beginPath();
      ctx.moveTo(s * r * 0.25 - r * 0.1, -r * 0.45);
      ctx.lineTo(s * r * 0.25 + r * 0.12, r * 0.42);
      ctx.stroke();
    }

    drawSimpleMouth(ctx, r * 0.8, r * 0.1, r * 0.2, mouth);
    drawCartoonEye(ctx, r * 0.46, -r * 0.12, r * 0.19);
  }

  ctx.restore();
}

export function drawNpcExtras(
  ctx: CanvasRenderingContext2D,
  npc: NpcFish,
  playerTier: number,
  time: number
) {
  // Warning '!' when predator is actively chasing
  if (npc.behavior === 'chase' && npc.warningTimer > 0) {
    ctx.save();
    ctx.translate(npc.x, npc.y - npc.radius - 18);
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', 0, 1);
    ctx.restore();
  }

  // Tail-bite target crosshair (Image 4!) on larger predators when player can tail-bite them
  if (
    npc.tier > playerTier &&
    (npc.species === 'barracuda' ||
      npc.species === 'anglerfish' ||
      npc.species === 'leopard_shark' ||
      npc.species === 'great_shark') &&
    npc.tailBiteCooldown <= 0
  ) {
    const tailX = npc.x - npc.facing * npc.radius * 1.15;
    const tailY = npc.y;
    const pulse = 1 + Math.sin(time * 7) * 0.15;

    ctx.save();
    ctx.translate(tailX, tailY);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, 0, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Spinning yellow stun stars (Image 4!)
  if (npc.stunTimer > 0) {
    ctx.save();
    ctx.translate(npc.x, npc.y - npc.radius * 0.72);
    for (let i = 0; i < 3; i++) {
      const ang = time * 5.5 + (i * Math.PI * 2) / 3;
      const sx = Math.cos(ang) * 20;
      const sy = Math.sin(ang) * 7;
      drawStar(ctx, sx, sy, 5, 7, 3.5, '#facc15', '#713f12');
    }
    ctx.restore();
  }
}

export function drawYummyBubble(
  ctx: CanvasRenderingContext2D,
  bubble: YummyBubble
) {
  const alpha = Math.min(1, bubble.life / 0.35);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(bubble.x, bubble.y);

  // Scalloped comic cloud (Image 1 & 3!)
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 3;

  const puffs = [
    [0, -18, 20],
    [18, -10, 16],
    [18, 8, 16],
    [0, 16, 20],
    [-18, 8, 16],
    [-18, -10, 16],
  ];
  ctx.beginPath();
  puffs.forEach(([px, py, pr]) => {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, Math.PI * 2);
  });
  ctx.fill();
  ctx.stroke();

  // Inner white fill
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny thought dots
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#22c55e';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(-8, 36, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-14, 46, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mini fish inside bubble
  ctx.save();
  ctx.translate(0, -6);
  drawSpeciesSprite(ctx, bubble.species, 12, 0, 0, 0);
  ctx.restore();

  // "Yummy!" text
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 12px "Fredoka", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Yummy!', 0, 16);

  ctx.restore();
}

export function drawFloatingScores(ctx: CanvasRenderingContext2D, scores: FloatingScore[]) {
  ctx.save();
  for (const s of scores) {
    const alpha = Math.min(1, s.life / (s.maxLife * 0.4));
    ctx.globalAlpha = alpha;
    ctx.translate(s.x, s.y);
    ctx.scale(s.scale, s.scale);
    ctx.font = 'bold 20px "Fredoka", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#0f172a';
    ctx.strokeText(s.text, 0, 0);
    ctx.fillStyle = s.color;
    ctx.fillText(s.text, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }
  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  ctx.save();
  for (const p of particles) {
    ctx.globalAlpha = p.alpha * (p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSpeciesThumbnail(
  canvas: HTMLCanvasElement,
  species: SpeciesId,
  locked = false
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w * 0.52, h * 0.52);
  if (locked) {
    ctx.globalAlpha = 0.32;
    ctx.filter = 'grayscale(85%) brightness(0.7)';
  }
  const r = Math.min(w, h) * 0.31;
  drawSpeciesSprite(ctx, species, r, 0, 0, 0);
  ctx.restore();
}

export function drawAvatarThumbnail(
  canvas: HTMLCanvasElement,
  avatar: PlayerAvatarId
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  const mockPlayer: PlayerFish = {
    x: w * 0.52,
    y: h * 0.52,
    vx: 0,
    vy: 0,
    targetX: 0,
    targetY: 0,
    facing: 1,
    tilt: 0,
    tier: 2,
    radius: Math.min(w, h) * 0.31,
    growth: 0,
    ability: 100,
    dashTimer: 0,
    invulnTimer: 0,
    mouthOpenTimer: 0,
    stunTimer: 0,
    swimPhase: 0.4,
    avatar,
  };
  drawPlayerSprite(ctx, mockPlayer, 0);
}

function drawCartoonEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angry = false
) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(x + r * 0.2, y, r * 0.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x + r * 0.35, y - r * 0.25, r * 0.2, 0, Math.PI * 2);
  ctx.fill();

  if (angry) {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.8, r * 0.3);
    ctx.beginPath();
    ctx.moveTo(x - r * 1.1, y - r * 1.0);
    ctx.lineTo(x + r * 0.9, y - r * 0.55);
    ctx.stroke();
  }
}

function drawSimpleMouth(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  openAmount: number
) {
  if (openAmount > 0.1) {
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.7, size * (0.4 + openAmount * 0.7), 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x - size * 0.3, y - size * 0.1, size * 0.6, 0.1, 1.1);
    ctx.stroke();
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  spikes: number,
  outerRadius: number,
  innerRadius: number,
  fill: string,
  stroke: string
) {
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
    rot += step;
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
}
