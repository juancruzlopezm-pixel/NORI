/* Dibujos planos, como los afiches "takeout sushi" de Nori: sin contorno, formas simples y colores de la marca. */
(function () {
  'use strict';
  var N = window.N, PI = Math.PI, sen = Math.sin, cos = Math.cos;
  var C = N.C = { naranja: '#E75D2E', negro: '#17171B', crema: '#FDFBF3', amarillo: '#F6C445', lila: '#EBC4F4', verde: '#5DB885', azul: '#2B5FCB', arroz: '#FFFDF4', alga: '#1F2B25', salmon: '#FF8A5C', palta: '#A9CF57', atun: '#B5243C', dorado: '#E6A23C' };
  function azar(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
  function disco(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fillStyle = col; c.fill(); }
  function oval(c, x, y, a, b, g, col) { c.beginPath(); c.ellipse(x, y, a, b, g, 0, 2 * PI); c.fillStyle = col; c.fill(); }
  // Un roll cortado nunca es un círculo perfecto: es un cuadrado muy redondeado.
  function lomo(c, r) { var k = r * 0.64; c.beginPath(); c.moveTo(0, -r); c.bezierCurveTo(k, -r, r, -k, r, 0); c.bezierCurveTo(r, k, k, r, 0, r); c.bezierCurveTo(-k, r, -r, k, -r, 0); c.bezierCurveTo(-r, -k, -k, -r, 0, -r); c.closePath(); }
  function migas(c, r, s, n, cols, tam) { var a = azar(s), i; for (i = 0; i < n; i++) { var g = i / n * 2 * PI + a() * 0.2, R = r * (0.93 + a() * 0.1); c.save(); c.translate(cos(g) * R, sen(g) * R); c.rotate(a() * PI); c.beginPath(); c.roundRect(-tam * r, -tam * r * 0.55, tam * 2 * r, tam * 1.1 * r, tam * r * 0.4); c.fillStyle = cols[i % cols.length]; c.fill(); c.restore(); } }

  /* ---------- Rellenos: se reparten en gajos dentro del alga ---------- */
  var REL = {
    queso: function (c, r) { oval(c, 0, 0, r * 0.6, r * 0.42, -0.25, '#FFFFFF'); oval(c, r * 0.12, -r * 0.06, r * 0.4, r * 0.24, -0.25, '#F1EAD8'); },
    kani: function (c, r) { c.fillStyle = '#FFF4EC'; c.beginPath(); c.roundRect(-r * 0.62, -r * 0.42, r * 1.24, r * 0.84, r * 0.3); c.fill(); c.fillStyle = '#EE4B3B'; c.beginPath(); c.roundRect(-r * 0.62, -r * 0.42, r * 1.24, r * 0.3, r * 0.15); c.fill(); },
    tori: function (c, r) { oval(c, 0, 0, r * 0.68, r * 0.55, 0.3, C.dorado); oval(c, 0, 0, r * 0.5, r * 0.38, 0.3, '#FBE6C4'); },
    sakana: function (c, r) { oval(c, 0, 0, r * 0.7, r * 0.5, -0.2, '#D98F2E'); oval(c, 0, 0, r * 0.53, r * 0.34, -0.2, '#FFFFFF'); },
    ebifurai: function (c, r) { oval(c, 0, 0, r * 0.68, r * 0.56, 0, C.dorado); gamba(c, r * 0.82); },
    ebi: function (c, r) { gamba(c, r); },
    veg: function (c, r) { oval(c, -r * 0.22, -r * 0.12, r * 0.42, r * 0.36, 0.4, '#5FA244'); oval(c, r * 0.3, r * 0.1, r * 0.36, r * 0.32, -0.3, '#FF9A3D'); oval(c, -r * 0.05, r * 0.36, r * 0.36, r * 0.2, 0, '#D7EBA0'); },
    salmon: function (c, r) { oval(c, 0, 0, r * 0.66, r * 0.54, 0.3, C.salmon); c.strokeStyle = '#FFD3BF'; c.lineWidth = r * 0.09; c.lineCap = 'round'; [-0.25, 0.02, 0.29].forEach(function (d) { c.beginPath(); c.moveTo(r * (d - 0.16), -r * 0.34); c.quadraticCurveTo(r * (d + 0.14), 0, r * (d - 0.05), r * 0.34); c.stroke(); }); },
    atun: function (c, r) { oval(c, 0, 0, r * 0.64, r * 0.54, -0.2, C.atun); oval(c, -r * 0.14, -r * 0.13, r * 0.26, r * 0.13, -0.5, '#D14A5E'); },
    pulpo: function (c, r) { oval(c, 0, 0, r * 0.62, r * 0.55, 0, '#A44A7B'); oval(c, 0, 0, r * 0.45, r * 0.38, 0, '#FBE9F1'); disco(c, r * 0.5, -r * 0.3, r * 0.16, '#C66C9A'); disco(c, r * 0.55, r * 0.14, r * 0.13, '#C66C9A'); }
  };
  function gamba(c, r) { c.lineCap = 'round'; c.beginPath(); c.arc(0, r * 0.06, r * 0.34, PI * 0.95, PI * 2.25); c.lineWidth = r * 0.38; c.strokeStyle = '#FF9C7E'; c.stroke(); c.lineWidth = r * 0.07; c.strokeStyle = '#FFF1EA'; [1.15, 1.42, 1.7, 1.98].forEach(function (a) { c.beginPath(); c.moveTo(cos(PI * a) * r * 0.18, r * 0.06 + sen(PI * a) * r * 0.18); c.lineTo(cos(PI * a) * r * 0.5, r * 0.06 + sen(PI * a) * r * 0.5); c.stroke(); }); }
  var ENC = { // lo que va arriba
    atun: function (c, r) { [[-0.3, 0, 0.27], [0.28, 0.02, 0.27], [0, -0.17, 0.32], [-0.1, 0.05, 0.25]].forEach(function (p, i) { disco(c, p[0] * r, p[1] * r, p[2] * r, i % 2 ? '#D8485C' : '#C2314A'); }); hojita(c, r); },
    ceviche: function (c, r) { [[-0.34, 0.02, 0.2], [0.33, 0.03, 0.2], [0, -0.1, 0.26], [0.16, 0.06, 0.18]].forEach(function (p, i) { disco(c, p[0] * r, p[1] * r, p[2] * r, i % 2 ? '#FFF7EC' : '#FFE9D6'); }); c.lineCap = 'round'; c.lineWidth = r * 0.07; c.strokeStyle = '#C24C9C'; c.beginPath(); c.arc(0, r * 0.05, r * 0.3, PI * 1.15, PI * 1.85); c.stroke(); disco(c, r * 0.1, -r * 0.22, r * 0.07, '#EE4B3B'); },
    cevichesalmon: function (c, r) { [[-0.34, 0.02, 0.2], [0.33, 0.03, 0.2], [0, -0.12, 0.26], [0.16, 0.06, 0.18]].forEach(function (p, i) { disco(c, p[0] * r, p[1] * r, p[2] * r, i % 2 ? '#FFAE8B' : C.salmon); }); c.lineCap = 'round'; c.lineWidth = r * 0.09; c.strokeStyle = '#E8372C'; c.beginPath(); c.moveTo(-r * 0.42, -r * 0.02); c.quadraticCurveTo(-r * 0.15, -r * 0.34, r * 0.05, -r * 0.1); c.quadraticCurveTo(r * 0.2, r * 0.08, r * 0.42, -r * 0.1); c.stroke(); },
    wakame: function (c, r) { c.lineCap = 'round'; [['#3E8E4A', -0.36], ['#5DB04E', -0.12], ['#3E8E4A', 0.12], ['#74C25A', 0.34]].forEach(function (p, i) { c.beginPath(); c.moveTo(p[1] * r, r * 0.12); c.quadraticCurveTo((p[1] + (i % 2 ? 0.24 : -0.24)) * r, -r * 0.14, (p[1] + 0.06) * r, -r * 0.3); c.lineWidth = r * 0.13; c.strokeStyle = p[0]; c.stroke(); }); [[-0.22, -0.2], [0, -0.32], [0.22, -0.18], [0.04, -0.12]].forEach(function (p) { disco(c, p[0] * r, p[1] * r, r * 0.09, '#F2432F'); }); },
    crispy: function (c, r) { var a = azar(9), i; c.lineCap = 'round'; for (i = 0; i < 13; i++) { var x = (a() - 0.5) * 0.95 * r, y = (a() - 0.6) * 0.34 * r, g = a() * PI; c.beginPath(); c.moveTo(x - cos(g) * r * 0.14, y - sen(g) * r * 0.14); c.lineTo(x + cos(g) * r * 0.14, y + sen(g) * r * 0.14); c.lineWidth = r * 0.1; c.strokeStyle = i % 3 ? '#C97B2A' : '#EBB35A'; c.stroke(); } },
    pulpo: function (c, r) { [[-0.3, 0], [0.02, -0.12], [0.33, 0]].forEach(function (p) { disco(c, p[0] * r, p[1] * r, r * 0.21, '#A44A7B'); disco(c, p[0] * r, p[1] * r, r * 0.12, '#FBE9F1'); }); },
    camaron: function (c, r) { c.save(); c.translate(0, -r * 0.05); gamba(c, r * 0.86); c.restore(); [[-0.42, 0.06], [0.42, 0.06]].forEach(function (p) { disco(c, p[0] * r, p[1] * r, r * 0.08, C.salmon); }); }
  };
  function hojita(c, r) { c.lineCap = 'round'; c.lineWidth = r * 0.07; c.strokeStyle = '#4E9A44'; c.beginPath(); c.moveTo(-r * 0.05, -r * 0.4); c.quadraticCurveTo(r * 0.12, -r * 0.62, r * 0.36, -r * 0.56); c.stroke(); }

  /* d: { rel, fuera, arriba }. fuera: sesamo, panko, salmon, palta, tempura, alga, massago. m: cuánto panko (0 a 1). */
  N.pieza = function (c, x, y, r, d, giro, m) {
    c.save(); c.translate(x, y); if (giro) c.rotate(giro); var f = d.fuera, i, a, dentro = 0.6; m = m === undefined ? (f === 'panko' ? 1 : 0) : m;
    if (f === 'alga') { lomo(c, r); c.fillStyle = C.alga; c.fill(); lomo(c, r * 0.86); c.fillStyle = C.arroz; c.fill(); dentro = 0.52; }
    else if (f === 'salmon' || f === 'palta') { lomo(c, r); c.fillStyle = f === 'salmon' ? C.salmon : C.palta; c.fill(); c.save(); c.clip(); c.strokeStyle = f === 'salmon' ? '#FFD0BA' : '#CFE58C'; c.lineWidth = r * 0.08; for (i = 0; i < 14; i++) { a = i / 14 * 2 * PI; c.beginPath(); c.moveTo(cos(a) * r * 0.72, sen(a) * r * 0.72); c.lineTo(cos(a + 0.25) * r * 1.1, sen(a + 0.25) * r * 1.1); c.stroke(); } c.restore(); lomo(c, r * 0.83); c.fillStyle = C.arroz; c.fill(); dentro = 0.52; }
    else if (f === 'tempura') { migas(c, r * 0.95, 3, 20, ['#F0B04A', '#E39A34', '#F7C76B'], 0.17); lomo(c, r * 0.96); c.fillStyle = '#EDA840'; c.fill(); lomo(c, r * 0.83); c.fillStyle = C.arroz; c.fill(); dentro = 0.52; }
    else if (f === 'massago') { lomo(c, r); c.fillStyle = '#FF7A33'; c.fill(); var q = azar(5); for (i = 0; i < 46; i++) { a = i / 46 * 2 * PI; disco(c, cos(a) * r * (0.87 + q() * 0.08), sen(a) * r * (0.87 + q() * 0.08), r * 0.062, i % 3 ? '#FF9B55' : '#FFC08A'); } lomo(c, r * 0.81); c.fillStyle = C.arroz; c.fill(); dentro = 0.5; }
    else { if (m > 0) { c.globalAlpha *= m; migas(c, r * 0.95 + r * 0.04 * m, 11, 26, ['#EDB04D', '#D98F2E', '#F8CF7C'], 0.13); c.globalAlpha /= m; } lomo(c, r * 0.97); c.fillStyle = m > 0 ? mezcla('#FFFDF4', '#E9A848', m) : C.arroz; c.fill(); lomo(c, r * (0.97 - 0.12 * m)); c.fillStyle = C.arroz; c.fill();
      if (m < 1) { a = azar(21); c.globalAlpha *= 1 - m; for (i = 0; i < 22; i++) { var g = i / 22 * 2 * PI + a() * 0.16; oval(c, cos(g) * r * (0.82 + a() * 0.08), sen(g) * r * (0.82 + a() * 0.08), r * 0.058, r * 0.034, g + 1 + a(), i % 3 ? C.negro : '#D9A24A'); } c.globalAlpha /= 1 - m || 1; } }
    a = azar(33); for (i = 0; i < 15; i++) { var h = i / 15 * 2 * PI + 0.1, R = r * (dentro + 0.1 + a() * 0.1); oval(c, cos(h) * R, sen(h) * R, r * 0.055, r * 0.028, h + 0.8, '#E9E2CF'); }
    lomo(c, r * dentro); c.fillStyle = C.alga; c.fill(); lomo(c, r * dentro * 0.86); c.fillStyle = '#FFF9EA'; c.fill(); c.save(); c.clip(); var z = r * dentro * 0.86;
    if (d.palta !== false) oval(c, -z * 0.45, z * 0.48, z * 0.62, z * 0.36, 0.45, C.palta); disco(c, z * 0.62, z * 0.55, z * 0.2, '#6FB23F'); disco(c, z * 0.62, z * 0.55, z * 0.09, '#FFF9EA'); disco(c, z * 0.2, z * 0.78, z * 0.13, '#6FB23F'); c.translate(z * 0.1, -z * 0.2); (REL[d.rel] || REL.veg)(c, z * 0.98); c.restore();
    if (d.arriba && ENC[d.arriba]) { c.save(); if (giro) c.rotate(-giro); c.translate(0, -r * 0.86); ENC[d.arriba](c, r * 1.02); c.restore(); } c.restore();
  };
  function mezcla(a, b, k) { function h(s, i) { return parseInt(s.substr(1 + i * 2, 2), 16); } return 'rgb(' + [0, 1, 2].map(function (i) { return Math.round(h(a, i) + (h(b, i) - h(a, i)) * k); }).join(',') + ')'; }

  /* Platos: un bol visto de frente con lo suyo arriba */
  N.bol = function (c, x, y, r, tipo) {
    c.save(); c.translate(x, y); var i, a = azar(17), P = { pollo: ['#D9682B', '#F09A3E', '#C24F1E'], ceviche: ['#FFF7EC', '#FFE9D6', '#F6D9C8'], mixto: ['#FFF7EC', '#FF9C7E', '#A44A7B'], papas: ['#F6C445', '#E8A92E', '#FFD978'], camaron: ['#E6A23C', '#D08A2A', '#F4C06A'], gohan: ['#FF8A5C', '#A9CF57', '#FFFDF4'] }[tipo] || ['#F6C445'];
    if (tipo === 'gohan') oval(c, 0, -r * 0.1, r * 0.86, r * 0.5, 0, C.arroz); for (i = 0; i < 15; i++) { var fx = (i % 5 - 2) * 0.33 + (a() - 0.5) * 0.12, fy = -0.12 - Math.floor(i / 5) * 0.19 + (a() - 0.5) * 0.08; fx *= 1 - Math.floor(i / 5) * 0.22; if (tipo === 'papas') { c.save(); c.translate(fx * r, fy * r); c.rotate((a() - 0.5) * 1.5); c.fillStyle = P[i % 3]; c.beginPath(); c.roundRect(-r * 0.07, -r * 0.3, r * 0.14, r * 0.56, r * 0.04); c.fill(); c.restore(); } else disco(c, fx * r, fy * r, r * (0.17 + a() * 0.06), P[i % 3]); }
    if (tipo === 'ceviche' || tipo === 'mixto') { c.lineCap = 'round'; c.lineWidth = r * 0.055; c.strokeStyle = '#C24C9C'; [-0.3, 0.1, 0.38].forEach(function (k) { c.beginPath(); c.arc(k * r, -r * 0.34, r * 0.17, PI * 1.1, PI * 1.9); c.stroke(); }); } if (tipo === 'papas') { c.lineCap = 'round'; c.lineWidth = r * 0.09; c.strokeStyle = '#E8372C'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.3); c.quadraticCurveTo(-r * 0.2, -r * 0.62, 0, -r * 0.34); c.quadraticCurveTo(r * 0.2, -r * 0.1, r * 0.48, -r * 0.4); c.stroke(); }
    if (tipo !== 'papas') { [[-0.2, -0.5], [0.24, -0.42], [0.02, -0.3]].forEach(function (p) { disco(c, p[0] * r, p[1] * r, r * 0.06, '#5FA244'); }); } c.beginPath(); c.moveTo(-r, -r * 0.1); c.lineTo(r, -r * 0.1); c.bezierCurveTo(r * 0.94, r * 0.5, r * 0.55, r * 0.74, r * 0.36, r * 0.76); c.lineTo(-r * 0.36, r * 0.76); c.bezierCurveTo(-r * 0.55, r * 0.74, -r * 0.94, r * 0.5, -r, -r * 0.1); c.closePath(); c.fillStyle = C.crema; c.fill(); c.fillStyle = C.naranja; c.fillRect(-r * 0.95, r * 0.08, r * 1.9, r * 0.1); c.restore();
  };

  /* ---------- Adán. Origen: el centro de la barra; mide 210 de alto desde ahí ---------- */
  var PIEL = '#9C5E3C', PIELO = '#83492C', PELO = '#17110F', SACO = '#23252F', SACO2 = '#2E313D';
  function largo(c, p, w, col) { c.beginPath(); c.moveTo(p[0], p[1]); for (var i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); }
  function mano(c, x, y, ang, abierta, lado) {
    c.save(); c.translate(x, y); c.rotate(ang); c.scale(lado, 1); if (abierta > 0.3) { [[-9, -9, -14, -27], [-3, -12, -4.5, -33], [4, -12, 6, -32], [10, -9, 15.5, -25]].forEach(function (d) { largo(c, d, 8.6, PIEL); }); largo(c, [-9, 3, -21, -6], 9, PIEL); } else largo(c, [-6, -8, 8, -8], 11, PIEL); c.beginPath(); c.roundRect(-14, -14, 28, 27, 11); c.fillStyle = PIEL; c.fill(); if (abierta > 0.3) { c.beginPath(); c.arc(-1, 2, 7, 0.3, 2.2); c.lineWidth = 2; c.strokeStyle = PIELO; c.stroke(); } c.restore();
  }
  function brazo(c, hx, hy, a1, a2, abierta, lado) { // a1: hombro, a2: codo; 0 apunta hacia abajo
    var ex = hx + sen(a1) * 44 * lado, ey = hy + cos(a1) * 44, mx = ex + sen(a2) * 50 * lado, my = ey + cos(a2) * 50; largo(c, [ex, ey, mx, my], 25, PIEL); var s = 0.82; largo(c, [hx, hy, hx + (ex - hx) * s, hy + (ey - hy) * s], 42, SACO); var px = -cos(a1) * lado, py = sen(a1), qx = hx + (ex - hx) * 1.14, qy = hy + (ey - hy) * 1.14; largo(c, [qx + px * 18, qy + py * 18 * lado * lado, qx - px * 18, qy - py * 18], 6.5, C.crema); mano(c, mx + sen(a2) * 10 * lado, my + cos(a2) * 10, lado * (PI - a2), abierta, lado); return [mx, my];
  }
  /* p: { saluda 0-1, lanza 0-1, cab, feliz, boca, mira, sube } */
  N.adan = function (c, x, y, s, p, t) {
    var resp = sen(t * 1.9) * 1.4, sal = p.saluda || 0, lz = p.lanza || 0, mov = sen(t * 8.5) * 0.3 * sal, k, i; c.save(); c.translate(x, y - (p.sube || 0) * s); c.scale(s, s);
    // cuerpo
    c.save(); c.translate(0, -resp); c.beginPath(); c.moveTo(-96, 30); c.bezierCurveTo(-100, -30, -98, -72, -84, -92); c.bezierCurveTo(-70, -108, -44, -112, -24, -122); c.lineTo(24, -122); c.bezierCurveTo(44, -112, 70, -108, 84, -92); c.bezierCurveTo(98, -72, 100, -30, 96, 30); c.closePath(); c.fillStyle = SACO; c.fill();
    c.beginPath(); c.moveTo(-52, 30); c.lineTo(-52, -30); c.lineWidth = 3; c.strokeStyle = SACO2; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(58, 30); c.lineTo(58, -34); c.stroke();
    c.beginPath(); c.moveTo(-21, -134); c.lineTo(21, -134); c.lineTo(20, -114); c.quadraticCurveTo(6, -100, -4, -104); c.quadraticCurveTo(-18, -108, -21, -118); c.closePath(); c.fillStyle = PIELO; c.fill();
    c.beginPath(); c.moveTo(-25, -124); c.quadraticCurveTo(-16, -108, 0, -102); c.lineTo(-10, -92); c.quadraticCurveTo(-30, -104, -33, -117); c.closePath(); c.fillStyle = SACO2; c.fill(); c.beginPath(); c.moveTo(25, -124); c.quadraticCurveTo(18, -108, 0, -102); c.lineTo(8, -90); c.quadraticCurveTo(32, -102, 33, -117); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(25, -121); c.quadraticCurveTo(14, -102, -4, -96); c.lineTo(-40, -84); c.quadraticCurveTo(-45, -82, -44, -74); c.lineTo(-38, 30); c.lineWidth = 5; c.strokeStyle = C.crema; c.lineJoin = 'round'; c.stroke(); [[-29, -72], [32, -78], [-26, -32], [-23, 8]].forEach(function (b) { disco(c, b[0], b[1], 5.2, C.crema); disco(c, b[0] + 0.8, b[1] + 0.9, 3.4, '#E9E4D6'); });
    // brazo que apoya o sirve
    k = lz; brazo(c, 80, -82 + resp, 0.22 + k * 0.75, -0.55 + k * 0.35 + (1 - k) * 0.05, k > 0.2 ? 0.2 : 0, 1);
    // cabeza
    c.save(); c.translate(0, -128); c.rotate((p.cab || 0) + sen(t * 1.3) * 0.02); c.translate(0, 128);
    oval(c, -37, -164, 7.5, 11, 0.1, PIELO); oval(c, 37, -164, 7.5, 11, -0.1, PIELO); oval(c, -37, -164, 4, 6.5, 0.1, PIEL); oval(c, 37, -164, 4, 6.5, -0.1, PIEL);
    c.beginPath(); c.moveTo(-36, -178); c.bezierCurveTo(-37, -214, 37, -214, 36, -178); c.bezierCurveTo(37, -156, 36, -138, 23, -127); c.bezierCurveTo(12, -118, -12, -118, -23, -127); c.bezierCurveTo(-36, -138, -37, -156, -36, -178); c.closePath(); c.fillStyle = PIEL; c.fill();
    // pelo corto con rulitos y degradé a los costados
    c.save(); c.globalAlpha = 0.5; c.fillStyle = PELO; c.beginPath(); c.moveTo(-37, -168); c.bezierCurveTo(-38, -188, -36, -196, -30, -202); c.lineTo(-28, -186); c.quadraticCurveTo(-33, -180, -33.5, -168); c.closePath(); c.fill(); c.beginPath(); c.moveTo(37, -168); c.bezierCurveTo(38, -188, 36, -196, 30, -202); c.lineTo(28, -186); c.quadraticCurveTo(33, -180, 33.5, -168); c.closePath(); c.fill(); c.restore();
    c.fillStyle = PELO; c.beginPath(); c.moveTo(-35, -184); c.bezierCurveTo(-37, -222, 37, -222, 35, -184); c.quadraticCurveTo(28, -190, 25, -192); c.quadraticCurveTo(0, -197, -25, -192); c.quadraticCurveTo(-29, -190, -35, -184); c.closePath(); c.fill(); for (i = 0; i < 11; i++) { var h = PI * (1.1 + 0.8 * i / 10); disco(c, cos(h) * 32, -188 + sen(h) * 22, 5.6, PELO); } c.strokeStyle = '#3A2C27'; c.lineWidth = 1.7; for (i = 0; i < 9; i++) { c.beginPath(); c.arc(-22 + i * 5.5, -201 - (i % 2) * 5 - sen(i / 8 * PI) * 3, 2.4, 0.4, 3.6); c.stroke(); }
    // cara
    var fe = p.feliz ? 1 : (t % 4.3 < 0.13 ? 1 : 0), mi = (p.mira || 0) * 2.4; c.strokeStyle = PELO; c.lineCap = 'round'; c.lineWidth = 5.2; c.beginPath(); c.moveTo(-25, -176 - (p.feliz ? 2 : 0)); c.quadraticCurveTo(-17, -182 - (p.feliz ? 2 : 0), -9, -177); c.stroke(); c.beginPath(); c.moveTo(25, -176 - (p.feliz ? 2 : 0)); c.quadraticCurveTo(17, -182 - (p.feliz ? 2 : 0), 9, -177); c.stroke();
    [-1, 1].forEach(function (l) { if (fe) { c.beginPath(); c.arc(l * 16.5, -163, 5.6, PI * 1.12, PI * 1.88); c.lineWidth = 3.6; c.stroke(); } else { oval(c, l * 16.5, -166, 6.6, 4.9, 0, '#fff'); disco(c, l * 16.5 + mi, -165.6, 3.9, PELO); disco(c, l * 16.5 + mi + 1.3, -167.2, 1.2, '#fff'); c.beginPath(); c.arc(l * 16.5, -163.6, 7.4, PI * 1.16, PI * 1.84); c.lineWidth = 2.2; c.stroke(); } });
    oval(c, 0, -154.5, 8.4, 5.6, 0, PIELO); oval(c, 0, -156.6, 6.4, 5, 0, PIEL); c.fillStyle = 'rgba(214,84,60,.3)'; [-1, 1].forEach(function (l) { c.beginPath(); c.ellipse(l * 25, -149, 6.4, 4.6, 0, 0, 2 * PI); c.fill(); });
    var bo = p.boca === undefined ? 0.6 : p.boca; c.beginPath(); c.moveTo(-17, -145); c.quadraticCurveTo(0, -140.5, 17, -145); c.bezierCurveTo(16, -134 + bo * 5, 8, -131 + bo * 6, 0, -131 + bo * 6); c.bezierCurveTo(-8, -131 + bo * 6, -16, -134 + bo * 5, -17, -145); c.closePath(); c.save(); c.fillStyle = '#5B1A1A'; c.fill(); c.clip(); oval(c, 0, -126 + bo * 5, 10, 5, 0, '#E46A6A'); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-18, -147); c.lineTo(18, -147); c.lineTo(16, -138.5); c.quadraticCurveTo(0, -134.5, -16, -138.5); c.closePath(); c.fill(); c.restore(); c.lineWidth = 2; c.strokeStyle = PIELO; c.beginPath(); c.arc(-20, -146, 4, PI * 0.75, PI * 1.35); c.stroke(); c.beginPath(); c.arc(20, -146, 4, PI * 1.65, PI * 2.25); c.stroke(); c.restore();
    // brazo que saluda, por delante de todo
    var m = brazo(c, -80, -82 + resp, 0.3 + sal * 0.95, -0.5 + sal * (3.5 + mov * 1.3) + (1 - sal) * 0.05, sal, -1); c.restore(); c.restore(); return { mano: [x + m[0] * s, y + m[1] * s] };
  };
  N.disco = disco; N.oval = oval; N.azar = azar;
  /* El logo, letra por letra, para que puedan moverse. alza(i) devuelve cuánto sube cada una. */
  var rutas; N.nori = function (c, x, y, ancho, col, alza) { var L = N.LOGO, k = ancho / L.w; rutas = rutas || L.letras.map(function (l) { return new Path2D(l.d); }); c.fillStyle = col; rutas.forEach(function (p, i) { var a = alza ? alza(i) : null; c.save(); c.translate(x, y); c.scale(k, k); if (a) { c.translate(L.letras[i].x, L.h); c.rotate(a.g || 0); c.scale(a.sx || 1, a.sy || 1); c.translate(-L.letras[i].x, -L.h - (a.y || 0)); } c.fill(p, 'evenodd'); c.restore(); }); };
})();
