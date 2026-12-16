import { CONFIG } from './config.js';

export const PAINT_HELPERS = {
  drawSkyGradient(ctx, x, y, w, h, colors) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    colors.forEach((c, i) => grad.addColorStop(i / (colors.length - 1), c));
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  },

  drawWater(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, CONFIG.colors.water);
    grad.addColorStop(0.5, CONFIG.colors.waterHighlight);
    grad.addColorStop(1, CONFIG.colors.water);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = CONFIG.colors.waterHighlight;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 12; i++) {
      const wy = y + (i / 12) * h;
      ctx.beginPath();
      ctx.moveTo(x, wy);
      for (let xi = 0; xi <= w; xi += 20) {
        ctx.lineTo(x + xi + Math.sin(wy * 0.02 + xi * 0.01) * 8, wy + Math.cos(wy * 0.01) * 3);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  drawQuay(ctx, x, y, w) {
    const plankH = 24;
    const planks = 8;
    for (let i = 0; i < planks; i++) {
      const py = y + i * plankH;
      const grad = ctx.createLinearGradient(x, py, x, py + plankH);
      grad.addColorStop(0, CONFIG.colors.woodLight);
      grad.addColorStop(1, CONFIG.colors.wood);
      ctx.fillStyle = grad;
      ctx.fillRect(x, py, w, plankH - 2);

      ctx.strokeStyle = CONFIG.colors.woodDark;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, py + plankH - 2);
      ctx.lineTo(x + w, py + plankH - 2);
      ctx.stroke();

      for (let px = 40; px < w; px += 80) {
        ctx.fillStyle = CONFIG.colors.woodDark;
        ctx.beginPath();
        ctx.arc(x + px, py + plankH / 2, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawDistantHills(ctx, x, y, w, h) {
    ctx.fillStyle = '#1a1a2a';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let i = 0; i <= 10; i++) {
      const mx = x + (i / 10) * w;
      const my = y + h * (0.4 + Math.sin(i * 0.6) * 0.15);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  },

  drawLighthouse(ctx, x, y, variant, seed) {
    const rng = seededRandom(seed + 1000);

    ctx.fillStyle = CONFIG.colors.panelBg;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + 200);
    ctx.lineTo(x + 20, y + 200);
    ctx.lineTo(x + 12, y);
    ctx.lineTo(x - 12, y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.panelStroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const by = y + 30 + i * 30;
      ctx.strokeStyle = CONFIG.colors.panelStroke;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x - 18 + i % 2 * 2, by);
      ctx.lineTo(x + 18 - i % 2 * 2, by);
      ctx.stroke();
    }

    const lanternColor = variant === 1 ? '#ff6b6b' : CONFIG.colors.lanternGlow;
    ctx.fillStyle = lanternColor;
    ctx.beginPath();
    ctx.arc(x, y - 8, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 215, 106, 0.3)';
    ctx.beginPath();
    ctx.arc(x, y - 8, 28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.metal;
    ctx.fillRect(x - 24, y - 24, 48, 16);
    ctx.fillRect(x - 28, y - 28, 56, 4);
  },

  drawBoat(ctx, x, y, variant, seed) {
    const rng = seededRandom(seed + 2000);

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.beginPath();
    ctx.moveTo(x - 35, y + 10);
    ctx.bezierCurveTo(x - 35, y + 5, x + 35, y + 5, x + 35, y + 10);
    ctx.lineTo(x + 25, y + 22);
    ctx.lineTo(x - 25, y + 22);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    const sailColor = (variant === 1 && seed === 0) ? '#ff6b6b' : '#f5e8c8';
    ctx.fillStyle = sailColor;
    ctx.beginPath();
    ctx.moveTo(x, y - 50);
    ctx.lineTo(x - 20, y + 5);
    ctx.lineTo(x + 20, y + 5);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x - 3, y - 50, 6, 55);
  },

  drawRowboat(ctx, x, y, variant) {
    const rng = seededRandom(2500);

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.beginPath();
    ctx.moveTo(x - 25, y + 5);
    ctx.bezierCurveTo(x - 25, y, x + 25, y, x + 25, y + 5);
    ctx.lineTo(x + 15, y + 15);
    ctx.lineTo(x - 15, y + 15);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.woodDark;
    ctx.fillRect(x - 20, y - 10, 8, 15);
    ctx.fillRect(x + 12, y - 10, 8, 15);
  },

  drawCrates(ctx, x, y, variant) {
    const positions = [
      { x: 0, y: 0 },
      { x: 50, y: 0 },
      { x: 25, y: -45 },
    ];
    if (variant === 1) {
      positions.push({ x: -50, y: 0 });
    }

    positions.forEach((p, i) => {
      const cx = x + p.x;
      const cy = y + p.y;
      const rng = seededRandom(3000 + i);

      const shade = rng() > 0.5 ? CONFIG.colors.woodLight : CONFIG.colors.wood;
      ctx.fillStyle = shade;
      ctx.fillRect(cx - 20, cy - 20, 40, 40);

      ctx.strokeStyle = CONFIG.colors.woodDark;
      ctx.lineWidth = 2;
      ctx.strokeRect(cx - 20, cy - 20, 40, 40);

      ctx.strokeStyle = CONFIG.colors.rope;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy - 20);
      ctx.lineTo(cx - 15, cy - 30);
      ctx.moveTo(cx + 15, cy - 20);
      ctx.lineTo(cx + 15, cy - 30);
      ctx.moveTo(cx - 15, cy - 30);
      ctx.lineTo(cx + 15, cy - 30);
      ctx.stroke();
    });
  },

  drawBarrels(ctx, x, y, variant) {
    const count = variant === 1 ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const bx = x + (i % 2) * 50;
      const by = y + Math.floor(i / 2) * 45;
      const rng = seededRandom(5000 + i);

      const grad = ctx.createRadialGradient(bx, by, 0, bx - 5, by - 5, 18);
      grad.addColorStop(0, CONFIG.colors.woodLight);
      grad.addColorStop(1, CONFIG.colors.wood);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(bx, by, 18, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = CONFIG.colors.woodDark;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.strokeStyle = CONFIG.colors.metal;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx - 18, by - 15);
      ctx.lineTo(bx + 18, by - 15);
      ctx.moveTo(bx - 18, by + 15);
      ctx.lineTo(bx + 18, by + 15);
      ctx.stroke();
    }
  },

  drawNets(ctx, x, y, variant) {
    const rng = seededRandom(5500);

    ctx.strokeStyle = CONFIG.colors.rope;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.6;

    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        const nx = x + col * 30;
        const ny = y + row * 25;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + 30, ny);
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx, ny + 25);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  },

  drawLanterns(ctx, x, y, variant) {
    for (let i = 0; i < 3; i++) {
      const lx = x + i * 35;
      const ly = y;
      const rng = seededRandom(7000 + i);

      ctx.fillStyle = CONFIG.colors.metal;
      ctx.fillRect(lx - 6, ly - 40, 12, 40);

      const glassColor = (variant === 1 && i === 1) ? '#ff6b6b' : CONFIG.colors.windowGlow;
      ctx.fillStyle = glassColor;
      ctx.beginPath();
      ctx.roundRect(lx - 10, ly - 55, 20, 20, 4);
      ctx.fill();

      ctx.fillStyle = 'rgba(255, 215, 106, 0.4)';
      ctx.beginPath();
      ctx.arc(lx, ly - 45, 18, 0, Math.PI * 2);
      ctx.fill();

      const patternFlip = variant === 1 && i === 0;
      ctx.strokeStyle = CONFIG.colors.metal;
      ctx.lineWidth = 1;
      for (let r = 0; r < 3; r++) {
        const ry = ly - 50 + r * 7;
        ctx.beginPath();
        if (patternFlip) {
          ctx.moveTo(lx + 8, ry);
          ctx.lineTo(lx - 8, ry);
        } else {
          ctx.moveTo(lx - 8, ry);
          ctx.lineTo(lx + 8, ry);
        }
        ctx.stroke();
      }
    }
  },

  drawGulls(ctx, x, y, variant, seed) {
    const count = variant === 1 && seed === 0 ? 0 : 2;
    for (let i = 0; i < count; i++) {
      const rng = seededRandom(9000 + seed + i);
      const gx = x + i * 25 + rng() * 15 - 7;
      const gy = y + rng() * 10 - 5;

      ctx.strokeStyle = '#c8c8d0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx - 12, gy);
      ctx.quadraticCurveTo(gx - 6, gy - 8, gx, gy);
      ctx.quadraticCurveTo(gx + 6, gy - 8, gx + 12, gy);
      ctx.stroke();
    }
  },

  drawMooringPosts(ctx, x, y, variant) {
    const count = variant === 1 ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const px = x + i * 40;
      const py = y;

      const grad = ctx.createLinearGradient(px - 8, py, px + 8, py);
      grad.addColorStop(0, CONFIG.colors.wood);
      grad.addColorStop(1, CONFIG.colors.woodDark);
      ctx.fillStyle = grad;
      ctx.fillRect(px - 8, py - 60, 16, 60);

      ctx.fillStyle = CONFIG.colors.metal;
      ctx.beginPath();
      ctx.arc(px, py - 60, 10, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = CONFIG.colors.rope;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + 10, py - 55);
      ctx.quadraticCurveTo(px + 30, py - 40, px + 40, py - 20);
      ctx.stroke();
    }
  },

  drawHarborDetails(ctx, x, y, w, h, variant) {
    const rng = seededRandom(9900);
    ctx.strokeStyle = CONFIG.colors.rope;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4;
    for (let i = 0; i < 5; i++) {
      const px = x + 50 + rng() * (w - 100);
      const py = y + h * 0.6 + rng() * (h * 0.3);
      ctx.beginPath();
      ctx.arc(px, py, 3 + rng() * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  drawCobblestones(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, '#1a1620');
    grad.addColorStop(1, '#100d18');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#2a2438';
    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 20; col++) {
        const cx = x + col * 30 + (row % 2) * 15;
        const cy = y + row * 22;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 14 + Math.sin(cx * 0.1) * 2, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawStalls(ctx, x, y, variant) {
    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x, y, 220, 200);

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, 220, 200);

    for (let i = 0; i < 4; i++) {
      const sx = x + 15 + i * 50;
      ctx.fillStyle = CONFIG.colors.woodDark;
      ctx.fillRect(sx, y + 160, 30, 40);
    }

    const rng = seededRandom(3500);
    for (let i = 0; i < 3; i++) {
      const ix = x + 30 + i * 60;
      const iy = y + 40;
      ctx.fillStyle = CONFIG.colors.sign;
      ctx.beginPath();
      ctx.ellipse(ix, iy, 12, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawAwnings(ctx, x, y, variant, seed) {
    const flip = variant === 1 && seed === 0;
    ctx.fillStyle = '#2a1a3a';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 220, y);
    ctx.lineTo(x + 220, y + 30);
    ctx.lineTo(x, y + 30);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#4a3a5a';
    ctx.lineWidth = 2;
    for (let i = 0; i < 11; i++) {
      const sx = x + i * 20;
      ctx.beginPath();
      if (flip) {
        ctx.moveTo(sx + 10, y);
        ctx.lineTo(sx, y + 30);
      } else {
        ctx.moveTo(sx, y);
        ctx.lineTo(sx + 10, y + 30);
      }
      ctx.stroke();
    }

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x - 5, y + 30, 10, 80);
    ctx.fillRect(x + 215, y + 30, 10, 80);
  },

  drawPaperLanterns(ctx, x, y, variant) {
    for (let i = 0; i < 4; i++) {
      const lx = x + (i % 2) * 60;
      const ly = y + Math.floor(i / 2) * 50;
      const rng = seededRandom(11000 + i);

      const color = (variant === 1 && i === 0) ? '#00ffff' : CONFIG.colors.lanternGlow;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = CONFIG.colors.sign;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 16, 22, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 215, 106, 0.5)';
      ctx.beginPath();
      ctx.arc(lx, ly, 10, 0, Math.PI * 2);
      ctx.fill();
    }

    if (variant === 1) {
      const lx = x + 140;
      const ly = y + 100;
      ctx.fillStyle = CONFIG.colors.lanternGlow;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 16, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CONFIG.colors.sign;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  },

  drawHangingSigns(ctx, x, y, variant, seed) {
    const show = !(variant === 1 && seed === 1);
    if (!show) return;

    ctx.fillStyle = CONFIG.colors.sign;
    ctx.beginPath();
    ctx.roundRect(x - 50, y - 20, 100, 40, 4);
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.metal;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.signText;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(seed === 0 ? 'TEA' : 'SILK', x, y);

    ctx.strokeStyle = CONFIG.colors.rope;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - 20);
    ctx.lineTo(x, y - 50);
    ctx.stroke();
  },

  drawCat(ctx, x, y, variant) {
    const catColor = variant === 1 ? '#c8a888' : CONFIG.colors.cat;

    ctx.fillStyle = catColor;
    ctx.beginPath();
    ctx.ellipse(x, y, 20, 14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x - 22, y - 10, 10, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2a2018';
    ctx.beginPath();
    ctx.ellipse(x - 26, y - 12, 3, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x - 18, y - 12, 3, 3, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - 30, y - 18);
    ctx.lineTo(x - 35, y - 25);
    ctx.moveTo(x - 14, y - 18);
    ctx.lineTo(x - 10, y - 25);
    ctx.strokeStyle = catColor;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(x + 18, y, 6, 14, -0.5, 0, Math.PI * 2);
    ctx.fill();
  },

  drawStallItems(ctx, x, y, variant, seed) {
    const items = [
      { x: 0, y: 0, color: '#c86a6a' },
      { x: 50, y: -10, color: '#6ac88a' },
      { x: 25, y: 40, color: '#c8c86a' },
    ];
    const count = variant === 1 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const it = items[i];
      ctx.fillStyle = it.color;
      ctx.beginPath();
      ctx.ellipse(x + it.x, y + it.y, 14, 10, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawPottedPlants(ctx, x, y, variant, seed) {
    const count = (variant === 1 && seed === 2) ? 4 : 3;
    for (let i = 0; i < count; i++) {
      const px = x + (i % 2) * 50;
      const py = y + Math.floor(i / 2) * 50;
      const rng = seededRandom(13000 + seed * 100 + i);

      ctx.fillStyle = CONFIG.colors.wood;
      ctx.beginPath();
      ctx.moveTo(px - 18, py + 20);
      ctx.lineTo(px + 18, py + 20);
      ctx.lineTo(px + 14, py);
      ctx.lineTo(px - 14, py);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = CONFIG.colors.woodDark;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = CONFIG.colors.plant;
      for (let l = 0; l < 5; l++) {
        const lx = px + rng() * 20 - 10;
        const ly = py - 5 - l * 12 - rng() * 8;
        ctx.beginPath();
        ctx.ellipse(lx, ly, 6 + rng() * 4, 4 + rng() * 3, rng() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }

      if (rng() > 0.7) {
        ctx.fillStyle = CONFIG.colors.flower;
        ctx.beginPath();
        ctx.arc(px + rng() * 15 - 7, py - 25 - rng() * 10, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  },

  drawMarketDetails(ctx, x, y, w, h, variant) {
    const rng = seededRandom(9910);
    ctx.fillStyle = 'rgba(255, 215, 106, 0.15)';
    for (let i = 0; i < 8; i++) {
      const lx = x + 50 + rng() * (w - 100);
      const ly = y + 100 + rng() * (h - 200);
      ctx.beginPath();
      ctx.arc(lx, ly, 4 + rng() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawMountains(ctx, x, y, w, h) {
    ctx.fillStyle = '#1a2a3a';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let i = 0; i <= 8; i++) {
      const mx = x + (i / 8) * w;
      const my = y + h * (0.3 + Math.sin(i * 0.8) * 0.2);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#152030';
    ctx.beginPath();
    ctx.moveTo(x, y + h);
    for (let i = 0; i <= 8; i++) {
      const mx = x + (i / 8) * w;
      const my = y + h * (0.5 + Math.sin(i * 0.8 + 1) * 0.15);
      ctx.lineTo(mx, my);
    }
    ctx.lineTo(x + w, y + h);
    ctx.closePath();
    ctx.fill();
  },

  drawStars(ctx, x, y, w, h) {
    const rng = seededRandom(8000);
    ctx.fillStyle = '#c8c8d8';
    for (let i = 0; i < 60; i++) {
      const sx = x + rng() * w;
      const sy = y + rng() * h;
      const size = 0.5 + rng() * 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, size, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawSnowGround(ctx, x, y, w, h) {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, CONFIG.colors.snow);
    grad.addColorStop(1, '#d8d8e8');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);

    const rng = seededRandom(8500);
    ctx.fillStyle = 'rgba(200, 200, 230, 0.5)';
    for (let i = 0; i < 50; i++) {
      const sx = x + rng() * w;
      const sy = y + rng() * h;
      ctx.beginPath();
      ctx.arc(sx, sy, rng() * 3 + 1, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawCabin(ctx, x, y, variant) {
    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x - 80, y, 160, 120);

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 80, y, 160, 120);

    const roofGrad = ctx.createLinearGradient(x - 100, y, x - 100, y - 60);
    roofGrad.addColorStop(0, CONFIG.colors.snow);
    roofGrad.addColorStop(1, '#c8c8d8');
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(x - 100, y);
    ctx.lineTo(x, y - 60);
    ctx.lineTo(x + 100, y);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 100, y);
    ctx.lineTo(x, y - 60);
    ctx.lineTo(x + 100, y);
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.windowGlow;
    ctx.fillRect(x - 60, y + 20, 40, 40);
    ctx.fillRect(x + 20, y + 20, 40, 40);

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 60, y + 20, 40, 40);
    ctx.strokeRect(x + 20, y + 20, 40, 40);

    ctx.fillStyle = CONFIG.colors.woodDark;
    ctx.fillRect(x - 10, y + 60, 20, 60);
  },

  drawPineTrees(ctx, x, y, variant, seed) {
    const show = !(variant === 1 && seed === 1);
    if (!show) return;

    const rng = seededRandom(15000 + seed);
    const count = 1 + Math.floor(rng() * 2);
    for (let t = 0; t < count; t++) {
      const tx = x + t * 30 - 15;
      const ty = y + rng() * 20;

      ctx.fillStyle = CONFIG.colors.wood;
      ctx.fillRect(tx - 6, ty + 60, 12, 40);

      const treeGrad = ctx.createLinearGradient(tx, ty, tx, ty + 80);
      treeGrad.addColorStop(0, CONFIG.colors.foliage);
      treeGrad.addColorStop(1, CONFIG.colors.foliageLight);
      ctx.fillStyle = treeGrad;

      for (let layer = 0; layer < 4; layer++) {
        const ly = ty + layer * 20;
        const lw = 50 - layer * 10;
        ctx.beginPath();
        ctx.moveTo(tx, ly - 15);
        ctx.lineTo(tx - lw / 2, ly + 15);
        ctx.lineTo(tx + lw / 2, ly + 15);
        ctx.closePath();
        ctx.fill();
      }

      ctx.fillStyle = CONFIG.colors.snow;
      for (let layer = 0; layer < 4; layer++) {
        const ly = ty + layer * 20;
        const lw = 50 - layer * 10;
        ctx.beginPath();
        ctx.moveTo(tx, ly - 15);
        ctx.lineTo(tx - lw / 2, ly + 15);
        ctx.lineTo(tx + lw / 2, ly + 15);
        ctx.closePath();
        ctx.strokeStyle = 'rgba(240, 240, 248, 0.6)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  },

  drawWoodpile(ctx, x, y, variant) {
    const logs = variant === 1 ? 8 : 7;
    for (let i = 0; i < logs; i++) {
      const row = Math.floor(i / 2);
      const col = i % 2;
      const lx = x + col * 35;
      const ly = y + row * 22;

      const grad = ctx.createRadialGradient(lx - 5, ly - 5, 0, lx, ly, 15);
      grad.addColorStop(0, CONFIG.colors.woodLight);
      grad.addColorStop(1, CONFIG.colors.wood);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(lx, ly, 15, 10, col * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = CONFIG.colors.woodDark;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  },

  drawSled(ctx, x, y, variant) {
    const flip = variant === 1;
    const dir = flip ? -1 : 1;

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.beginPath();
    ctx.moveTo(x - 40 * dir, y + 10);
    ctx.lineTo(x + 40 * dir, y + 10);
    ctx.lineTo(x + 30 * dir, y - 5);
    ctx.lineTo(x - 30 * dir, y - 5);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = CONFIG.colors.metal;
    ctx.beginPath();
    ctx.moveTo(x - 38 * dir, y + 10);
    ctx.lineTo(x - 45 * dir, y - 15);
    ctx.lineTo(x - 43 * dir, y - 15);
    ctx.lineTo(x - 36 * dir, y + 10);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x + 38 * dir, y + 10);
    ctx.lineTo(x + 45 * dir, y - 15);
    ctx.lineTo(x + 43 * dir, y - 15);
    ctx.lineTo(x + 36 * dir, y + 10);
    ctx.fill();

    ctx.strokeStyle = CONFIG.colors.rope;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x - 45 * dir, y - 15);
    ctx.lineTo(x - 60 * dir, y - 30);
    ctx.stroke();
  },

  drawSmoke(ctx, x, y, variant) {
    const smokeColor = variant === 1 ? '#8888aa' : '#a8a8b8';
    const rng = seededRandom(9000);
    for (let i = 0; i < 4; i++) {
      const sx = x + rng() * 30 - 15;
      const sy = y - i * 30 - rng() * 20;
      const alpha = 0.4 - i * 0.08;
      ctx.fillStyle = smokeColor.replace(')', `, ${alpha})`).replace('rgb', 'rgba');
      ctx.beginPath();
      ctx.arc(sx, sy, 15 + i * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawDeer(ctx, x, y, variant) {
    const deerColor = variant === 1 ? '#8a6a5a' : '#6a5a4a';

    ctx.fillStyle = deerColor;
    ctx.beginPath();
    ctx.ellipse(x, y, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x - 28, y - 8, 12, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2a2018';
    ctx.beginPath();
    ctx.arc(x - 34, y - 10, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = deerColor;
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 16);
    ctx.lineTo(x - 35, y - 30);
    ctx.lineTo(x - 22, y - 25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x - 20, y - 16);
    ctx.lineTo(x - 14, y - 32);
    ctx.lineTo(x - 8, y - 25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(x + 18, y, 6, 14, -0.5, 0, Math.PI * 2);
    ctx.fill();
  },

  drawBirds(ctx, x, y, variant) {
    if (variant === 1) return;
    const rng = seededRandom(9500);
    for (let i = 0; i < 3; i++) {
      const bx = x + i * 20 - 10;
      const by = y + rng() * 10 - 5;
      ctx.strokeStyle = '#8a8a9a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(bx - 8, by);
      ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
      ctx.quadraticCurveTo(bx + 4, by - 5, bx + 8, by);
      ctx.stroke();
    }
  },

  drawCabinDetails(ctx, x, y, w, h, variant) {
    const rng = seededRandom(9920);
    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    for (let i = 0; i < 6; i++) {
      const lx = x + 100 + rng() * (w - 200);
      const ly = y + h * 0.7 + rng() * (h * 0.2);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + rng() * 20 - 10, ly + 10 + rng() * 15);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  },

  drawGreenhouseFrame(ctx, x, y, w, h) {
    ctx.strokeStyle = CONFIG.colors.metal;
    ctx.lineWidth = 4;
    ctx.strokeRect(x, y, w, h);

    for (let i = 1; i < 6; i++) {
      const fx = x + (i / 6) * w;
      ctx.beginPath();
      ctx.moveTo(fx, y);
      ctx.lineTo(fx, y + h);
      ctx.stroke();
    }

    for (let i = 1; i < 4; i++) {
      const fy = y + (i / 4) * h;
      ctx.beginPath();
      ctx.moveTo(x, fy);
      ctx.lineTo(x + w, fy);
      ctx.stroke();
    }

    const roofGrad = ctx.createLinearGradient(x, y, x, y - 40);
    roofGrad.addColorStop(0, CONFIG.colors.glassEdge);
    roofGrad.addColorStop(1, CONFIG.colors.metal);
    ctx.fillStyle = roofGrad;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + w / 2, y - 40);
    ctx.lineTo(x + w + 10, y);
    ctx.closePath();
    ctx.fill();
  },

  drawGlassPanes(ctx, x, y, w, h, variant) {
    const paneW = w / 6;
    const paneH = h / 4;
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 6; col++) {
        const px = x + col * paneW + 2;
        const py = y + row * paneH + 2;
        const pw = paneW - 4;
        const ph = paneH - 4;

        const missing = variant === 1 && row === 1 && col === 3;
        if (missing) {
          ctx.fillStyle = 'rgba(50, 60, 70, 0.5)';
        } else {
          ctx.fillStyle = CONFIG.colors.glass;
        }
        ctx.fillRect(px, py, pw, ph);

        ctx.strokeStyle = CONFIG.colors.glassEdge;
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, pw, ph);
      }
    }
  },

  drawWateringCan(ctx, x, y, variant) {
    const canColor = variant === 1 ? '#6aa8c8' : '#c88a6a';

    ctx.fillStyle = canColor;
    ctx.beginPath();
    ctx.roundRect(x - 18, y - 10, 36, 40, 6);
    ctx.fill();

    ctx.strokeStyle = '#4a3a30';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x - 22, y + 10, 10, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 18, y - 5);
    ctx.quadraticCurveTo(x + 35, y - 5, x + 35, y + 15);
    ctx.stroke();

    const rng = seededRandom(9800);
    ctx.fillStyle = 'rgba(100, 180, 220, 0.6)';
    for (let i = 0; i < 6; i++) {
      const dx = x + 35 + rng() * 6 - 3;
      const dy = y + 15 + i * 5 + rng() * 5;
      ctx.beginPath();
      ctx.arc(dx, dy, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawBench(ctx, x, y, variant) {
    const flip = variant === 1;

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x - 60, y, 120, 12);

    ctx.strokeStyle = CONFIG.colors.woodDark;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 60, y, 120, 12);

    for (let i = 0; i < 6; i++) {
      const sx = x - 50 + i * 20;
      const pattern = flip ? (i % 2 === 0) : (i % 2 === 1);
      if (pattern) {
        ctx.fillStyle = CONFIG.colors.woodLight;
      } else {
        ctx.fillStyle = CONFIG.colors.woodDark;
      }
      ctx.fillRect(sx, y - 2, 10, 24);
    }

    ctx.fillStyle = CONFIG.colors.wood;
    ctx.fillRect(x - 55, y + 12, 10, 30);
    ctx.fillRect(x + 45, y + 12, 10, 30);
  },

  drawButterflies(ctx, x, y, variant, seed) {
    const count = (variant === 1 && seed === 1) ? 2 : 1;
    const rng = seededRandom(9600 + seed);
    for (let i = 0; i < count; i++) {
      const bx = x + rng() * 60 - 30;
      const by = y + rng() * 40 - 20;

      const color = (variant === 1 && seed === 0) ? '#ff6b9d' : CONFIG.colors.butterfly;

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(bx - 8, by - 4, 6, 10, -0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 8, by - 4, 6, 10, 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx - 6, by + 6, 5, 8, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(bx + 6, by + 6, 5, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#2a2018';
      ctx.beginPath();
      ctx.ellipse(bx, by, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawFlowers(ctx, x, y, variant, seed) {
    const show = !(variant === 1 && seed === 1);
    if (!show) return;

    const rng = seededRandom(9700 + seed);
    for (let i = 0; i < 4; i++) {
      const fx = x + (i % 2) * 30 - 15;
      const fy = y + Math.floor(i / 2) * 30;

      ctx.fillStyle = CONFIG.colors.plant;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 10);
      ctx.lineTo(fx, fy - 20);
      ctx.strokeStyle = CONFIG.colors.plant;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = CONFIG.colors.flower;
      for (let p = 0; p < 5; p++) {
        const ang = (p / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(fx + Math.cos(ang) * 8, fy - 20 + Math.sin(ang) * 8, 6, 4, ang, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = CONFIG.colors.butterfly;
      ctx.beginPath();
      ctx.arc(fx, fy - 20, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawGreenhouseDetails(ctx, x, y, w, h, variant) {
    const rng = seededRandom(9930);
    ctx.fillStyle = CONFIG.colors.plant;
    for (let i = 0; i < 10; i++) {
      const lx = x + 60 + rng() * (w - 120);
      const ly = y + 60 + rng() * (h - 120);
      ctx.beginPath();
      ctx.arc(lx, ly, 3 + rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  drawMarkerRing(ctx, x, y, progress, color = CONFIG.colors.markerRing) {
    const outerR = CONFIG.geometry.markerOuterRadius;
    const pulse = Math.sin(progress * Math.PI * 2) * 4;

    ctx.strokeStyle = color;
    ctx.lineWidth = CONFIG.geometry.markerRingWidth;
    ctx.beginPath();
    ctx.arc(x, y, outerR + pulse, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = CONFIG.colors.markerGlow;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.4 + 0.3 * Math.sin(progress * Math.PI * 4);
    ctx.beginPath();
    ctx.arc(x, y, outerR + pulse + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },

  drawCrosshair(ctx, x, y, color = CONFIG.colors.crosshair) {
    const { crosshairSize, crosshairGap, crosshairWidth } = CONFIG.geometry;
    ctx.strokeStyle = color;
    ctx.lineWidth = crosshairWidth;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(x - crosshairSize, y);
    ctx.lineTo(x - crosshairGap, y);
    ctx.moveTo(x + crosshairGap, y);
    ctx.lineTo(x + crosshairSize, y);
    ctx.moveTo(x, y - crosshairSize);
    ctx.lineTo(x, y - crosshairGap);
    ctx.moveTo(x, y + crosshairGap);
    ctx.lineTo(x, y + crosshairSize);
    ctx.stroke();
  },

  drawXRipple(ctx, x, y, progress) {
    const maxR = 30;
    const r = progress * maxR;
    const alpha = 1 - progress;
    ctx.strokeStyle = `rgba(255, 68, 68, ${alpha})`;
    ctx.lineWidth = 3 * (1 - progress * 0.5);
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(x - r, y - r);
    ctx.lineTo(x + r, y + r);
    ctx.moveTo(x + r, y - r);
    ctx.lineTo(x - r, y + r);
    ctx.stroke();
  },

  drawHintPulse(ctx, x, y, progress) {
    const maxR = 40;
    const r = maxR * (1 - Math.abs(progress - 0.5) * 2);
    const alpha = 0.6 * (1 - Math.abs(progress - 0.5) * 2);
    ctx.strokeStyle = `rgba(0, 255, 255, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  },

  drawMagnifier(ctx, mx, my, canvas, panel) {
    const { magnifierScale, magnifierRadius } = CONFIG.timing;
    const { x, y, w, h } = panel;

    if (mx < x || mx > x + w || my < y || my > y + h) return;

    ctx.save();
    ctx.beginPath();
    ctx.arc(mx, my, magnifierRadius, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(mx, my);
    ctx.scale(magnifierScale, magnifierScale);
    ctx.translate(-mx, -my);

    ctx.drawImage(canvas, x, y, w, h, x, y, w, h);

    ctx.restore();

    ctx.strokeStyle = CONFIG.colors.loupeBtn;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mx, my, magnifierRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(mx, my, magnifierRadius + 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  },

  drawPanelFrame(ctx, x, y, w, h) {
    ctx.fillStyle = CONFIG.colors.panelBg;
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = CONFIG.colors.panelStroke;
    ctx.lineWidth = 3;
    ctx.strokeRect(x, y, w, h);

    ctx.strokeStyle = 'rgba(255, 215, 106, 0.3)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  },
};

function seededRandom(seed) {
  let s = seed >>> 0;
  return function() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
    const radius = { tl: r, tr: r, br: r, bl: r };
    this.beginPath();
    this.moveTo(x + radius.tl, y);
    this.lineTo(x + w - radius.tr, y);
    this.quadraticCurveTo(x + w, y, x + w, y + radius.tr);
    this.lineTo(x + w, y + h - radius.br);
    this.quadraticCurveTo(x + w, y + h, x + w - radius.br, y + h);
    this.lineTo(x + radius.bl, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - radius.bl);
    this.lineTo(x, y + radius.tl);
    this.quadraticCurveTo(x, y, x + radius.tl, y);
    this.closePath();
    return this;
  };
}

export default PAINT_HELPERS;