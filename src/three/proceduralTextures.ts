import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

// Deterministic pseudo-random helper so textures look rich and consistent
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface MaterialTextureSet {
  lobbyMarbleMap: THREE.CanvasTexture;
  lobbyMarbleBump: THREE.CanvasTexture;
  sandstoneMap: THREE.CanvasTexture;
  sandstoneBump: THREE.CanvasTexture;
  scienceMarbleMap: THREE.CanvasTexture;
  scienceMarbleBump: THREE.CanvasTexture;
  woodFloorMap: THREE.CanvasTexture;
  woodFloorBump: THREE.CanvasTexture;
  graniteObeliskMap: THREE.CanvasTexture;
  graniteBump: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createMuseumTextures(): MaterialTextureSet {
  const disposables: THREE.Texture[] = [];

  // 1. Lobby Warm Cream/Charcoal Marble with subtle gold veins
  const [lobbyC, lCtx] = createCanvas(512, 512);
  const [lobbyB, lbCtx] = createCanvas(512, 512);
  const rng1 = seededRandom(101);
  lCtx.fillStyle = '#ddd4c3';
  lCtx.fillRect(0, 0, 512, 512);
  lbCtx.fillStyle = '#c8c8c8';
  lbCtx.fillRect(0, 0, 512, 512);

  // Subtle tile checkerboard
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const dark = (row + col) % 2 === 1;
      lCtx.fillStyle = dark ? '#c8bea9' : '#e6dfd1';
      lCtx.fillRect(col * 128, row * 128, 128, 128);
      lCtx.strokeStyle = 'rgba(130,110,72,0.22)';
      lCtx.lineWidth = 2;
      lCtx.strokeRect(col * 128 + 1, row * 128 + 1, 126, 126);

      lbCtx.fillStyle = dark ? '#bebebe' : '#d2d2d2';
      lbCtx.fillRect(col * 128, row * 128, 128, 128);
      lbCtx.strokeStyle = '#606060';
      lbCtx.lineWidth = 3;
      lbCtx.strokeRect(col * 128, row * 128, 128, 128);
    }
  }
  // Delicate marble veins
  for (let i = 0; i < 40; i++) {
    lCtx.beginPath();
    let vx = rng1() * 512;
    let vy = rng1() * 512;
    lCtx.moveTo(vx, vy);
    for (let s = 0; s < 5; s++) {
      vx += (rng1() - 0.5) * 90;
      vy += (rng1() - 0.35) * 70;
      lCtx.lineTo(vx, vy);
    }
    lCtx.strokeStyle = i % 5 === 0 ? 'rgba(186,151,82,0.18)' : 'rgba(95,88,78,0.12)';
    lCtx.lineWidth = i % 5 === 0 ? 1.5 : 1;
    lCtx.stroke();
  }
  const lobbyMarbleMap = finalizeTexture(lobbyC, true, 5, 5);
  const lobbyMarbleBump = finalizeTexture(lobbyB, false, 5, 5);
  disposables.push(lobbyMarbleMap, lobbyMarbleBump);

  // 2. Warm Sandstone Ashlar Blocks (Ancient Hall)
  const [sandC, sCtx] = createCanvas(512, 512);
  const [sandB, sbCtx] = createCanvas(512, 512);
  const rng2 = seededRandom(202);
  sCtx.fillStyle = '#c9a677';
  sCtx.fillRect(0, 0, 512, 512);
  sbCtx.fillStyle = '#b0b0b0';
  sbCtx.fillRect(0, 0, 512, 512);

  const rows = 8;
  const rowH = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : 64;
    for (let c = -1; c < 5; c++) {
      const x = c * 128 + offset;
      const y = r * rowH;
      const shade = Math.floor((rng2() - 0.5) * 20);
      const R = 205 + shade;
      const G = 168 + shade;
      const B = 118 + Math.floor(shade * 0.8);
      sCtx.fillStyle = `rgb(${R},${G},${B})`;
      sCtx.fillRect(x + 2, y + 2, 124, rowH - 4);
      sCtx.strokeStyle = 'rgba(104,76,40,0.45)';
      sCtx.lineWidth = 3;
      sCtx.strokeRect(x, y, 128, rowH);

      const bv = 170 + Math.floor((rng2() - 0.5) * 30);
      sbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      sbCtx.fillRect(x + 3, y + 3, 122, rowH - 6);
      sbCtx.strokeStyle = '#383838';
      sbCtx.lineWidth = 4;
      sbCtx.strokeRect(x, y, 128, rowH);
    }
  }
  // Fine sandstone speckles
  for (let i = 0; i < 1600; i++) {
    const x = rng2() * 512;
    const y = rng2() * 512;
    sCtx.fillStyle = rng2() > 0.5 ? 'rgba(255,244,220,0.13)' : 'rgba(92,66,34,0.12)';
    sCtx.fillRect(x, y, 2, 2);
  }
  // Subtle carved frieze band every 4 rows
  sCtx.fillStyle = 'rgba(170,126,56,0.22)';
  sCtx.fillRect(0, rowH * 3 + 4, 512, 8);
  const sandstoneMap = finalizeTexture(sandC, true, 3, 2);
  const sandstoneBump = finalizeTexture(sandB, false, 3, 2);
  disposables.push(sandstoneMap, sandstoneBump);

  // 3. Modern White/Cool-Grey Veined Marble (Science Hall)
  const [sciC, scCtx] = createCanvas(512, 512);
  const [sciB, scbCtx] = createCanvas(512, 512);
  const rng3 = seededRandom(303);
  scCtx.fillStyle = '#e8edf2';
  scCtx.fillRect(0, 0, 512, 512);
  scbCtx.fillStyle = '#dcdcdc';
  scbCtx.fillRect(0, 0, 512, 512);
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 2; c++) {
      const tint = (r + c) % 2 === 0 ? '#eef2f6' : '#dfe6ee';
      scCtx.fillStyle = tint;
      scCtx.fillRect(c * 256, r * 256, 256, 256);
      scCtx.strokeStyle = 'rgba(120,145,170,0.22)';
      scCtx.lineWidth = 2;
      scCtx.strokeRect(c * 256, r * 256, 256, 256);
      scbCtx.strokeStyle = '#757575';
      scbCtx.lineWidth = 2;
      scbCtx.strokeRect(c * 256, r * 256, 256, 256);
    }
  }
  for (let i = 0; i < 36; i++) {
    scCtx.beginPath();
    let vx = rng3() * 512;
    let vy = rng3() * 512;
    scCtx.moveTo(vx, vy);
    for (let s = 0; s < 6; s++) {
      vx += (rng3() - 0.5) * 100;
      vy += (rng3() - 0.5) * 60;
      scCtx.lineTo(vx, vy);
    }
    scCtx.strokeStyle = i % 6 === 0 ? 'rgba(56,145,198,0.16)' : 'rgba(100,116,139,0.12)';
    scCtx.lineWidth = i % 6 === 0 ? 1.8 : 1;
    scCtx.stroke();
  }
  const scienceMarbleMap = finalizeTexture(sciC, true, 4, 4);
  const scienceMarbleBump = finalizeTexture(sciB, false, 4, 4);
  disposables.push(scienceMarbleMap, scienceMarbleBump);

  // 4. Rich Dark Walnut Wood Parquet (Literature & Art Hall)
  const [woodC, wCtx] = createCanvas(512, 512);
  const [woodB, wbCtx] = createCanvas(512, 512);
  const rng4 = seededRandom(404);
  wCtx.fillStyle = '#3b2416';
  wCtx.fillRect(0, 0, 512, 512);
  wbCtx.fillStyle = '#a0a0a0';
  wbCtx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  for (let r = 0; r < 16; r++) {
    const offset = (r % 3) * 86;
    for (let c = -1; c < 4; c++) {
      const x = c * 172 + offset;
      const y = r * plankH;
      const v = Math.floor((rng4() - 0.5) * 18);
      wCtx.fillStyle = `rgb(${78 + v},${46 + Math.floor(v * 0.6)},${26 + Math.floor(v * 0.4)})`;
      wCtx.fillRect(x + 1, y + 1, 170, plankH - 2);

      // Subtle wood grain fibers
      for (let g = 0; g < 6; g++) {
        wCtx.fillStyle = rng4() > 0.5 ? 'rgba(120,76,42,0.18)' : 'rgba(28,14,7,0.22)';
        wCtx.fillRect(x + 2, y + 3 + rng4() * (plankH - 6), 166, 1.5);
      }

      wCtx.strokeStyle = 'rgba(24,12,6,0.55)';
      wCtx.lineWidth = 2;
      wCtx.strokeRect(x, y, 172, plankH);

      const bv = 155 + Math.floor((rng4() - 0.5) * 30);
      wbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      wbCtx.fillRect(x + 1, y + 1, 170, plankH - 2);
      wbCtx.strokeStyle = '#303030';
      wbCtx.lineWidth = 2;
      wbCtx.strokeRect(x, y, 172, plankH);
    }
  }
  const woodFloorMap = finalizeTexture(woodC, true, 5, 5);
  const woodFloorBump = finalizeTexture(woodB, false, 5, 5);
  disposables.push(woodFloorMap, woodFloorBump);

  // 5. Sleek Black Granite Obelisk with etched gold geometric cartouche bands
  const [granC, gCtx] = createCanvas(256, 1024);
  const [granB, gbCtx] = createCanvas(256, 1024);
  const rng5 = seededRandom(505);
  gCtx.fillStyle = '#18181b';
  gCtx.fillRect(0, 0, 256, 1024);
  gbCtx.fillStyle = '#a0a0a0';
  gbCtx.fillRect(0, 0, 256, 1024);

  // Granite mineral speckles
  for (let i = 0; i < 4200; i++) {
    const x = rng5() * 256;
    const y = rng5() * 1024;
    const bright = rng5() > 0.7;
    gCtx.fillStyle = bright ? 'rgba(130,122,110,0.28)' : 'rgba(8,8,10,0.4)';
    gCtx.fillRect(x, y, 1.8, 1.8);
    gbCtx.fillStyle = bright ? '#c8c8c8' : '#707070';
    gbCtx.fillRect(x, y, 1.8, 1.8);
  }
  // Vertical gold-etched cartouche panel
  gCtx.strokeStyle = 'rgba(218,176,92,0.85)';
  gCtx.lineWidth = 4;
  gCtx.strokeRect(72, 90, 112, 840);
  gCtx.lineWidth = 2;
  gCtx.strokeRect(84, 104, 88, 812);

  // Stylized geometric sacred symbols down the shaft (hieroglyphic-inspired motifs)
  gCtx.fillStyle = 'rgba(222,182,98,0.78)';
  for (let y = 150; y < 880; y += 78) {
    // Solar disc / winged motif / eye / ankh abstraction
    const kind = Math.floor(y / 78) % 4;
    gCtx.save();
    gCtx.translate(128, y);
    if (kind === 0) {
      gCtx.beginPath();
      gCtx.arc(0, 0, 16, 0, Math.PI * 2);
      gCtx.stroke();
      gCtx.beginPath();
      gCtx.arc(0, 0, 7, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.fillRect(-34, -2, 16, 4);
      gCtx.fillRect(18, -2, 16, 4);
    } else if (kind === 1) {
      // Ankh stylized
      gCtx.beginPath();
      gCtx.ellipse(0, -10, 9, 12, 0, 0, Math.PI * 2);
      gCtx.stroke();
      gCtx.fillRect(-14, 4, 28, 3.5);
      gCtx.fillRect(-2, 4, 4, 22);
    } else if (kind === 2) {
      // Djed pillar bars
      gCtx.fillRect(-10, -18, 20, 4);
      gCtx.fillRect(-14, -10, 28, 4);
      gCtx.fillRect(-18, -2, 36, 4);
      gCtx.fillRect(-6, 6, 12, 16);
    } else {
      // Pyramid triangle + horizontal wave
      gCtx.beginPath();
      gCtx.moveTo(0, -18);
      gCtx.lineTo(22, 10);
      gCtx.lineTo(-22, 10);
      gCtx.closePath();
      gCtx.stroke();
      gCtx.fillRect(-24, 16, 48, 3);
    }
    gCtx.restore();
  }
  const graniteObeliskMap = finalizeTexture(granC, true, 1, 1);
  const graniteBump = finalizeTexture(granB, false, 1, 1);
  disposables.push(graniteObeliskMap, graniteBump);

  // 6. Soft Radial Contact Shadow Disc
  const [csC, csCtx] = createCanvas(256, 256);
  const grad = csCtx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,0.58)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  csCtx.fillStyle = grad;
  csCtx.fillRect(0, 0, 256, 256);
  const contactShadowMap = new THREE.CanvasTexture(csC);
  contactShadowMap.colorSpace = THREE.SRGBColorSpace;
  disposables.push(contactShadowMap);

  return {
    lobbyMarbleMap,
    lobbyMarbleBump,
    sandstoneMap,
    sandstoneBump,
    scienceMarbleMap,
    scienceMarbleBump,
    woodFloorMap,
    woodFloorBump,
    graniteObeliskMap,
    graniteBump,
    contactShadowMap,
    dispose: () => {
      disposables.forEach((t) => t.dispose());
    },
  };
}

/**
 * Generates an illuminated architectural sign texture for hall portal lintels.
 */
export function createPortalSignTexture(
  titleAr: string,
  titleEn: string,
  accentHex: string,
  bgHex = '#141210',
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(1024, 256);
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle top/bottom accent trim
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 0, 1024, 10);
  ctx.fillRect(0, 246, 1024, 10);

  // Inner corner brackets
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 4;
  ctx.strokeRect(24, 24, 976, 208);
  ctx.globalAlpha = 1;

  // Arabic primary title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.direction = 'rtl';
  ctx.fillStyle = '#f8f2e6';
  ctx.font = '700 68px "Cairo", "Tajawal", sans-serif';
  ctx.fillText(titleAr, 512, 108);

  // English subtitle
  ctx.direction = 'ltr';
  ctx.fillStyle = accentHex;
  ctx.font = '600 32px "Cairo", "Tajawal", sans-serif';
  ctx.fillText(titleEn.toUpperCase(), 512, 182);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp floating 3D nameplate texture for each figure exhibit.
 */
export function createNameplateTexture(
  nameAr: string,
  nameEn: string,
  years: string,
  accentHex: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = createCanvas(768, 224);
  ctx.clearRect(0, 0, 768, 224);

  // Rounded dark translucent plaque
  ctx.fillStyle = 'rgba(15, 14, 13, 0.88)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  const r = 20;
  ctx.beginPath();
  ctx.moveTo(r + 8, 8);
  ctx.lineTo(760 - r, 8);
  ctx.quadraticCurveTo(760, 8, 760, 8 + r);
  ctx.lineTo(760, 216 - r);
  ctx.quadraticCurveTo(760, 216, 760 - r, 216);
  ctx.lineTo(8 + r, 216);
  ctx.quadraticCurveTo(8, 216, 8, 216 - r);
  ctx.lineTo(8, 8 + r);
  ctx.quadraticCurveTo(8, 8, 8 + r, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Arabic Name
  ctx.direction = 'rtl';
  ctx.fillStyle = '#fbf6ec';
  ctx.font = '700 58px "Cairo", "Tajawal", sans-serif';
  ctx.fillText(nameAr, 384, 82);

  // English Name + Years
  ctx.direction = 'ltr';
  ctx.fillStyle = accentHex;
  ctx.font = '600 30px "Cairo", "Tajawal", sans-serif';
  ctx.fillText(`${nameEn}  ·  ${years}`, 384, 158);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}
