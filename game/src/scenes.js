import { CONFIG } from './config.js';

export const SCENES = {
  harbour: {
    name: 'Harbour at Dawn',
    differences: [
      { cx: 120, cy: 180, r: 22, kind: 'color', desc: 'Lighthouse lantern color' },
      { cx: 340, cy: 140, r: 18, kind: 'missing', desc: 'Gull removed' },
      { cx: 480, cy: 320, r: 20, kind: 'added', desc: 'Extra crate' },
      { cx: 200, cy: 420, r: 16, kind: 'flip', desc: 'Lantern pattern flipped' },
      { cx: 520, cy: 200, r: 18, kind: 'color', desc: 'Boat sail color' },
      { cx: 160, cy: 500, r: 16, kind: 'missing', desc: 'Mooring post missing' },
      { cx: 380, cy: 460, r: 20, kind: 'added', desc: 'Extra barrel' },
    ],
    paint(ctx, variant, helpers, origin) {
      const { panel } = CONFIG;
      const px = origin.x;
      const py = origin.y;
      const pw = panel.left.w;
      const ph = panel.left.h;

      helpers.drawSkyGradient(ctx, px, py, pw, ph, CONFIG.colors.skyDawn);

      helpers.drawDistantHills(ctx, px, py + ph * 0.3, pw, ph * 0.25);

      helpers.drawWater(ctx, px, py + ph * 0.55, pw, ph * 0.45);

      helpers.drawQuay(ctx, px, py + ph * 0.55, pw);

      helpers.drawLighthouse(ctx, px + 100, py + 120, variant, 0);

      helpers.drawBoat(ctx, px + 420, py + 150, variant, 0);
      helpers.drawBoat(ctx, px + 520, py + 280, variant, 1);
      helpers.drawRowboat(ctx, px + 300, py + 380, variant);

      helpers.drawCrates(ctx, px + 60, py + 380, variant);
      helpers.drawBarrels(ctx, px + 340, py + 420, variant);
      helpers.drawNets(ctx, px + 460, py + 480, variant);

      helpers.drawLanterns(ctx, px + 140, py + 460, variant);
      helpers.drawLanterns(ctx, px + 480, py + 460, variant);

      helpers.drawGulls(ctx, px + 340, py + 140, variant, 0);
      helpers.drawGulls(ctx, px + 200, py + 100, variant, 1);
      helpers.drawGulls(ctx, px + 500, py + 80, variant, 2);

      helpers.drawMooringPosts(ctx, px + 160, py + 480, variant);

      helpers.drawHarborDetails(ctx, px, py, pw, ph, variant);
    },
  },

  market: {
    name: 'Night Market Lane',
    differences: [
      { cx: 150, cy: 200, r: 20, kind: 'color', desc: 'Lantern color changed' },
      { cx: 420, cy: 160, r: 18, kind: 'missing', desc: 'Hanging sign missing' },
      { cx: 500, cy: 340, r: 22, kind: 'added', desc: 'Extra lantern added' },
      { cx: 280, cy: 420, r: 20, kind: 'flip', desc: 'Awning stripe flipped' },
      { cx: 180, cy: 480, r: 18, kind: 'color', desc: 'Cat color changed' },
      { cx: 360, cy: 280, r: 16, kind: 'missing', desc: 'Stall item missing' },
      { cx: 540, cy: 400, r: 20, kind: 'added', desc: 'Extra potted plant' },
    ],
    paint(ctx, variant, helpers, origin) {
      const { panel } = CONFIG;
      const px = origin.x;
      const py = origin.y;
      const pw = panel.left.w;
      const ph = panel.left.h;

      helpers.drawSkyGradient(ctx, px, py, pw, ph, CONFIG.colors.skyNight);

      helpers.drawCobblestones(ctx, px, py + ph * 0.7, pw, ph * 0.3);

      helpers.drawStalls(ctx, px + 40, py + 120, variant);
      helpers.drawStalls(ctx, px + 340, py + 120, variant);

      helpers.drawAwnings(ctx, px + 40, py + 80, variant, 0);
      helpers.drawAwnings(ctx, px + 340, py + 80, variant, 1);

      helpers.drawPaperLanterns(ctx, px + 100, py + 100, variant);
      helpers.drawPaperLanterns(ctx, px + 400, py + 100, variant);
      helpers.drawPaperLanterns(ctx, px + 520, py + 300, variant);

      helpers.drawHangingSigns(ctx, px + 120, py + 160, variant, 0);
      helpers.drawHangingSigns(ctx, px + 420, py + 160, variant, 1);

      helpers.drawCat(ctx, px + 180, py + 460, variant);

      helpers.drawStallItems(ctx, px + 80, py + 320, variant, 0);
      helpers.drawStallItems(ctx, px + 380, py + 320, variant, 1);

      helpers.drawPottedPlants(ctx, px + 460, py + 420, variant, 2);

      helpers.drawMarketDetails(ctx, px, py, pw, ph, variant);
    },
  },

  cabin: {
    name: 'Mountain Cabin',
    differences: [
      { cx: 140, cy: 180, r: 22, kind: 'color', desc: 'Smoke color changed' },
      { cx: 380, cy: 120, r: 18, kind: 'missing', desc: 'Bird missing' },
      { cx: 500, cy: 280, r: 20, kind: 'added', desc: 'Extra log on woodpile' },
      { cx: 200, cy: 380, r: 24, kind: 'flip', desc: 'Sled orientation flipped' },
      { cx: 160, cy: 480, r: 20, kind: 'color', desc: 'Deer color changed' },
      { cx: 440, cy: 200, r: 16, kind: 'missing', desc: 'Pine tree missing' },
      { cx: 300, cy: 420, r: 22, kind: 'added', desc: 'Extra snow drift' },
    ],
    paint(ctx, variant, helpers, origin) {
      const { panel } = CONFIG;
      const px = origin.x;
      const py = origin.y;
      const pw = panel.left.w;
      const ph = panel.left.h;

      helpers.drawSkyGradient(ctx, px, py, pw, ph, CONFIG.colors.skyMountain);

      helpers.drawStars(ctx, px, py, pw, ph * 0.4);

      helpers.drawMountains(ctx, px, py + ph * 0.3, pw, ph * 0.4);

      helpers.drawSnowGround(ctx, px, py + ph * 0.65, pw, ph * 0.35);

      helpers.drawCabin(ctx, px + 220, py + 200, variant);

      helpers.drawPineTrees(ctx, px + 60, py + 300, variant, 0);
      helpers.drawPineTrees(ctx, px + 440, py + 280, variant, 1);
      helpers.drawPineTrees(ctx, px + 520, py + 340, variant, 2);

      helpers.drawWoodpile(ctx, px + 480, py + 380, variant);

      helpers.drawSled(ctx, px + 180, py + 440, variant);

      helpers.drawSmoke(ctx, px + 300, py + 140, variant);

      helpers.drawDeer(ctx, px + 140, py + 460, variant);

      helpers.drawBirds(ctx, px + 380, py + 120, variant);

      helpers.drawCabinDetails(ctx, px, py, pw, ph, variant);
    },
  },

  greenhouse: {
    name: 'Greenhouse Garden',
    differences: [
      { cx: 150, cy: 180, r: 18, kind: 'color', desc: 'Butterfly color changed' },
      { cx: 400, cy: 140, r: 20, kind: 'missing', desc: 'Glass pane pattern missing' },
      { cx: 520, cy: 300, r: 22, kind: 'added', desc: 'Extra potted plant' },
      { cx: 220, cy: 420, r: 18, kind: 'flip', desc: 'Bench slat pattern flipped' },
      { cx: 180, cy: 340, r: 20, kind: 'color', desc: 'Watering can color' },
      { cx: 360, cy: 260, r: 16, kind: 'missing', desc: 'Flower missing' },
      { cx: 480, cy: 460, r: 20, kind: 'added', desc: 'Extra butterfly' },
    ],
    paint(ctx, variant, helpers, origin) {
      const { panel } = CONFIG;
      const px = origin.x;
      const py = origin.y;
      const pw = panel.left.w;
      const ph = panel.left.h;

      helpers.drawSkyGradient(ctx, px, py, pw, ph, CONFIG.colors.skyGreenhouse);

      helpers.drawGreenhouseFrame(ctx, px + 40, py + 40, pw - 80, ph - 80);

      helpers.drawGlassPanes(ctx, px + 50, py + 50, pw - 100, ph - 100, variant);

      helpers.drawPottedPlants(ctx, px + 80, py + 120, variant, 0);
      helpers.drawPottedPlants(ctx, px + 380, py + 120, variant, 1);
      helpers.drawPottedPlants(ctx, px + 480, py + 380, variant, 2);

      helpers.drawWateringCan(ctx, px + 160, py + 320, variant);

      helpers.drawBench(ctx, px + 200, py + 400, variant);

      helpers.drawButterflies(ctx, px + 130, py + 160, variant, 0);
      helpers.drawButterflies(ctx, px + 460, py + 440, variant, 1);
      helpers.drawButterflies(ctx, px + 300, py + 200, variant, 2);

      helpers.drawFlowers(ctx, px + 100, py + 280, variant, 0);
      helpers.drawFlowers(ctx, px + 360, py + 240, variant, 1);

      helpers.drawGreenhouseDetails(ctx, px, py, pw, ph, variant);
    },
  },
};

export function getScene(id) {
  return SCENES[id];
}

export function getAllSceneIds() {
  return Object.keys(SCENES);
}