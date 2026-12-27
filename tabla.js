/* La tabla: cada pieza del pedido cae y se acomoda. La misma tabla es la portada, el carrito y la imagen para compartir. */
(function () {
  'use strict';
  var N = window.N,
    PI = Math.PI,
    C = N.C;
  // Qué se ve por cada renglón del pedido
  N.enTabla = function (lineas, carta) {
    var o = [];
    function p(id) {
      return carta.filter(function (x) {
        return x.id === id;
      })[0];
    }
    function dib(q, v) {
      return Object.assign({}, q.dib, v === 'panko' || v === 'sesamo' ? { fuera: v } : null);
    }
    lineas.forEach(function (l) {
      var q = p(l.prod),
        i,
        k;
      if (!q) return;
      for (i = 0; i < l.n; i++) {
        if (q.bol) o.push({ k: l.id + '|' + i, bol: q.bol });
        else {
          var sb =
            q.sabor &&
            q.sabor.filter(function (x) {
              return x[0] === (l.sel || [])[0];
            })[0];
          for (k = 0; k < q.pz; k++)
            o.push({
              k: l.id + '|' + i + '|' + k,
              d: Object.assign(dib(q, l.var), sb ? { rel: sb[2] } : null),
              chica: q.pz > 5,
            });
        }
      }
    });
    return o;
  };
  // Cada pieza se dibuja una sola vez por tamaño y después se estampa: así 60 piezas no traban un celular lento.
  var SELLOS = {},
    nSellos = 0;
  function sello(q, r) {
    var d = Math.min(2, window.devicePixelRatio || 1),
      R = Math.max(12, Math.ceil((r * d) / 14) * 14),
      k = (q.bol || q.d.rel + q.d.fuera + (q.d.arriba || '') + q.d.palta) + R,
      x = SELLOS[k];
    if (x) return x;
    if (nSellos > 160) {
      SELLOS = {};
      nSellos = 0;
    }
    x = document.createElement('canvas');
    x.width = x.height = Math.ceil(R * 3.4);
    var c = x.getContext('2d');
    if (q.bol) N.bol(c, R * 1.7, R * 1.7, R, q.bol);
    else N.pieza(c, R * 1.7, R * 1.7, R, q.d);
    x.R = R;
    SELLOS[k] = x;
    nSellos++;
    return x;
  }
  function lugares(n, w, h, tope) {
    var mejor = { r: 0 },
      k;
    for (k = 1; k <= n; k++) {
      var f = Math.ceil(n / k),
        r = Math.min(w / (k * 2.14), h / (f * 2.3), tope);
      if (r > mejor.r + 0.01) mejor = { r: r, col: k, fil: f };
    }
    var o = [],
      m = mejor;
    for (var i = 0; i < n; i++) {
      var fi = Math.floor(i / m.col),
        en = fi === m.fil - 1 ? n - fi * m.col : m.col;
      o.push([((i % m.col) - (en - 1) / 2) * m.r * 2.14, (fi - (m.fil - 1) / 2) * m.r * 2.3 + m.r * 0.1]);
    }
    return { r: m.r, p: o };
  }
  function losa(c, x, y, w, h, r) {
    c.beginPath();
    c.roundRect(x, y + h * 0.055 + 3, w, h, r);
    c.fillStyle = '#0E0F12';
    c.fill();
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = '#2B2D35';
    c.fill();
    c.save();
    c.clip();
    c.strokeStyle = 'rgba(253,251,243,.055)';
    c.lineWidth = 2;
    for (var i = 0; i < 7; i++) {
      c.beginPath();
      c.moveTo(x, y + h * (0.1 + i * 0.15));
      c.bezierCurveTo(
        x + w * 0.3,
        y + h * (0.05 + i * 0.15),
        x + w * 0.6,
        y + h * (0.17 + i * 0.15),
        x + w,
        y + h * (0.09 + i * 0.15)
      );
      c.stroke();
    }
    c.restore();
  }
  N.losa = losa;
  /* Las piezas en movimiento. caja: {x,y,w,h}; desde: de dónde salen */
  N.Piezas = function (tope) {
    var P = [],
      caja = null,
      golpes = [];
    return {
      P: P,
      poner: function (lista, b, desde, seco) {
        caja = b;
        var MAX = 75,
          l = lista.slice(0, MAX),
          pos = l.length ? lugares(l.length, b.w * 0.94, b.h * 0.9, tope) : { r: 0, p: [] },
          viejas = {},
          nuevas = 0,
          cx = b.x + b.w / 2,
          cy = b.y + b.h / 2;
        P.forEach(function (q) {
          if (!q.sale) viejas[q.k] = q;
        });
        l.forEach(function (it, i) {
          var q = viejas[it.k];
          if (!q) {
            q = {
              k: it.k,
              giro: Math.sin(i * 7.3) * 0.5 * 0.28,
              t: seco ? 9 : -nuevas * 0.042,
              x: cx + pos.p[i][0],
              y: cy + pos.p[i][1],
              r: pos.r,
              d0: desde ? [desde[0], desde[1]] : [cx + pos.p[i][0], cy + pos.p[i][1]],
              alto: !desde,
              sq: 0,
              vx: 0,
              vy: 0,
            };
            P.push(q);
            nuevas++;
          }
          delete viejas[it.k];
          q.d = it.d;
          q.bol = it.bol;
          q.tx = cx + pos.p[i][0];
          q.ty = cy + pos.p[i][1];
          q.tr = pos.r;
          if (seco) {
            q.x = q.tx;
            q.y = q.ty;
            q.r = q.tr;
          }
        });
        for (var k in viejas) {
          if (seco) P.splice(P.indexOf(viejas[k]), 1);
          else {
            viejas[k].sale = 0.001;
          }
        }
        return nuevas;
      },
      paso: function (dt) {
        // devuelve cuántas tocaron la tabla en este cuadro
        var g = 0,
          i,
          q;
        for (i = P.length - 1; i >= 0; i--) {
          q = P[i];
          if (q.sale) {
            q.sale += dt * 5;
            if (q.sale >= 1) P.splice(i, 1);
            continue;
          }
          var a = q.t;
          q.t += dt;
          if (a < 0.42 && q.t >= 0.42) {
            g++;
            q.sq = 1;
            golpes.push([q.tx, q.ty]);
          }
          if (!q.mano) {
            q.vx += ((q.tx - q.x) * 210 - q.vx * 24) * dt;
            q.vy += ((q.ty - q.y) * 210 - q.vy * 24) * dt;
            q.x += q.vx * dt;
            q.y += q.vy * dt;
          }
          q.r += (q.tr - q.r) * Math.min(1, dt * 11);
          q.sq *= Math.exp(-9 * dt);
        }
        if (golpes.length) {
          golpes.forEach(function (h) {
            P.forEach(function (o) {
              var dx = o.x - h[0],
                dy = o.y - h[1],
                d = Math.hypot(dx, dy);
              if (d > 1 && d < o.r * 3.2 && o.t > 0.6) {
                var f = 60 * (1 - d / (o.r * 3.2));
                o.vx += (dx / d) * f;
                o.vy += (dy / d) * f;
              }
            });
          });
          golpes = [];
        }
        return g;
      },
      quietas: function () {
        return !P.some(function (q) {
          return (
            q.t < 1.1 ||
            q.sale ||
            q.mano ||
            Math.abs(q.x - q.tx) + Math.abs(q.y - q.ty) + Math.abs(q.r - q.tr) > 0.4 ||
            q.sq > 0.02
          );
        });
      },
      dibujar: function (c) {
        P.forEach(function (q) {
          una(c, q, true);
        });
        P.forEach(function (q) {
          if (q.t >= 0.42 && !q.mano) una(c, q);
        });
        P.forEach(function (q) {
          if (q.t < 0.42 || q.mano) una(c, q);
        });
      },
    };
    function una(c, q, sombra) {
      if (q.t < 0) return;
      var u = Math.min(1, q.t / 0.42),
        al = q.alto ? (1 - u * u) * q.r * 3 : 4 * u * (1 - u) * 120 + (q.mano ? 16 : 0),
        x = q.d0[0] + (q.x - q.d0[0]) * u,
        y = q.d0[1] + (q.y - q.d0[1]) * u,
        s = (q.alto ? 1 + (1 - u * u) * 0.75 : 0.72 + 0.28 * u + al / 420) * (q.sale ? 1 - q.sale : 1),
        r = q.r * s;
      if (u >= 1) {
        x = q.x;
        y = q.y;
      }
      if (sombra) {
        if (u < 0.25) return;
        N.oval(
          c,
          x + r * 0.1 + al * 0.12,
          y + r * 0.2 + al * 0.3,
          r * 1.02,
          r * 0.98,
          0,
          'rgba(0,0,0,' + (0.3 * u) / (1 + al / 70) + ')'
        );
        return;
      }
      if (!q.alto || q.mano) y -= al * 0.55;
      c.save();
      if (q.alto) c.globalAlpha = Math.min(1, u * 5);
      c.translate(x, y);
      c.scale(1 + q.sq * 0.14, 1 - q.sq * 0.16);
      var z = sello(q, q.tr),
        g = ((r * (q.bol ? 1.02 : 0.94)) / z.R) * z.width;
      if (!q.bol) c.rotate(q.giro + (1 - u) * 2.6);
      c.drawImage(z, -g / 2, -g / 2, g, g);
      c.restore();
    }
  };
  function lienzo(cv) {
    var d = Math.min(2, window.devicePixelRatio || 1),
      r = cv.getBoundingClientRect();
    cv.width = Math.round(r.width * d);
    cv.height = Math.round(r.height * d);
    var c = cv.getContext('2d');
    return { c: c, w: r.width, h: r.height, d: d };
  }
  function motor(cv, dibujar, seguir) {
    var vista = false,
      viva = false,
      ult = 0;
    function cuadro(ms) {
      if (!vista) {
        viva = false;
        return;
      }
      var dt = Math.min(0.034, (ms - ult) / 1000 || 0.016);
      ult = ms;
      dibujar(dt);
      if (seguir()) requestAnimationFrame(cuadro);
      else viva = false;
    }
    function andar() {
      if (vista && !viva) {
        viva = true;
        ult = performance.now();
        requestAnimationFrame(cuadro);
      }
    }
    if (window.IntersectionObserver)
      new IntersectionObserver(function (l) {
        vista = l[l.length - 1].isIntersecting;
        if (vista) andar();
      }).observe(cv);
    else vista = true;
    return andar;
  }
  /* Tabla sola: para la barra, el costado y la hoja del pedido */
  N.tablita = function (cv, tope, conTexto) {
    var L = null,
      S = N.Piezas(tope),
      lista = [],
      t = 0,
      andar;
    function caja() {
      var m = Math.max(3, L.w * 0.02);
      return { x: m, y: m, w: L.w - 2 * m, h: L.h - 2 * m - L.h * 0.05 - 3 };
    }
    function dibujar(dt) {
      if (!L || !L.w) return;
      t += dt;
      S.paso(dt);
      var c = L.c,
        b = caja();
      c.setTransform(L.d, 0, 0, L.d, 0, 0);
      c.clearRect(0, 0, L.w, L.h);
      losa(c, b.x, b.y, b.w, b.h, Math.min(26, b.h * 0.2));
      if (!lista.length && conTexto) {
        c.fillStyle = 'rgba(253,251,243,.85)';
        c.font = '600 16px Poppins';
        c.textAlign = 'center';
        c.fillText('Tu tabla está vacía', L.w / 2, L.h / 2 + 4);
      }
      c.save();
      c.beginPath();
      c.rect(0, 0, L.w, L.h);
      c.clip();
      S.dibujar(c);
      c.restore();
    }
    function medir() {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      L = lienzo(cv);
      S.poner(lista, caja(), null, true);
      dibujar(0);
    }
    andar = motor(cv, dibujar, function () {
      return !S.quietas();
    });
    if (window.ResizeObserver) new ResizeObserver(medir).observe(cv);
    medir();
    return {
      poner: function (l) {
        lista = l;
        if (!L) medir();
        if (!L) return;
        S.poner(l, caja(), null, N.quieto());
        dibujar(0);
        andar();
      },
      medir: medir,
    };
  };
  /* Portada: Adán, las letras y la tabla */
  N.barra = function (cv, plano) {
    var L = null,
      M = null,
      S = N.Piezas(46),
      lista = [],
      t = 0,
      ani = { saluda: 1, lanza: 0, feliz: 0, letras: 0 },
      hasta = 0,
      tl,
      andar,
      tomada = null,
      mira = 0,
      mx = 0,
      salto = [0, 0, 0, 0];
    function medir() {
      var r = cv.getBoundingClientRect();
      if (!r.width) return;
      L = lienzo(cv);
      M = plano(r);
      S.poner(lista, M.tabla, mano(), true);
      dibujar(0);
      andar();
    }
    function mano() {
      return [M.adan.x + 96 * M.adan.s, M.adan.y - 34 * M.adan.s];
    }
    function dibujar(dt) {
      if (!L) return;
      t += dt;
      var g = S.paso(dt),
        c = L.c,
        i,
        a = M.adan;
      if (g) for (i = 0; i < 4; i++) salto[i] = Math.min(1, salto[i] + 0.28);
      for (i = 0; i < 4; i++) salto[i] *= Math.exp(-5 * dt);
      mira += (mx - mira) * Math.min(1, dt * 6);
      c.setTransform(L.d, 0, 0, L.d, 0, 0);
      c.fillStyle = C.naranja;
      c.fillRect(0, 0, L.w, L.h);
      N.nori(c, M.nori.x, M.nori.y, M.nori.w, C.crema, function (i) {
        var u = Math.max(0, Math.min(1, ani.letras * 1.6 - i * 0.2)),
          e = 1 - Math.pow(1 - u, 3),
          w = N.quieto() ? 0 : Math.sin(t * 1.5 + i * 0.9) * 0.012;
        return {
          y: -(1 - e) * 420 + Math.abs(Math.sin(t * 9 + i)) * salto[i] * 9,
          g: w,
          sy: 1 + salto[i] * 0.05,
        };
      });
      var s = t < hasta || ani.saluda;
      N.adan(
        c,
        a.x,
        a.y,
        a.s,
        {
          saluda: ani.saluda,
          lanza: ani.lanza,
          feliz: ani.feliz > 0.5 || (ani.saluda > 0.6 && t % 3.4 < 1.5),
          boca: 0.55 + 0.45 * Math.max(ani.saluda, ani.feliz),
          cab: Math.sin(t * 2) * 0.03 * (s ? 1 : 0.4) + mira * 0.05,
          mira: mira,
        },
        t
      );
      c.beginPath();
      c.moveTo(M.loma.x0, M.loma.y1);
      c.quadraticCurveTo((M.loma.x0 + M.loma.x1) / 2, M.loma.y1 - M.loma.alto * 2, M.loma.x1, M.loma.y1);
      c.lineTo(M.loma.x1, L.h + 5);
      c.lineTo(M.loma.x0, L.h + 5);
      c.closePath();
      c.fillStyle = C.crema;
      c.fill();
      var b = M.tabla;
      losa(c, b.x, b.y, b.w, b.h, 24);
      if (!lista.length) {
        c.save();
        c.globalAlpha = 0.5;
        c.setLineDash([5, 9]);
        c.lineCap = 'round';
        c.lineWidth = 2.5;
        c.strokeStyle = C.crema;
        var k = Math.min(b.h * 0.3, b.w * 0.085),
          n = Math.max(3, Math.min(5, Math.floor(b.w / (k * 2.7))));
        for (i = 0; i < n; i++) {
          c.beginPath();
          c.arc(b.x + (b.w * (i + 0.5)) / n, b.y + b.h / 2, k, 0, 2 * PI);
          c.stroke();
        }
        c.restore();
      }
      S.dibujar(c);
    }
    andar = motor(cv, dibujar, function () {
      return !N.quieto() || !S.quietas();
    });
    function servir() {
      if (N.quieto() || !window.gsap) return;
      if (tl) tl.kill();
      tl = gsap.timeline();
      tl.to(ani, { saluda: 0, duration: 0.2, ease: 'power2.out' }, 0)
        .to(ani, { lanza: 1, duration: 0.14, ease: 'power2.out' }, 0)
        .to(ani, { feliz: 1, duration: 0.1 }, 0.1)
        .to(ani, { lanza: 0, duration: 0.5, ease: 'power2.inOut' }, 0.62)
        .to(ani, { feliz: 0, duration: 0.1 }, 1.9)
        .to(ani, { saluda: 1, duration: 0.5, ease: 'back.out(1.6)' }, 3.4);
    }
    function pos(e) {
      var r = cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    function sobre(p) {
      for (var i = S.P.length - 1; i >= 0; i--) {
        var q = S.P[i];
        if (q.t > 0.5 && Math.hypot(p[0] - q.x, p[1] - q.y) < Math.max(22, q.r)) return q;
      }
    }
    // Las piezas se pueden correr con el dedo: siguen al dedo y al soltar vuelven solas a su lugar.
    cv.addEventListener('pointerdown', function (e) {
      if (!M) return;
      var p = pos(e),
        q = sobre(p);
      if (!q) {
        var a = M.adan;
        if (Math.abs(p[0] - a.x) < 100 * a.s && p[1] < a.y && p[1] > a.y - 220 * a.s) saludar();
        return;
      }
      e.preventDefault();
      try {
        cv.setPointerCapture(e.pointerId);
      } catch (x) {
        /* sin captura */
      }
      tomada = { id: e.pointerId, q: q, dx: q.x - p[0], dy: q.y - p[1] };
      q.mano = true;
      q.vx = q.vy = 0;
      andar();
    });
    cv.addEventListener(
      'touchstart',
      function (e) {
        var a = e.touches[0];
        if (M && a && sobre(pos(a))) e.preventDefault();
      },
      { passive: false }
    );
    cv.addEventListener('pointermove', function (e) {
      if (!M) return;
      var p = pos(e);
      mx = Math.max(-1, Math.min(1, (p[0] - M.adan.x) / 260));
      if (!tomada) {
        if (e.pointerType === 'mouse') cv.style.cursor = sobre(p) ? 'grab' : '';
        return;
      }
      var x = p[0] + tomada.dx,
        y = p[1] + tomada.dy;
      tomada.q.vx = (x - tomada.q.x) * 30;
      tomada.q.vy = (y - tomada.q.y) * 30;
      tomada.q.x = x;
      tomada.q.y = y;
    });
    function fin(e) {
      if (!tomada || e.pointerId !== tomada.id) return;
      tomada.q.mano = false;
      tomada.q.sq = 0.7;
      tomada = null;
      andar();
    }
    cv.addEventListener('pointerup', fin);
    cv.addEventListener('pointercancel', fin);
    function saludar() {
      if (N.quieto() || !window.gsap) return;
      if (tl) tl.kill();
      ani.lanza = 0;
      tl = gsap.timeline();
      tl.fromTo(ani, { saluda: 0 }, { saluda: 1, duration: 0.45, ease: 'back.out(1.7)' }, 0)
        .to(ani, { feliz: 1, duration: 0.05 }, 0)
        .to(ani, { feliz: 0, duration: 0.05 }, 1.8);
      andar();
    }
    if (window.ResizeObserver) {
      var w0 = 0;
      new ResizeObserver(function () {
        var w = cv.clientWidth + cv.clientHeight;
        if (w !== w0) {
          w0 = w;
          medir();
        }
      }).observe(cv);
    }
    return {
      medir: medir,
      saludar: saludar,
      entrar: function () {
        if (N.quieto() || !window.gsap) {
          ani.letras = 1;
          dibujar(0);
          return;
        }
        gsap.fromTo(ani, { letras: 0 }, { letras: 1, duration: 0.9, ease: 'none' });
      },
      poner: function (l) {
        lista = l;
        if (!L) return;
        var n = S.poner(l, M.tabla, mano(), N.quieto());
        if (n) servir();
        dibujar(0);
        andar();
      },
      listas: function () {
        return S.P.length;
      },
    };
  };
  /* Adán suelto, para otras partes de la página */
  N.adanSuelto = function (cv, pose) {
    var L = null,
      t = 0.4;
    function dibujar(dt) {
      if (!L) return;
      t += dt;
      var c = L.c,
        s = Math.min(L.h / 222, L.w / 285);
      c.setTransform(L.d, 0, 0, L.d, 0, 0);
      c.clearRect(0, 0, L.w, L.h);
      N.adan(
        c,
        L.w / 2 + 12 * s,
        L.h,
        s,
        Object.assign({ saluda: 1, feliz: t % 3.6 < 1.7, boca: 1 }, pose),
        t
      );
    }
    var andar = motor(cv, dibujar, function () {
      return !N.quieto();
    });
    function medir() {
      var r = cv.getBoundingClientRect();
      if (r.width) {
        L = lienzo(cv);
        dibujar(0);
        andar();
      }
    }
    if (window.ResizeObserver) new ResizeObserver(medir).observe(cv);
    medir();
  };
  /* La imagen para compartir */
  N.postal = function (lista, pie) {
    var cv = document.createElement('canvas'),
      c;
    cv.width = 1080;
    cv.height = 1350;
    c = cv.getContext('2d');
    c.fillStyle = C.naranja;
    c.fillRect(0, 0, 1080, 1350);
    N.nori(c, 190, 70, 700, C.crema);
    N.adan(c, 540, 640, 1.55, { saluda: 1, feliz: 1, boca: 1 }, 0.2);
    c.beginPath();
    c.moveTo(-60, 700);
    c.quadraticCurveTo(540, 560, 1140, 700);
    c.lineTo(1140, 1360);
    c.lineTo(-60, 1360);
    c.closePath();
    c.fillStyle = C.crema;
    c.fill();
    losa(c, 70, 690, 940, 470, 60);
    var S = N.Piezas(110);
    S.poner(lista, { x: 90, y: 705, w: 900, h: 440 }, null, true);
    S.dibujar(c);
    c.fillStyle = C.negro;
    c.textAlign = 'center';
    c.font = '62px Caprasimo';
    c.fillText(pie, 540, 1268);
    c.font = '600 32px Poppins';
    c.fillText('Nori en MOMA, España 85', 540, 1320);
    return cv;
  };
})();
