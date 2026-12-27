/* Simulación local. En producción las reglas, los permisos y el guardado requieren un servidor. */
(function () {
  'use strict';
  var N = window.N,
    CLAVE = 'nori-demo-2',
    memoria = null;
  function err(c, x) {
    return Object.assign(new Error(c), { code: c }, x || {});
  }
  function copia(x) {
    return JSON.parse(JSON.stringify(x));
  }
  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }
  function uno(l, id) {
    return l.filter(function (x) {
      return x.id === id;
    })[0];
  }

  /* ---------- Carta: tal cual la historia "Nuestra Carta" de @noririogallegos (4 de julio) ---------- */
  var T = [
      ['sesamo', 'Sésamo'],
      ['panko', 'Panko'],
    ],
    FC = [
      ['frio', 'Frío'],
      ['caliente', 'Caliente'],
    ];
  function cl(id, nom, a, b, rel) {
    return {
      id: id,
      cat: 'clasicos',
      nombre: nom,
      pz: 5,
      var: T,
      precio: { sesamo: a, panko: b },
      dib: { rel: rel, fuera: 'sesamo' },
    };
  }
  function vip(id, nom, p, desc, dib) {
    return { id: id, cat: 'vip', nombre: nom, pz: 5, precio: p, desc: desc, dib: dib };
  }
  function carta() {
    return [
      {
        id: 'promo-clasicos',
        cat: 'promos',
        nombre: 'Promo 15 Maki Clásicos',
        pz: 15,
        var: T,
        precio: { sesamo: 20000, panko: 22000 },
        dib: { rel: 'queso', fuera: 'sesamo' },
      },
      {
        id: 'promo-vip',
        cat: 'promos',
        nombre: 'Promo 15 Vip Maki',
        pz: 15,
        precio: 39000,
        dib: { rel: 'queso', fuera: 'sesamo' },
      },
      cl('kani', 'Kani', 8500, 9500, 'kani'),
      cl('tori', 'Tori furai', 8500, 9500, 'tori'),
      cl('sakana', 'Sakana furai', 8500, 9500, 'sakana'),
      cl('ebifurai', 'Ebi furai', 10000, 11000, 'ebifurai'),
      cl('ebi', 'Ebi', 10000, 11000, 'ebi'),
      cl('bejitarian', 'Bejitarian', 8500, 9000, 'veg'),
      vip('tuna', 'Tuna', 16500, 'Sésamo, topping atún.', { rel: 'atun', fuera: 'sesamo', arriba: 'atun' }),
      vip(
        'acevichado',
        'Acevichado',
        15000,
        'Kanikama, palta, queso, cebollín, en tempura con ceviche de pescado y salsa acevichada.',
        { rel: 'kani', fuera: 'tempura', arriba: 'ceviche' }
      ),
      vip(
        'tiger',
        'Tiger roll',
        16000,
        'Salmón, queso, verdeo en tempura con topping ceviche salmón y salsa Spicy.',
        { rel: 'salmon', fuera: 'tempura', arriba: 'cevichesalmon', palta: false }
      ),
      vip(
        'alaska',
        'Alaska roll',
        16000,
        'Salmón, palta, queso, verdeo envuelto en salmón, wakame y caviar.',
        { rel: 'salmon', fuera: 'salmon', arriba: 'wakame' }
      ),
      vip('avocado', 'Avocado', 16000, 'Ebi camarón envuelto en palta, topping cebolla crispy y salsa.', {
        rel: 'ebi',
        fuera: 'palta',
        arriba: 'crispy',
      }),
      vip('tako', 'Tako', 16500, 'Pulpo, queso, verdeo en tempura con topping de pulpo y salsa.', {
        rel: 'pulpo',
        fuera: 'tempura',
        arriba: 'pulpo',
        palta: false,
      }),
      vip(
        'fuji',
        'Fuji',
        16000,
        'Camarón tempura, verdeo, queso, cubierto con massago, topping de camarón y salsa Fuji.',
        { rel: 'ebifurai', fuera: 'massago', arriba: 'camaron', palta: false }
      ),
      {
        id: 'handroll',
        cat: 'handroll',
        nombre: 'Hand roll',
        pz: 10,
        var: FC,
        sabor: [
          ['kani', 'Kani', 'kani'],
          ['ebi', 'Ebi', 'ebi'],
          ['sake', 'Sake', 'salmon'],
          ['bejitarian', 'Bejitarian', 'veg'],
          ['avocado', 'Avocado', 'veg'],
        ],
        precio: { frio: 12000, caliente: 14000 },
        desc: 'Queso y alga.',
        dib: { rel: 'salmon', fuera: 'alga' },
      },
      { id: 'pollo', cat: 'entradas', nombre: 'Pollo agridulce', precio: 10000, bol: 'pollo' },
      {
        id: 'pescablanca',
        cat: 'entradas',
        nombre: 'Ceviche de pesca blanca',
        precio: 12000,
        bol: 'ceviche',
      },
      { id: 'mixto', cat: 'entradas', nombre: 'Ceviche mixto', precio: 14000, bol: 'mixto' },
      { id: 'papas', cat: 'entradas', nombre: 'Papas dinamita', precio: 12000, bol: 'papas' },
      { id: 'camaron', cat: 'entradas', nombre: 'Camarón apanado', precio: 12000, bol: 'camaron' },
      {
        id: 'gohan',
        cat: 'gohan',
        nombre: 'Gohan',
        precio: 12000,
        desc: 'Base, proteína y topping.',
        bol: 'gohan',
      },
    ].map(function (p) {
      p.activo = true;
      p.agotado = null;
      return p;
    });
  }
  function semilla() {
    var h = N.hoy(),
      s = {
        v: 1,
        carta: carta(),
        hechos: {},
        historial: [],
        consultas: [],
        pedidos: [],
        cerrada: null,
        feriados: [],
      },
      k = 0;
    s.ajustes = {
      wa: '5492966509535',
      ig: 'https://www.instagram.com/noririogallegos/',
      lugar: 'MOMA Food Hall',
      direccion: 'España 85, Río Gallegos',
      saludo: '¡Hola! Soy Adán.',
      titulo: '¿Cuántos son hoy?',
      auto: false,
      retencion: 20,
      demora: 40,
      paso: 30,
      maxPedidos: 6,
      maxPiezas: 90,
      porPersona: 10,
      modos: { retiro: true, aca: true, envio: true },
      zonas: [],
      pagos: [],
      horario: [0, 1, 2, 3, 4, 5, 6].map(function () {
        return [720, 1410];
      }),
      horarioEjemplo: true,
    };
    s.novedades = [
      {
        id: 'promo15',
        titulo: 'Promo 15 unidades',
        texto: 'Maki clásicos con sésamo o panko, y Vip maki.',
        prod: 'promo-clasicos',
        desde: h,
        hasta: N.sumar(h, 45),
        estado: 'publicada',
      },
      {
        id: 'eventos',
        titulo: 'Sushi para tu cumple',
        texto: 'Contanos cuántos son y armamos la propuesta.',
        prod: null,
        desde: h,
        hasta: N.sumar(h, 45),
        estado: 'borrador',
      },
    ];
    function ped(nom, lin, modo, dia, ini, est, x) {
      var l = lin.map(function (q) {
          return { id: uid(), prod: q[0], var: q[1] || null, n: q[2] || 1, sel: q[3] || null };
        }),
        t = cotizar(s, l, { modo: modo });
      s.pedidos.push(
        Object.assign(
          {
            id: uid(),
            codigo: codigo(s),
            lineas: t.lineas,
            total: t.total,
            piezas: t.piezas,
            modo: modo,
            fecha: N.sumar(h, dia),
            ini: ini,
            nombre: nom + ' (ejemplo)',
            tel: '29660001' + (10 + k),
            estado: est,
            origen: 'web',
            creado: Date.now() - ++k * 24e4,
            vence: est === 'nuevo' ? Date.now() + 16 * 6e4 : null,
          },
          x || {}
        )
      );
    }
    var b = Math.min(1380, Math.max(720, Math.ceil((N.ahora() + 40) / 30) * 30));
    ped(
      'Marina',
      [
        ['promo-clasicos', 'sesamo'],
        ['handroll', 'frio', 1, ['sake']],
      ],
      'retiro',
      0,
      b,
      'nuevo'
    );
    ped('Lucas', [['alaska'], ['tuna'], ['papas']], 'envio', 0, b, 'preparando', {
      direccion: 'Calle de ejemplo 123',
    });
    ped('Sole', [['promo-vip']], 'aca', 0, Math.min(1380, b + 30), 'confirmado', { alergia: 'Maní' });
    ped('Fede', [['kani', 'panko', 2]], 'retiro', 1, 1260, 'nuevo');
    s.consultas.push({
      id: uid(),
      codigo: codigo(s),
      fecha: N.sumar(h, 13 - N.dow(h)),
      personas: 20,
      motivo: 'Cumpleaños',
      nombre: 'Vale (ejemplo)',
      tel: '2966000190',
      estado: 'nueva',
      creado: Date.now() - 6e6,
    });
    return s;
  }

  /* ---------- Guardado ---------- */
  function datosValidos(s) {
    if (!s || s.v !== 1 || !s.hechos || typeof s.hechos !== 'object' || !s.ajustes) return false;
    if (
      !['carta', 'pedidos', 'consultas', 'novedades', 'historial', 'feriados'].every(function (k) {
        return (
          Array.isArray(s[k]) &&
          s[k].every(function (x) {
            return x != null;
          })
        );
      })
    )
      return false;
    if (
      !s.pedidos.every(function (p) {
        return Array.isArray(p.lineas);
      })
    )
      return false;
    try {
      validarAjustes(s.ajustes);
      return true;
    } catch (e) {
      return false;
    }
  }
  function leer() {
    var s = memoria && copia(memoria),
      ya = Date.now(),
      c = false;
    if (!s) {
      try {
        s = JSON.parse(localStorage.getItem(CLAVE));
      } catch (e) {
        s = null;
      }
    }
    if (!datosValidos(s)) {
      // Reservar una copia local si la estructura está dañada.
      if (s) {
        try {
          localStorage.setItem(CLAVE + '-respaldo', JSON.stringify(s));
        } catch (e) {
          memoria = semilla();
          return copia(memoria);
        }
      }
      s = semilla();
      guardar(s, true);
    }
    s.pedidos.forEach(function (p) {
      if (p.estado === 'nuevo' && p.vence && p.vence <= ya) {
        p.estado = 'vencido';
        c = true;
      }
    });
    if (c) guardar(s, true);
    return s;
  }
  function guardar(s, callado) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(s));
      memoria = null;
    } catch (e) {
      memoria = copia(s);
    }
    if (!callado)
      setTimeout(function () {
        window.dispatchEvent(new Event('nori:cambio'));
      }, 0);
  }
  window.addEventListener('storage', function (e) {
    if (e.key === CLAVE) window.dispatchEvent(new Event('nori:cambio'));
  });
  function pronto(v) {
    return new Promise(function (r) {
      setTimeout(function () {
        r(copia(v));
      }, 25);
    });
  }
  function op(f) {
    return new Promise(function (ok, no) {
      setTimeout(function () {
        try {
          var s = leer(),
            r = f(s);
          guardar(s);
          ok(copia(r === undefined ? true : r));
        } catch (e) {
          if (!e.code) console.error(e);
          no(e);
        }
      }, 45);
    });
  }
  function anotar(s, que, cod) {
    s.historial.unshift({ cuando: Date.now(), quien: N.rol || 'Web', que: que, codigo: cod || '' });
    s.historial.length = Math.min(200, s.historial.length);
  }
  function codigo(s) {
    var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
      c,
      i;
    do {
      c = 'NORI-';
      for (i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)];
    } while (
      s.pedidos.concat(s.consultas).some(function (p) {
        return p.codigo === c;
      })
    );
    return c;
  }

  /* ---------- Precios: siempre los guardados, nunca los que manda la pantalla ---------- */
  function hay(p) {
    return p && p.activo && p.agotado !== N.hoy();
  }
  function precioDe(p, v) {
    return typeof p.precio === 'number' ? p.precio : p.precio[v];
  }
  function nombreVar(p, v) {
    var x = (p.var || []).filter(function (y) {
      return y[0] === v;
    })[0];
    return x ? x[1] : '';
  }
  N.maxLineas = 40;
  N.lineaValida = function (l, p) {
    if (!l || !p || !Number.isInteger(l.n) || l.n < 1 || l.n > 30) return false;
    if (
      p.var
        ? !p.var.some(function (v) {
            return v[0] === l.var;
          })
        : l.var != null
    )
      return false;
    if (!p.sabor) return l.sel == null;
    return (
      Array.isArray(l.sel) &&
      l.sel.length === 1 &&
      p.sabor.some(function (x) {
        return x[0] === l.sel[0];
      })
    );
  };
  function cotizar(s, lineas, ent) {
    var falta = [],
      out = [],
      total = 0,
      piezas = 0;
    if (!Array.isArray(lineas)) throw err('vacio');
    if (lineas.length > N.maxLineas) throw err('limite');
    lineas.forEach(function (l) {
      var p = l && uno(s.carta, l.prod);
      if (!N.lineaValida(l, p)) throw err('linea');
      var n = l.n,
        sel = null,
        det = '';
      if (p.sabor) {
        sel = [l.sel[0]];
        det = p.sabor.find(function (x) {
          return x[0] === sel[0];
        })[1];
      }
      if (!hay(p)) falta.push({ id: l.id, prod: p.id, nombre: p.nombre });
      var pr = precioDe(p, l.var),
        pz = (p.pz || 0) * n;
      total += pr * n;
      piezas += pz;
      out.push({
        id: l.id,
        prod: p.id,
        nombre: p.nombre,
        var: l.var || null,
        varNombre: nombreVar(p, l.var),
        sel: sel,
        detalle: det,
        nota: String(l.nota || '').slice(0, 120),
        n: n,
        pz: pz,
        precio: pr,
        sub: pr * n,
      });
    });
    var envio = 0,
      zona = null,
      consultar = false;
    if (ent && ent.modo === 'envio') {
      zona = ent.zona ? uno(s.ajustes.zonas, ent.zona) : null;
      if (zona) envio = zona.costo;
      else consultar = true;
    }
    return {
      lineas: out,
      subtotal: total,
      envio: envio,
      zona: zona ? zona.nombre : null,
      envioAConsultar: consultar,
      total: total + envio,
      piezas: piezas,
      falta: falta,
    };
  }

  /* ---------- Horarios y capacidad ---------- */
  var VIVOS = ['nuevo', 'confirmado', 'preparando', 'listo', 'camino', 'entregado'];
  function horas(s, f) {
    return s.feriados.indexOf(f) >= 0 || s.cerrada === f ? null : s.ajustes.horario[N.dow(f)];
  }
  function uso(s, f, m, salvo) {
    var a = { ped: 0, pz: 0 };
    s.pedidos.forEach(function (p) {
      if (p.id !== salvo && p.fecha === f && p.ini === m && VIVOS.indexOf(p.estado) >= 0) {
        a.ped++;
        a.pz += p.piezas;
      }
    });
    return a;
  }
  function franjas(s, f, pz, libre) {
    var h = horas(s, f),
      o = [],
      A = s.ajustes,
      m;
    if (!h || !N.fechaValida(f) || !Number.isInteger(A.paso) || A.paso < 1) return o;
    for (m = h[0]; m <= h[1]; m += A.paso) {
      if (!libre && (f < N.hoy() || (f === N.hoy() && m < N.ahora() + A.demora))) continue;
      var u = uso(s, f, m);
      o.push({
        ini: m,
        libre: u.ped < A.maxPedidos && u.pz + (pz || 0) <= A.maxPiezas,
        ped: u.ped,
        pz: u.pz,
      });
    }
    return o;
  }
  function persona(p) {
    var n = String(p.nombre || '')
        .replace(/\s+/g, ' ')
        .trim(),
      t = N.tel(p.tel);
    if (n.length < 2 || n.length > 60 || /[<>@\/\d]/.test(n)) throw err('nombre');
    if (!t) throw err('tel');
    return { nombre: n, tel: t };
  }
  function publica(p) {
    p = copia(p);
    delete p.agotado;
    return p;
  }

  function validarEntrega(A, p) {
    if (!Object.prototype.hasOwnProperty.call(N.MODO, p.modo) || A.modos[p.modo] !== true) throw err('modo');
    if (p.modo !== 'envio') return '';
    var direccion = String(p.direccion || '')
      .replace(/\s+/g, ' ')
      .trim();
    if (direccion.length < 5 || direccion.length > 140) throw err('direccion');
    return direccion;
  }

  function validarAjustes(a) {
    var rangos = {
      paso: [5, 240],
      retencion: [1, 1440],
      porPersona: [1, 60],
      demora: [0, 1440],
      maxPiezas: [0, 9999],
      maxPedidos: [0, 99],
    };
    Object.keys(rangos).forEach(function (campo) {
      var valor = a[campo],
        rango = rangos[campo];
      if (!Number.isInteger(valor) || valor < rango[0] || valor > rango[1]) throw err('ajustes');
    });
    if (typeof a.wa !== 'string' || !/^549[0-9]{10}$/.test(a.wa) || !Array.isArray(a.pagos))
      throw err('ajustes');
    if (
      !Array.isArray(a.horario) ||
      a.horario.length !== 7 ||
      !a.horario.every(function (h) {
        return (
          h === null ||
          (Array.isArray(h) &&
            h.length === 2 &&
            h.every(Number.isInteger) &&
            h[0] >= 0 &&
            h[0] < h[1] &&
            h[1] < 1440)
        );
      })
    )
      throw err('ajustes');
    if (
      !Object.keys(N.MODO).some(function (modo) {
        return a.modos && a.modos[modo] === true;
      })
    )
      throw err('ajustes');
    if (
      !Array.isArray(a.zonas) ||
      !a.zonas.every(function (z) {
        return z && z.id && z.nombre && Number.isSafeInteger(z.costo) && z.costo >= 0 && z.costo <= 1e6;
      })
    )
      throw err('ajustes');
  }
  N.db = {
    demo: true,
    /* ----- Lo que ve cualquiera: nunca nombres, celulares ni direcciones ----- */
    sitio: function () {
      var s = leer(),
        h = N.hoy(),
        A = copia(s.ajustes),
        hh = horas(s, h),
        ya = N.ahora();
      return pronto({
        ajustes: A,
        carta: s.carta
          .filter(function (p) {
            return p.activo;
          })
          .map(function (p) {
            var q = publica(p);
            q.agotado = !hay(p);
            return q;
          }),
        novedades: s.novedades.filter(function (n) {
          return n.estado === 'publicada' && n.desde <= h && (!n.hasta || n.hasta >= h);
        }),
        abierta: !!hh && ya >= hh[0] && ya <= hh[1],
        hoy: hh,
        cerradaHoy: s.cerrada === h || s.feriados.indexOf(h) >= 0,
      });
    },
    cotizar: function (l, e) {
      return new Promise(function (ok, no) {
        setTimeout(function () {
          try {
            ok(copia(cotizar(leer(), l, e)));
          } catch (x) {
            no(x);
          }
        }, 10);
      });
    },
    franjas: function (f, pz) {
      return pronto(franjas(leer(), f, pz));
    },
    proxima: function (pz) {
      var s = leer(),
        f = N.hoy(),
        i,
        l;
      for (i = 0; i < 15; i++, f = N.sumar(f, 1)) {
        l = franjas(s, f, pz).filter(function (x) {
          return x.libre;
        });
        if (l.length) return pronto({ fecha: f, ini: l[0].ini });
      }
      return pronto(null);
    },
    pedir: function (p) {
      return op(function (s) {
        var clave = 'pedido:' + p.clave;
        if (p.clave && s.hechos[clave]) return s.hechos[clave];
        if (!p.lineas || !p.lineas.length) throw err('vacio');
        var A = s.ajustes,
          dir = validarEntrega(A, p);
        var c = cotizar(s, p.lineas, p);
        if (c.falta.length) throw err('agotado', { falta: c.falta });
        if (p.totalVisto !== undefined && p.totalVisto !== c.total) throw err('precio', { total: c.total });
        if (!N.fechaValida(p.fecha) || p.fecha > N.sumar(N.hoy(), 14)) throw err('franja');
        var fr = franjas(s, p.fecha, c.piezas).filter(function (x) {
          return x.ini === p.ini;
        })[0];
        if (!fr) throw err('cerrado');
        if (!fr.libre) throw err('lleno');
        var q = persona(p);
        if (
          s.pedidos.filter(function (x) {
            return x.tel === q.tel && x.estado === 'nuevo';
          }).length >= 3
        )
          throw err('muchos');
        var o = {
          id: uid(),
          codigo: codigo(s),
          lineas: c.lineas,
          total: c.total,
          envio: c.envio,
          envioAConsultar: c.envioAConsultar,
          piezas: c.piezas,
          modo: p.modo,
          zona: c.zona,
          fecha: p.fecha,
          ini: p.ini,
          nombre: q.nombre,
          tel: q.tel,
          direccion: dir,
          alergia: String(p.alergia || '')
            .trim()
            .slice(0, 140),
          pago: A.pagos.indexOf(p.pago) >= 0 ? p.pago : '',
          estado: A.auto ? 'confirmado' : 'nuevo',
          origen: 'web',
          creado: Date.now(),
          vence: A.auto ? null : Date.now() + A.retencion * 6e4,
        };
        s.pedidos.push(o);
        anotar(s, 'Entró un pedido', o.codigo);
        var r = {
          codigo: o.codigo,
          estado: o.estado,
          total: o.total,
          vence: o.vence,
          fecha: o.fecha,
          ini: o.ini,
          modo: o.modo,
        };
        if (p.clave) s.hechos[clave] = r;
        return r;
      });
    },
    consultar: function (p) {
      return op(function (s) {
        var clave = 'evento:' + p.clave;
        if (p.clave && s.hechos[clave]) return s.hechos[clave];
        var q = persona(p),
          n = p.personas;
        if (!Number.isInteger(n) || n < 2 || n > 500) throw err('personas');
        if (!N.fechaValida(p.fecha) || p.fecha < N.hoy() || p.fecha > N.sumar(N.hoy(), 365))
          throw err('fecha');
        var o = {
          id: uid(),
          codigo: codigo(s),
          fecha: p.fecha,
          personas: n,
          motivo: String(p.motivo || '').slice(0, 60),
          nombre: q.nombre,
          tel: q.tel,
          estado: 'nueva',
          creado: Date.now(),
        };
        s.consultas.push(o);
        anotar(s, 'Entró una consulta', o.codigo);
        var r = { codigo: o.codigo };
        if (p.clave) s.hechos[clave] = r;
        return r;
      });
    },
    estado: function (c) {
      var s = leer();
      c = String(c || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .replace(/^NORI/, '');
      var p = s.pedidos.filter(function (x) {
        return x.codigo.slice(5) === c;
      })[0];
      return pronto(
        c.length === 4 && p
          ? { codigo: p.codigo, estado: p.estado, fecha: p.fecha, ini: p.ini, modo: p.modo }
          : null
      );
    },
    /* ----- Panel ----- */
    todo: function () {
      return pronto(leer());
    },
    franjasPanel: function (f) {
      return pronto(franjas(leer(), f, 0, true));
    },
    mover: function (id, est) {
      return op(function (s) {
        var p = uno(s.pedidos, id);
        if (!p) throw err('no');
        var siguientes = {
          nuevo: ['confirmado', 'rechazado', 'cancelado'],
          confirmado: ['preparando', 'cancelado'],
          preparando: ['listo', 'cancelado'],
          listo: [p.modo === 'envio' ? 'camino' : 'entregado', 'cancelado'],
          camino: ['entregado', 'cancelado'],
        };
        if (!siguientes[p.estado] || !siguientes[p.estado].includes(est)) throw err('estado');
        p.estado = est;
        p.vence = null;
        anotar(
          s,
          {
            confirmado: 'Confirmó',
            rechazado: 'Rechazó',
            cancelado: 'Canceló',
            preparando: 'Empezó a preparar',
            listo: 'Marcó listo',
            camino: 'Mandó el envío',
            entregado: 'Entregó',
          }[est] || est,
          p.codigo
        );
      });
    },
    cargar: function (p) {
      return op(function (s) {
        var dir = validarEntrega(s.ajustes, p);
        if (!N.fechaValida(p.fecha) || p.fecha < N.hoy() || p.fecha > N.sumar(N.hoy(), 60))
          throw err('fechaMostrador');
        if (p.fecha === N.hoy() && p.ini < N.ahora() - 30) throw err('cerrado');
        if (!p.lineas || !p.lineas.length) throw err('vacio');
        var c = cotizar(s, p.lineas, p);
        if (c.falta.length) throw err('agotado', { falta: c.falta });
        var fr = franjas(s, p.fecha, c.piezas, true).filter(function (x) {
          return x.ini === p.ini;
        })[0];
        if (!fr) throw err('cerrado');
        if (!fr.libre) throw err('lleno');
        if (p.totalVisto !== undefined && p.totalVisto !== c.total) throw err('precio', { total: c.total });
        var q = persona(p);
        var o = {
          id: uid(),
          codigo: codigo(s),
          lineas: c.lineas,
          total: c.total,
          envio: c.envio,
          envioAConsultar: c.envioAConsultar,
          piezas: c.piezas,
          modo: p.modo,
          zona: c.zona,
          fecha: p.fecha,
          ini: p.ini,
          nombre: q.nombre,
          tel: q.tel,
          direccion: dir,
          alergia: String(p.alergia || '').slice(0, 140),
          pago: '',
          estado: 'confirmado',
          origen: 'mostrador',
          creado: Date.now(),
        };
        s.pedidos.push(o);
        anotar(s, 'Cargó un pedido', o.codigo);
        return { codigo: o.codigo };
      });
    },
    consulta: function (id, est) {
      return op(function (s) {
        var c = uno(s.consultas, id);
        if (!c || est !== 'contestada') throw err('no');
        c.estado = est;
        anotar(s, 'Contestó la consulta', c.codigo);
      });
    },
    producto: function (id, c) {
      return op(function (s) {
        var p = uno(s.carta, id);
        if (!p) throw err('no');
        if (c.agotado !== undefined) p.agotado = c.agotado ? N.hoy() : null;
        if (c.activo !== undefined) p.activo = !!c.activo;
        if (c.nombre) p.nombre = String(c.nombre).slice(0, 50);
        if (c.desc !== undefined) p.desc = String(c.desc).slice(0, 200);
        if (c.precio !== undefined) {
          var precios = p.var
            ? p.var.map(function (v) {
                return c.precio && c.precio[v[0]];
              })
            : [c.precio];
          if (
            precios.some(function (x) {
              return !Number.isSafeInteger(x) || x <= 0 || x >= 1e7;
            })
          )
            throw err('numero');
          p.precio = p.var
            ? Object.fromEntries(
                p.var.map(function (v, i) {
                  return [v[0], precios[i]];
                })
              )
            : c.precio;
        }
        anotar(
          s,
          c.agotado === true
            ? 'Marcó agotado: ' + p.nombre
            : c.agotado === false
              ? 'Volvió a ofrecer: ' + p.nombre
              : 'Editó: ' + p.nombre
        );
      });
    },
    novedad: function (n) {
      return op(function (s) {
        if (!String(n.titulo || '').trim()) throw err('titulo');
        var v = n.id && uno(s.novedades, n.id);
        if (!v) {
          v = { id: uid() };
          s.novedades.unshift(v);
        }
        ['titulo', 'texto', 'prod', 'desde', 'hasta', 'estado'].forEach(function (k) {
          if (n[k] !== undefined) v[k] = n[k];
        });
        anotar(s, 'Guardó la novedad: ' + v.titulo);
      });
    },
    borrarNovedad: function (id) {
      return op(function (s) {
        s.novedades = s.novedades.filter(function (n) {
          return n.id !== id;
        });
        anotar(s, 'Borró una novedad');
      });
    },
    ajustes: function (c) {
      return op(function (s) {
        var ajustes = Object.assign({}, s.ajustes, c);
        validarAjustes(ajustes);
        s.ajustes = ajustes;
        anotar(s, 'Cambió los ajustes');
      });
    },
    cerrarHoy: function (si) {
      return op(function (s) {
        s.cerrada = si ? N.hoy() : null;
        anotar(s, si ? 'Cerró la cocina por hoy' : 'Reabrió la cocina');
      });
    },
    feriado: function (f, si) {
      return op(function (s) {
        if (!N.fechaValida(f)) throw err('fecha');
        s.feriados = s.feriados.filter(function (x) {
          return x !== f;
        });
        if (si) s.feriados.push(f);
        s.feriados.sort();
        anotar(s, (si ? 'Marcó cerrado el ' : 'Abrió el ') + N.fNum(f));
      });
    },
    reiniciar: function () {
      memoria = null;
      try {
        localStorage.removeItem(CLAVE + '-respaldo');
      } catch (e) {
        /* solo memoria */
      }
      guardar(semilla());
      return pronto(true);
    },
  };
  N.MSG = {
    fechaMostrador: 'Elegí una fecha desde hoy hasta los próximos 60 días.',
    limite: 'El máximo es de 40 renglones por pedido.',
    ajustes: 'Revisá el horario, los cupos, la entrega y los costos.',
    estado: 'El pedido cambió o venció. Revisá su estado actual.',
    nombre: 'Escribí tu nombre, sin números.',
    tel: 'Escribí el celular con característica: 2966 y el número.',
    direccion: 'Escribí calle y número.',
    vacio: 'La tabla está vacía. Sumá algo de la carta.',
    lleno: 'Ese horario se acaba de completar. Elegí otro.',
    cerrado: 'La cocina no toma pedidos a esa hora. Elegí otra.',
    franja: 'Elegí un día de las próximas dos semanas.',
    precio: 'Cambió un precio mientras armabas el pedido. Revisá el total nuevo.',
    muchos: 'Ya tenés tres pedidos esperando respuesta. Escribinos por WhatsApp.',
    personas: 'Ingresá un número entero de 2 a 500.',
    fecha: 'Elegí una fecha entre hoy y los próximos 365 días.',
    numero: 'Revisá el precio: van solo números.',
    titulo: 'Ponele un título.',
    linea: 'Algo de tu tabla ya no está en la carta. Volvé a sumarlo.',
    modo: 'Esa forma de entrega no está disponible.',
  };
  N.msg = function (e) {
    if (e && e.code === 'agotado')
      return (
        'Se agotó: ' +
        e.falta
          .map(function (f) {
            return f.nombre;
          })
          .join(', ') +
        '. Cambialo y seguimos.'
      );
    return e && N.MSG[e.code] ? N.MSG[e.code] : 'No se pudo guardar. Tu pedido sigue acá: probá de nuevo.';
  };
  N.MODO = { retiro: 'Retiro en MOMA', aca: 'Comer en MOMA', envio: 'Envío' };
})();
