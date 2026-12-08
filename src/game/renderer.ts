import { areAllObjectivesDone, clamp, isObjectiveAvailable } from './sim';
import type { EnemyState, GameSimState, ObjectiveState, WallRect } from './gameTypes';

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawWall(ctx: CanvasRenderingContext2D, wall: WallRect, crimson: boolean): void {
  // Ground cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
  ctx.fillRect(wall.x + 7, wall.y + 9, wall.w, wall.h);

  if (wall.kind === 'barricade') {
    // Nava-Sima safety blue construction barricade with diagonal amber caution stripes
    ctx.fillStyle = '#153A5C';
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(wall.x, wall.y, wall.w, wall.h);
    ctx.clip();
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    for (let sx = wall.x - wall.h; sx < wall.x + wall.w + wall.h; sx += 28) {
      ctx.beginPath();
      ctx.moveTo(sx, wall.y + wall.h);
      ctx.lineTo(sx + 12, wall.y + wall.h);
      ctx.lineTo(sx + 12 + wall.h * 0.5, wall.y);
      ctx.lineTo(sx + wall.h * 0.5, wall.y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);
  } else if (wall.kind === 'glass') {
    // Translucent emerald/crimson glass command post
    ctx.fillStyle = crimson ? 'rgba(127, 29, 29, 0.55)' : 'rgba(6, 78, 59, 0.45)';
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.strokeStyle = crimson ? '#EF4444' : '#34D399';
    ctx.lineWidth = 2;
    ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);

    // Interior glowing monitor bars
    ctx.fillStyle = crimson ? 'rgba(239, 68, 68, 0.45)' : 'rgba(16, 185, 129, 0.35)';
    ctx.fillRect(wall.x + 14, wall.y + 16, wall.w - 28, 8);
    ctx.fillRect(wall.x + 14, wall.y + wall.h - 24, wall.w - 28, 8);
  } else if (wall.kind === 'ambulance') {
    // White fake ambulance van with crimson medical stripe
    drawRoundedRect(ctx, wall.x, wall.y, wall.w, wall.h, 12);
    ctx.fillStyle = '#CBD5E1';
    ctx.fill();
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Windshield
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wall.x + wall.w - 32, wall.y + 10, 20, wall.h - 20);

    // Red cross on roof
    const cx = wall.x + wall.w * 0.45;
    const cy = wall.y + wall.h * 0.5;
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(cx - 16, cy - 5, 32, 10);
    ctx.fillRect(cx - 5, cy - 16, 10, 32);
  } else if (wall.kind === 'pillar') {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    ctx.fillStyle = '#2A384D';
    ctx.fillRect(wall.x + 6, wall.y + 6, wall.w - 12, wall.h - 12);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wall.x + 1, wall.y + 1, wall.w - 2, wall.h - 2);
  } else {
    // Concrete building rooftop with architectural recessed bezel
    ctx.fillStyle = '#161F2A';
    ctx.fillRect(wall.x, wall.y, wall.w, wall.h);
    if (wall.w > 60 && wall.h > 60) {
      ctx.fillStyle = '#1C2634';
      ctx.fillRect(wall.x + 8, wall.y + 8, wall.w - 16, wall.h - 16);
      ctx.strokeStyle = '#2B3A4D';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wall.x + 8, wall.y + 8, wall.w - 16, wall.h - 16);
    }
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wall.x + 0.75, wall.y + 0.75, wall.w - 1.5, wall.h - 1.5);
  }

  // Subtle architectural roof label
  if (wall.label && wall.w >= 110 && wall.h >= 38) {
    ctx.save();
    ctx.font = '600 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = wall.kind === 'ambulance' ? '#0F172A' : 'rgba(203, 213, 225, 0.72)';
    ctx.fillText(
      wall.label,
      wall.x + wall.w * 0.5,
      wall.kind === 'ambulance' ? wall.y + wall.h - 12 : wall.y + wall.h * 0.5
    );
    ctx.restore();
  }
}

function drawObjective(
  ctx: CanvasRenderingContext2D,
  sim: GameSimState,
  obj: ObjectiveState,
  nowSec: number
): void {
  const available = isObjectiveAvailable(sim, obj);
  const pulse = 0.5 + 0.5 * Math.sin(obj.pulsePhase);

  if (obj.completed) {
    // Quiet completed checkmark ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(obj.x, obj.y, obj.radius * 0.75, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#34D399';
    ctx.fillText(`${obj.shortLabel} OK`, obj.x, obj.y + 3);
    ctx.restore();
    return;
  }

  const baseColor =
    obj.kind === 'vidhana_core'
      ? available
        ? '#EF4444'
        : '#64748B'
      : obj.kind === 'ananya' || obj.kind === 'cell'
      ? '#10B981'
      : '#F59E0B';

  ctx.save();

  // Pulsing outer radar ring when available
  if (available) {
    ctx.beginPath();
    ctx.arc(obj.x, obj.y, obj.radius + 8 + pulse * 14, 0, Math.PI * 2);
    ctx.strokeStyle = baseColor;
    ctx.globalAlpha = 0.48 - pulse * 0.32;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Ground pad
  ctx.beginPath();
  ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
  ctx.fillStyle = available ? 'rgba(11, 16, 22, 0.88)' : 'rgba(15, 23, 42, 0.65)';
  ctx.fill();
  ctx.strokeStyle = baseColor;
  ctx.lineWidth = available ? 2.5 : 1.5;
  ctx.stroke();

  // Center rotating beacon diamond
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.rotate(nowSec * (available ? 1.5 : 0.3));
  ctx.fillStyle = baseColor;
  const s = obj.kind === 'vidhana_core' ? 14 : 9;
  ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
  ctx.restore();

  // Label banner
  const distToPlayer = Math.hypot(obj.x - sim.player.x, obj.y - sim.player.y);
  const inRange = available && distToPlayer <= 105 + obj.radius * 0.5;

  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  const labelText = !available
    ? `${obj.shortLabel} (LOCKED)`
    : inRange
    ? `[E] ${obj.shortLabel}`
    : obj.shortLabel;

  const tw = ctx.measureText(labelText).width + 14;
  drawRoundedRect(ctx, obj.x - tw * 0.5, obj.y - obj.radius - 26, tw, 20, 4);
  ctx.fillStyle = inRange ? baseColor : 'rgba(9, 13, 18, 0.88)';
  ctx.fill();
  ctx.strokeStyle = baseColor;
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = inRange ? '#061018' : '#F1F5F9';
  ctx.fillText(labelText, obj.x, obj.y - obj.radius - 12);
  ctx.restore();
}

function drawEnemyVisionAndBody(
  ctx: CanvasRenderingContext2D,
  e: EnemyState,
  nowSec: number,
  crimson: boolean
): void {
  ctx.save();

  // 1) Vision cone / telegraph indicator (only when not stunned)
  if (e.aiState !== 'stunned') {
    const isDanger = e.aiState === 'telegraph' || e.aiState === 'attack';
    const isChase = e.aiState === 'chase';

    // Vision cone arc (fast crisp layered fill, zero per-frame gradient allocation)
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.arc(e.x, e.y, e.visionRange, e.angle - e.visionHalfAngle, e.angle + e.visionHalfAngle);
    ctx.closePath();

    if (isDanger) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.24)';
    } else if (isChase) {
      ctx.fillStyle = 'rgba(245, 158, 11, 0.2)';
    } else {
      ctx.fillStyle = crimson ? 'rgba(239, 68, 68, 0.14)' : 'rgba(16, 185, 129, 0.16)';
    }
    ctx.fill();

    // Brighter near-cone inner glow
    ctx.beginPath();
    ctx.moveTo(e.x, e.y);
    ctx.arc(e.x, e.y, e.visionRange * 0.55, e.angle - e.visionHalfAngle, e.angle + e.visionHalfAngle);
    ctx.closePath();
    ctx.fillStyle = isDanger
      ? 'rgba(239, 68, 68, 0.18)'
      : isChase
      ? 'rgba(245, 158, 11, 0.14)'
      : 'rgba(16, 185, 129, 0.1)';
    ctx.fill();

    // Subtle cone edge rim
    ctx.beginPath();
    ctx.arc(e.x, e.y, e.visionRange, e.angle - e.visionHalfAngle, e.angle + e.visionHalfAngle);
    ctx.strokeStyle = isDanger
      ? 'rgba(248, 113, 113, 0.55)'
      : isChase
      ? 'rgba(251, 191, 36, 0.4)'
      : 'rgba(52, 211, 153, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Drone / Turret Laser Lock-on Sightline Telegraph
    if (e.aiState === 'telegraph' && (e.kind === 'drone' || e.kind === 'turret')) {
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.targetX, e.targetY);
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.92)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Target reticle ring
      ctx.beginPath();
      ctx.arc(e.targetX, e.targetY, 14 + Math.sin(nowSec * 28) * 3, 0, Math.PI * 2);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Enforcer Ground Shockwave Telegraph Ring
    if (e.aiState === 'telegraph' && e.kind === 'enforcer') {
      const fillRatio = clamp(1 - e.stateTimer / 0.56, 0, 1);
      ctx.beginPath();
      ctx.arc(e.x, e.y, 105, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(245, 158, 11, ${0.12 + fillRatio * 0.2})`;
      ctx.fill();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // 2) Enemy Body Silhouette
  ctx.translate(e.x, e.y);
  const bob = e.aiState === 'stunned' ? 0 : Math.sin(e.walkDist * 0.16) * 1.8;
  ctx.translate(0, bob);
  ctx.rotate(e.angle);

  // Drop shadow
  ctx.beginPath();
  ctx.arc(2, 4, e.radius + 1, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.fill();

  const flashed = e.hitFlash > 0;

  if (e.kind === 'turret') {
    // Pedestal octagon
    ctx.beginPath();
    ctx.arc(0, 0, e.radius, 0, Math.PI * 2);
    ctx.fillStyle = flashed ? '#FFFFFF' : '#1E293B';
    ctx.fill();
    ctx.strokeStyle = e.aiState === 'stunned' ? '#38BDF8' : '#64748B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Camera barrel
    ctx.fillStyle = flashed ? '#FFFFFF' : '#0F172A';
    ctx.fillRect(0, -6, 18, 12);
    ctx.fillStyle =
      e.aiState === 'stunned'
        ? '#38BDF8'
        : e.aiState === 'telegraph'
        ? '#EF4444'
        : '#10B981';
    ctx.beginPath();
    ctx.arc(14, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (e.kind === 'drone') {
    // Sleek quad-rotor frame
    ctx.strokeStyle = flashed ? '#FFFFFF' : '#94A3B8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-13, -13);
    ctx.lineTo(13, 13);
    ctx.moveTo(13, -13);
    ctx.lineTo(-13, 13);
    ctx.stroke();

    // 4 spinning rotor discs
    const rotAngles = [
      [-13, -13],
      [13, -13],
      [-13, 13],
      [13, 13],
    ];
    ctx.fillStyle = 'rgba(203, 213, 225, 0.25)';
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
    ctx.lineWidth = 1;
    for (const [rx, ry] of rotAngles) {
      ctx.beginPath();
      ctx.arc(rx, ry, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Core hull
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fillStyle = flashed ? '#FFFFFF' : '#1E293B';
    ctx.fill();
    ctx.strokeStyle = e.aiState === 'telegraph' || e.aiState === 'attack' ? '#EF4444' : '#F59E0B';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Glowing red sensor eye
    ctx.beginPath();
    ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = e.aiState === 'stunned' ? '#38BDF8' : '#EF4444';
    ctx.fill();
  } else if (e.kind === 'enforcer') {
    // Heavy armored torso
    ctx.beginPath();
    ctx.arc(0, 0, e.radius - 2, 0, Math.PI * 2);
    ctx.fillStyle = flashed ? '#FFFFFF' : '#292524';
    ctx.fill();
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Helmet
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fillStyle = '#0F172A';
    ctx.fill();

    // High-visibility Front Riot Shield Arc (teaches flanking visually!)
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 5, -1.15, 1.15);
    ctx.strokeStyle = e.aiState === 'stunned' ? '#38BDF8' : '#FBBF24';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.stroke();
  } else {
    // Patrol Guard
    ctx.beginPath();
    ctx.ellipse(-2, 0, 12, 16, 0, 0, Math.PI * 2);
    ctx.fillStyle = flashed ? '#FFFFFF' : '#334155';
    ctx.fill();
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cap / head
    ctx.beginPath();
    ctx.arc(2, 0, 8.5, 0, Math.PI * 2);
    ctx.fillStyle = flashed ? '#FFFFFF' : '#1E293B';
    ctx.fill();
    ctx.strokeStyle = e.aiState === 'chase' || e.aiState === 'telegraph' ? '#F59E0B' : '#94A3B8';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Stun baton / flashlight
    ctx.fillStyle = e.aiState === 'telegraph' ? '#EF4444' : '#FDE68A';
    ctx.fillRect(8, 5, 11, 3.5);
  }

  // Stunned spinning electric halo
  if (e.aiState === 'stunned') {
    ctx.rotate(-e.angle + nowSec * 5);
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, e.radius + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, sim: GameSimState, nowSec: number): void {
  const p = sim.player;

  // Dash afterimages
  for (let i = 0; i < sim.afterImages.length; i++) {
    const ai = sim.afterImages[i];
    if (!ai.active) continue;
    ctx.save();
    ctx.translate(ai.x, ai.y);
    ctx.rotate(ai.angle);
    ctx.globalAlpha = ai.alpha * 0.55;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(p.x, p.y);

  // Subtle diegetic Dash & EMP readiness ring right under Kavya
  const dashRatio = clamp(1 - p.dashCooldown / p.dashMaxCooldown, 0, 1);
  const empRatio = clamp(1 - p.empCooldown / p.empMaxCooldown, 0, 1);

  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, p.radius + 9, -Math.PI * 0.9, -Math.PI * 0.9 + Math.PI * 0.8 * dashRatio);
  ctx.strokeStyle = dashRatio >= 1 ? 'rgba(52, 211, 153, 0.72)' : 'rgba(52, 211, 153, 0.25)';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, p.radius + 9, Math.PI * 0.1, Math.PI * 0.1 + Math.PI * 0.8 * empRatio);
  ctx.strokeStyle = empRatio >= 1 ? 'rgba(56, 189, 248, 0.78)' : 'rgba(56, 189, 248, 0.25)';
  ctx.stroke();

  // Diegetic Objective Compass Arrow orbiting Kavya
  let targetX: number | null = null;
  let targetY: number | null = null;
  let arrowColor = '#F59E0B';

  if (sim.level.extraction && areAllObjectivesDone(sim)) {
    targetX = sim.level.extraction.x + sim.level.extraction.w * 0.5;
    targetY = sim.level.extraction.y + sim.level.extraction.h * 0.5;
    arrowColor = '#10B981';
  } else {
    let bestDist = Infinity;
    for (let i = 0; i < sim.objectives.length; i++) {
      const obj = sim.objectives[i];
      if (!isObjectiveAvailable(sim, obj)) continue;
      const d = Math.hypot(obj.x - p.x, obj.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        targetX = obj.x;
        targetY = obj.y;
        arrowColor = obj.kind === 'vidhana_core' ? '#EF4444' : '#F59E0B';
      }
    }
  }

  if (targetX !== null && targetY !== null && Math.hypot(targetX - p.x, targetY - p.y) > 95) {
    const dir = Math.atan2(targetY - p.y, targetX - p.x);
    ctx.save();
    ctx.rotate(dir);
    ctx.translate(p.radius + 22, 0);
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-4, -5);
    ctx.lineTo(-2, 0);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fillStyle = arrowColor;
    ctx.fill();
    ctx.restore();
  }

  // Blink gently during post-hit i-frames
  if (p.invulnTimer > 0 && Math.floor(nowSec * 18) % 2 === 0 && p.hitFlash <= 0) {
    ctx.globalAlpha = 0.5;
  }

  const walkBob = p.dashTimer > 0 ? 0 : Math.sin(p.walkDist * 0.14) * 1.6;
  ctx.translate(0, walkBob);
  ctx.rotate(p.angle);
  ctx.scale(p.scaleX, p.scaleY);

  // Drop shadow
  ctx.beginPath();
  ctx.arc(2, 4, p.radius, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fill();

  const flash = p.hitFlash > 0;

  // Kavya rain-jacket shoulders
  ctx.beginPath();
  ctx.ellipse(-2, 0, 12, 15.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = flash ? '#FFFFFF' : '#0F766E';
  ctx.fill();
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // EMP wrist deck (forward right)
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(7, 4, 8, 4.5);

  // Head + dark hair bun
  ctx.beginPath();
  ctx.arc(2, 0, 8.5, 0, Math.PI * 2);
  ctx.fillStyle = flash ? '#FFFFFF' : '#F1F5F9';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-2, 0, 7.5, Math.PI * 0.45, Math.PI * 1.55);
  ctx.fillStyle = '#0F172A';
  ctx.fill();

  ctx.restore();
}

function drawMinimap(
  ctx: CanvasRenderingContext2D,
  sim: GameSimState,
  viewW: number,
  viewH: number
): void {
  if (sim.mode !== 'playing' || viewW < 640) return;

  const mapW = 168;
  const mapH = Math.round((sim.level.height / sim.level.width) * mapW);
  const pad = 16;
  const ox = viewW - mapW - pad;
  const oy = viewH - mapH - pad;
  const sx = mapW / sim.level.width;
  const sy = mapH / sim.level.height;

  ctx.save();
  drawRoundedRect(ctx, ox - 4, oy - 4, mapW + 8, mapH + 8, 6);
  ctx.fillStyle = 'rgba(7, 11, 16, 0.84)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(51, 65, 85, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Walls
  ctx.fillStyle = '#253344';
  for (let i = 0; i < sim.level.walls.length; i++) {
    const w = sim.level.walls[i];
    ctx.fillRect(ox + w.x * sx, oy + w.y * sy, Math.max(1.5, w.w * sx), Math.max(1.5, w.h * sy));
  }

  // Extraction zone
  if (sim.level.extraction) {
    const ez = sim.level.extraction;
    ctx.fillStyle = areAllObjectivesDone(sim)
      ? 'rgba(16, 185, 129, 0.65)'
      : 'rgba(100, 116, 139, 0.35)';
    ctx.fillRect(ox + ez.x * sx, oy + ez.y * sy, ez.w * sx, ez.h * sy);
  }

  // Objectives
  for (let i = 0; i < sim.objectives.length; i++) {
    const o = sim.objectives[i];
    if (o.completed) continue;
    ctx.beginPath();
    ctx.arc(ox + o.x * sx, oy + o.y * sy, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = o.kind === 'vidhana_core' ? '#EF4444' : '#F59E0B';
    ctx.fill();
  }

  // Enemies
  for (let i = 0; i < sim.enemies.length; i++) {
    const e = sim.enemies[i];
    ctx.beginPath();
    ctx.arc(ox + e.x * sx, oy + e.y * sy, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = e.aiState === 'stunned' ? '#38BDF8' : '#EF4444';
    ctx.fill();
  }

  // Player dot
  ctx.beginPath();
  ctx.arc(ox + sim.player.x * sx, oy + sim.player.y * sy, 3.8, 0, Math.PI * 2);
  ctx.fillStyle = '#34D399';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

export function renderGameCanvas(
  ctx: CanvasRenderingContext2D,
  sim: GameSimState,
  viewW: number,
  viewH: number,
  nowSec: number
): void {
  const crimson = sim.crimsonProgress > 0;
  const level = sim.level;

  // Base dark monsoon asphalt fill
  ctx.fillStyle = crimson ? '#160A0D' : '#090D12';
  ctx.fillRect(0, 0, viewW, viewH);

  // Camera transform with decaying trauma^2 shake
  const shakeMag = sim.shakeTrauma * sim.shakeTrauma * 14;
  const shakeX = shakeMag > 0.2 ? Math.sin(nowSec * 67) * shakeMag : 0;
  const shakeY = shakeMag > 0.2 ? Math.cos(nowSec * 83) * shakeMag : 0;

  // Clamp camera smoothly inside world bounds if viewport is smaller than world
  const halfW = viewW * 0.5;
  const halfH = viewH * 0.5;
  const camX =
    level.width > viewW
      ? clamp(sim.cameraX, halfW - 24, level.width - halfW + 24)
      : level.width * 0.5;
  const camY =
    level.height > viewH
      ? clamp(sim.cameraY, halfH - 24, level.height - halfH + 24)
      : level.height * 0.5;

  const offsetX = Math.round(halfW - camX + shakeX);
  const offsetY = Math.round(halfH - camY + shakeY);

  ctx.save();
  ctx.translate(offsetX, offsetY);

  // 1) Wet Asphalt Arena Surface & Subtle Grid Tiles
  ctx.fillStyle = crimson ? '#1A0D10' : '#0E141B';
  ctx.fillRect(0, 0, level.width, level.height);

  ctx.strokeStyle = crimson ? 'rgba(239, 68, 68, 0.08)' : 'rgba(148, 163, 184, 0.06)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = 80; gx < level.width; gx += 80) {
    ctx.moveTo(gx, 36);
    ctx.lineTo(gx, level.height - 36);
  }
  for (let gy = 80; gy < level.height; gy += 80) {
    ctx.moveTo(36, gy);
    ctx.lineTo(level.width - 36, gy);
  }
  ctx.stroke();

  // 2) Warm Sodium-Amber BESCOM Streetlamp Pools (fast layered light circles)
  for (let i = 0; i < level.lamps.length; i++) {
    const lamp = level.lamps[i];
    const outerColor = crimson
      ? 'rgba(239, 68, 68, 0.07)'
      : lamp.wattage === 110
      ? 'rgba(245, 158, 11, 0.07)'
      : 'rgba(16, 185, 129, 0.05)';
    const innerColor = crimson
      ? 'rgba(239, 68, 68, 0.11)'
      : lamp.wattage === 110
      ? 'rgba(245, 158, 11, 0.1)'
      : 'rgba(16, 185, 129, 0.08)';

    ctx.fillStyle = outerColor;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = innerColor;
    ctx.beginPath();
    ctx.arc(lamp.x, lamp.y, lamp.radius * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3) Glowing Ground BESCOM Power Cables (visual wayfinding!)
  for (let i = 0; i < level.cables.length; i++) {
    const cable = level.cables[i];
    if (cable.points.length < 2) continue;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cable.points[0].x, cable.points[0].y);
    for (let j = 1; j < cable.points.length; j++) {
      ctx.lineTo(cable.points[j].x, cable.points[j].y);
    }
    const cColor = crimson
      ? '#EF4444'
      : cable.color === 'amber'
      ? '#F59E0B'
      : '#10B981';
    ctx.strokeStyle = cColor;
    ctx.globalAlpha = 0.25;
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.globalAlpha = 0.72;
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 12]);
    ctx.lineDashOffset = -nowSec * 36;
    ctx.stroke();
    ctx.restore();
  }

  // 4) Extraction Zone Pad
  if (level.extraction) {
    const ez = level.extraction;
    const ready = areAllObjectivesDone(sim);
    ctx.save();
    ctx.fillStyle = ready ? 'rgba(16, 185, 129, 0.18)' : 'rgba(51, 65, 85, 0.14)';
    ctx.fillRect(ez.x, ez.y, ez.w, ez.h);
    ctx.strokeStyle = ready ? '#10B981' : '#475569';
    ctx.lineWidth = ready ? 2.5 : 1.5;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(ez.x, ez.y, ez.w, ez.h);
    ctx.setLineDash([]);

    ctx.font = '700 11px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = ready ? '#34D399' : '#94A3B8';
    ctx.fillText(ez.label, ez.x + ez.w * 0.5, ez.y + ez.h * 0.5 - 4);
    ctx.font = '500 10px "IBM Plex Mono", monospace';
    ctx.fillText(
      ready ? 'EXTRACT NOW!' : 'COMPLETE OBJECTIVES',
      ez.x + ez.w * 0.5,
      ez.y + ez.h * 0.5 + 12
    );
    ctx.restore();
  }

  // 5) EMP Shockwave Rings
  for (let i = 0; i < sim.empWaves.length; i++) {
    const w = sim.empWaves[i];
    if (!w.active) continue;
    const alpha = clamp(w.life / w.maxLife, 0, 1);
    ctx.save();
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.strokeStyle = w.color;
    ctx.globalAlpha = alpha * 0.9;
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.fillStyle = w.color;
    ctx.globalAlpha = alpha * 0.12;
    ctx.fill();
    ctx.restore();
  }

  // 6) Walls & Cover Architecture
  for (let i = 0; i < level.walls.length; i++) {
    drawWall(ctx, level.walls[i], crimson);
  }

  // 7) Objectives
  for (let i = 0; i < sim.objectives.length; i++) {
    drawObjective(ctx, sim, sim.objectives[i], nowSec);
  }

  // 8) Enemies & Vision Cones
  for (let i = 0; i < sim.enemies.length; i++) {
    drawEnemyVisionAndBody(ctx, sim.enemies[i], nowSec, crimson);
  }

  // 9) Companion (Ananya in Stage 2)
  if (sim.companion.active) {
    const c = sim.companion;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(52, 211, 153, 0.18)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#34D399';
    ctx.fill();
    ctx.strokeStyle = '#064E3B';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = '700 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#A7F3D0';
    ctx.fillText('ANANYA', 0, -17);
    ctx.restore();
  }

  // 10) Player (Kavya)
  drawPlayer(ctx, sim, nowSec);

  // 11) Hostile Projectiles
  for (let i = 0; i < sim.projectiles.length; i++) {
    const proj = sim.projectiles[i];
    if (!proj.active) continue;
    ctx.save();
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.32)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(proj.x, proj.y, proj.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#FEF2F2';
    ctx.fill();
    ctx.restore();
  }

  // 12) Pooled Particles
  for (let i = 0; i < sim.particles.length; i++) {
    const pt = sim.particles[i];
    if (!pt.active) continue;
    const alpha = clamp(pt.life / pt.maxLife, 0, 1);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = pt.color;
    ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;

  // 13) Floating World Popups
  ctx.font = '700 12px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  for (let i = 0; i < sim.popups.length; i++) {
    const pop = sim.popups[i];
    if (!pop.active) continue;
    ctx.globalAlpha = clamp(pop.life / pop.maxLife, 0, 1);
    ctx.fillStyle = '#020617';
    ctx.fillText(pop.text, pop.x + 1, pop.y + 1);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
  }
  ctx.globalAlpha = 1;

  // 14) Monsoon Rain Streaks (world-space)
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < sim.rain.length; i++) {
    const r = sim.rain[i];
    ctx.moveTo(r.x, r.y);
    ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
  }
  ctx.stroke();

  ctx.restore();

  // 15) Screen-space subtle peripheral low-HP danger vignette (when HP === 1)
  if (sim.mode === 'playing' && sim.player.hp === 1) {
    const pulse = 0.22 + 0.1 * Math.sin(nowSec * 6);
    const vig = ctx.createRadialGradient(
      viewW * 0.5,
      viewH * 0.5,
      Math.min(viewW, viewH) * 0.34,
      viewW * 0.5,
      viewH * 0.5,
      Math.max(viewW, viewH) * 0.72
    );
    vig.addColorStop(0, 'rgba(220, 38, 38, 0)');
    vig.addColorStop(1, `rgba(220, 38, 38, ${pulse.toFixed(3)})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, viewW, viewH);
  }

  // 16) Screen-space Tactical Minimap
  drawMinimap(ctx, sim, viewW, viewH);
}

export function screenToWorld(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  sim: GameSimState
): { x: number; y: number } {
  const viewW = rect.width || 1;
  const viewH = rect.height || 1;
  const halfW = viewW * 0.5;
  const halfH = viewH * 0.5;
  const camX =
    sim.level.width > viewW
      ? clamp(sim.cameraX, halfW - 24, sim.level.width - halfW + 24)
      : sim.level.width * 0.5;
  const camY =
    sim.level.height > viewH
      ? clamp(sim.cameraY, halfH - 24, sim.level.height - halfH + 24)
      : sim.level.height * 0.5;

  const localX = clientX - rect.left;
  const localY = clientY - rect.top;
  return {
    x: localX - halfW + camX,
    y: localY - halfH + camY,
  };
}
