/* La web: la tabla, la carta, el pedido, los eventos y el contacto. */
(function () {
  'use strict';
  var N = window.N,
    $ = N.$,
    $$ = N.$$,
    el = N.el,
    C = N.C,
    S = null,
    tabla = [],
    Q = null,
    capa = 'sesamo',
    quien = { nombre: '', tel: '', direccion: '', alergia: '' },
    E = { modo: null, fecha: null, ini: null, zona: null, pago: null },
    barra,
    vistas = [],
    personas = 0,
    tm;
  function uid() {
    return Math.random().toString(36).slice(2, 10);
  }
  function btn(t, c, f, ico) {
    return el('button', { type: 'button', class: 'btn ' + c, onclick: f }, [
      ico ? N.icono(ico) : null,
      el('span', { text: t }),
    ]);
  }
  function P(id) {
    return S.carta.filter(function (p) {
      return p.id === id;
    })[0];
  }
  function pz(n) {
    return n + (n === 1 ? ' pieza' : ' piezas');
  }
  N.logo = function (col) {
    return N.svg(
      'svg',
      { viewBox: '0 0 1000 ' + N.LOGO.h, 'aria-hidden': 'true' },
      N.LOGO.letras.map(function (l) {
        return N.svg('path', { d: l.d, fill: col, 'fill-rule': 'evenodd' });
      })
    );
  };
  N.decir = function (t) {
    var a = $('#aviso-flota'),
      h = $('#hoja'),
      d = h.open ? h : document.body;
    if (a.parentNode !== d) d.append(a);
    a.textContent = t;
    a.style.opacity = 1;
    clearTimeout(tm);
    tm = setTimeout(function () {
      a.style.opacity = 0;
      setTimeout(function () {
        if (a.style.opacity === '0') a.textContent = '';
      }, 220);
    }, 2800);
  };

  /* ---------- Hoja que sube y se baja con el dedo ---------- */
  var hoja, dentro, volverA;
  function abrir(titulo, nodos) {
    var cab = el('div', { class: 'agarre' }, [
      el('h2', { id: 'hoja-tit', tabindex: '-1', text: titulo }),
      el(
        'button',
        {
          type: 'button',
          class: 'x',
          'aria-label': 'Cerrar',
          onclick: function () {
            hoja.close();
          },
        },
        [N.icono('cerrar')]
      ),
    ]);
    N.vaciar(dentro).append(cab);
    nodos.forEach(function (n) {
      if (n) dentro.append(n);
    });
    dentro.scrollTop = 0;
    dentro.onkeydown = null;
    arrastre(cab);
    if (!hoja.open) {
      volverA = document.activeElement;
      hoja.style.setProperty('--baja', '0px');
      hoja.showModal();
    } else $('#hoja-tit').focus({ preventScroll: true });
  }
  N.abrirHoja = abrir;
  N.cerrarHoja = function () {
    hoja.close();
  };
  function arrastre(cab) {
    var y0 = null,
      h = [];
    cab.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.x') || innerWidth >= 700) return;
      y0 = e.clientY;
      h = [[performance.now(), y0]];
      hoja.classList.add('arrastra');
      try {
        cab.setPointerCapture(e.pointerId);
      } catch (x) {
        /* sin captura */
      }
    });
    cab.addEventListener('pointermove', function (e) {
      if (y0 === null) return;
      var d = e.clientY - y0;
      h.push([performance.now(), e.clientY]);
      if (h.length > 6) h.shift();
      hoja.style.setProperty('--baja', (d > 0 ? d : d * 0.18) + 'px');
    });
    function fin(e) {
      if (y0 === null) return;
      var d = e.clientY - y0,
        a = h[0],
        z = h[h.length - 1],
        v = performance.now() - z[0] > 60 ? 0 : (z[1] - a[1]) / Math.max(16, z[0] - a[0]);
      y0 = null;
      hoja.classList.remove('arrastra');
      hoja.style.setProperty('--baja', '0px');
      if (e.type !== 'pointercancel' && v > -0.2 && (d > hoja.offsetHeight * 0.35 || (v > 0.5 && d > 24)))
        hoja.close();
    }
    cab.addEventListener('pointerup', fin);
    cab.addEventListener('pointercancel', fin);
  }
  function enter(f) {
    dentro.onkeydown = function (e) {
      if (e.key === 'Enter' && e.target.matches('input:not([type=checkbox])')) {
        e.preventDefault();
        f();
      }
    };
  }
  function campo(id, etq, at, ayuda) {
    var t = at.tag || 'input';
    delete at.tag;
    var i = el(t, Object.assign({ id: id, 'aria-describedby': id + '-mal' }, at)),
      n = el('div', { class: 'campo' }, [
        el('label', { for: id, text: etq }),
        i,
        ayuda ? el('span', { text: ayuda }) : null,
        el('span', { class: 'mal', id: id + '-mal' }),
      ]);
    i.addEventListener('input', function () {
      $('.mal', n).textContent = '';
    });
    return n;
  }
  function val(id) {
    var i = document.getElementById(id);
    return i ? i.value : '';
  }
  function mal(id, t) {
    var n = document.getElementById(id + '-mal'),
      i = document.getElementById(id);
    if (n) n.textContent = t;
    if (i) i.focus();
    return false;
  }
  function personales() {
    return [
      el('p', {
        class: 'aviso',
        text: 'Demo sin envío real. Usá datos ficticios. Quedan en este navegador y se ven en el panel sin contraseña.',
      }),
      campo('p-nombre', 'Tu nombre', {
        type: 'text',
        autocomplete: 'name',
        maxlength: 60,
        value: quien.nombre,
        enterkeyhint: 'next',
      }),
      campo('p-tel', 'Tu celular', {
        type: 'tel',
        inputmode: 'tel',
        autocomplete: 'tel',
        maxlength: 20,
        value: quien.tel,
        placeholder: '2966 123456',
        enterkeyhint: 'send',
      }),
    ];
  }
  function limpiarDatos() {
    quien = { nombre: '', tel: '', direccion: '', alergia: '' };
    E = { modo: null, fecha: null, ini: null, zona: null, pago: null };
  }
  N.limpiarDemo = function () {
    limpiarDatos();
    if (!hoja.open) N.vaciar(dentro);
    tabla = [];
    guardar();
    $('#armada').textContent = '';
    $$('#cuantos button').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
  };
  function anota() {
    if (document.getElementById('p-nombre')) {
      quien.nombre = val('p-nombre');
      quien.tel = val('p-tel');
    }
    if (document.getElementById('p-dir')) quien.direccion = val('p-dir');
    if (document.getElementById('p-ale')) quien.alergia = val('p-ale');
  }
  function revisar() {
    anota();
    var n = quien.nombre.trim();
    if (n.length < 2 || /[<>@\/\d]/.test(n)) return mal('p-nombre', N.MSG.nombre);
    if (!N.tel(quien.tel)) return mal('p-tel', N.MSG.tel);
    return true;
  }
  function fichas(op, sel, f, rot) {
    return el(
      'div',
      { class: 'fichas', role: 'group', 'aria-label': rot },
      op.map(function (o) {
        return el('button', {
          type: 'button',
          class: 'ficha',
          'aria-pressed': String(o[0] === sel),
          text: o[1],
          onclick: function (e) {
            $$('button', e.currentTarget.parentNode).forEach(function (b) {
              b.setAttribute('aria-pressed', String(b === e.currentTarget));
            });
            f(o[0]);
          },
        });
      })
    );
  }

  /* ---------- WhatsApp ---------- */
  function tel(n) {
    return n.replace(/^549(2966)/, '$1 ');
  }
  function whatsapp(txt) {
    if (!N.db.demo) {
      window.open(N.wa(S.ajustes.wa, txt), '_blank', 'noopener');
      return;
    }
    var m = el('p', { class: 'mensaje', text: txt }),
      b = btn('Copiar el mensaje', 'negro', function () {
        var o = $('span', b);
        (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(
          function () {
            o.textContent = 'Copiado';
          },
          function () {
            getSelection().selectAllChildren(m);
            o.textContent = 'Seleccionado';
          }
        );
      });
    abrir('Así se abre WhatsApp', [
      el('p', {
        text:
          'En la página publicada, este botón abre el chat del ' +
          tel(S.ajustes.wa) +
          ' con el mensaje escrito. En la demostración no se le escribe a Nori.',
      }),
      m,
      b,
    ]);
  }

  /* ---------- La tabla (el carrito) ---------- */
  function guardar() {
    try {
      localStorage.setItem('nori-tabla-2', JSON.stringify(tabla));
    } catch (e) {
      /* queda en memoria */
    }
  }
  function lineas() {
    return tabla.map(function (l) {
      return { id: l.id, prod: l.prod, var: l.var, n: l.n, sel: l.sel, nota: l.nota };
    });
  }
  function igual(a, b) {
    return (
      a.prod === b.prod &&
      (a.var || null) === (b.var || null) &&
      String(a.sel || '') === String(b.sel || '') &&
      (a.nota || '') === (b.nota || '')
    );
  }
  function sumar(x, n) {
    var l = tabla.filter(function (y) {
      return igual(y, x);
    })[0];
    if (!l && n > 0 && tabla.length >= N.maxLineas) {
      N.decir(N.MSG.limite);
      return Promise.resolve(Q);
    }
    if (l) {
      l.n += n;
      l.sug = false;
      if (l.n > 30) l.n = 30;
      if (l.n <= 0) tabla.splice(tabla.indexOf(l), 1);
    } else if (n > 0)
      tabla.push({
        id: uid(),
        prod: x.prod,
        var: x.var || null,
        sel: x.sel || null,
        nota: x.nota || '',
        n: n,
        sug: !!x.sug,
      });
    return cambio();
  }
  function cuanto(x) {
    var l = tabla.filter(function (y) {
      return igual(y, x);
    })[0];
    return l ? l.n : 0;
  }
  function revisarTabla() {
    if (!Array.isArray(tabla)) tabla = [];
    var originales = tabla.length;
    tabla = tabla.filter(function (l) {
      return l && l.id && N.lineaValida(l, P(l.prod));
    });
    if (tabla.length > N.maxLineas) {
      // No dibujar datos locales anómalos ni eliminar artículos sin avisar.
      N.decir(N.MSG.limite + ' Reiniciá los datos de la demo desde el panel.');
      tabla = [];
      return;
    }
    if (tabla.length !== originales)
      N.decir('Quitamos productos no disponibles o con cantidades inválidas. Revisá tu tabla.');
  }
  function cambio() {
    revisarTabla();
    guardar();
    var v = N.enTabla(lineas(), S.carta);
    barra.poner(v);
    vistas.forEach(function (t) {
      t.poner(v);
    });
    pintarVeces();
    return N.db.cotizar(lineas(), null).then(
      function (q) {
        Q = q;
        $$('[data-total]').forEach(function (n) {
          n.textContent = tabla.length ? N.pesos(q.total) : n.closest('.mia') ? 'Mi pedido' : '';
        });
        $$('[data-piezas]').forEach(function (n) {
          n.textContent = tabla.length
            ? q.piezas
              ? pz(q.piezas)
              : q.lineas.reduce(function (a, l) {
                  return a + l.n;
                }, 0) + ' platos'
            : 'está vacía';
        });
        $('#mia').classList.toggle('vacia', !tabla.length);
        mensajeChat();
        ver();
        return q;
      },
      function (e) {
        N.decir(N.msg(e));
      }
    );
  }
  /* Propuesta según cuántos son: solo promos de 15, tal como están en la carta */
  function proponer(n) {
    personas = n;
    $$('#cuantos button').forEach(function (b, i) {
      b.setAttribute('aria-pressed', String(i + 1 === n));
    });
    var p = P('promo-clasicos'),
      k = Math.max(1, Math.round((n * S.ajustes.porPersona) / 15));
    tabla = tabla.filter(function (l) {
      return !l.sug;
    });
    if (!p || p.agotado) {
      $('#armada').textContent = 'La promo de 15 está agotada por hoy. Elegí de la carta.';
      cambio();
      return;
    }
    var x = { prod: p.id, var: 'sesamo' },
      y = tabla.filter(function (z) {
        return igual(z, x);
      })[0];
    if (y) {
      $('#armada').textContent =
        'Ya elegiste esta promo. Se mantienen tus ' + y.n * 15 + ' piezas de maki clásicos con sésamo.';
      cambio();
      return;
    }
    if (k > 30 || k * 15 > S.ajustes.maxPiezas || tabla.length >= N.maxLineas) {
      $('#armada').textContent =
        'Esta propuesta supera el límite por pedido. Elegí de la carta o consultá por eventos.';
      cambio();
      return;
    }
    tabla.push({ id: uid(), prod: p.id, var: 'sesamo', sel: null, nota: '', n: k, sug: true });
    cambio().then(function () {
      $('#armada').textContent =
        'Una idea para ' +
        (n === 1 ? 'uno' : n) +
        ': ' +
        (k === 1 ? 'la promo de 15' : k + ' promos de 15') +
        ' de maki clásicos, ' +
        N.pesos(p.precio.sesamo * k) +
        '. Cambiá lo que quieras.';
    });
  }

  /* ---------- Carta ---------- */
  var rollos = [],
    mezcla = 0;
  function dibujo(p, tam) {
    var cv = el('canvas', { width: 184, height: 196, 'aria-hidden': 'true' }),
      c = cv.getContext('2d');
    function pinta() {
      c.clearRect(0, 0, 184, 196);
      if (p.bol) N.bol(c, 92, 108, 78, p.bol);
      else N.pieza(c, 92, 112, tam || 70, p.dib, 0, p.var && p.cat === 'clasicos' ? mezcla : undefined);
    }
    pinta();
    if (p.cat === 'clasicos') rollos.push(pinta);
    return cv;
  }
  function plato(p) {
    var x = function () {
        return { prod: p.id, var: p.var ? capa : null };
      },
      zona = el('div', { class: 'zona' }),
      pr = el('p', { class: 'pr' }),
      li = el('li', { class: 'plato' + (p.agotado ? ' no' : '') }, [
        p.id === 'alaska'
          ? el('img', {
              class: 'redonda',
              src: 'fotos/alaska.jpg',
              width: 92,
              height: 92,
              alt: 'Rolls envueltos en salmón con wakame y caviar',
              loading: 'lazy',
            })
          : dibujo(p),
        el('div', null, [
          el('h3', { text: p.nombre }),
          pr,
          p.desc ? el('p', { class: 'de', text: p.desc }) : null,
        ]),
        zona,
      ]);
    var pz5 = p.pz || 1,
      que = p.pz ? p.pz + ' de ' + p.nombre : p.nombre;
    function mas(n) {
      if (n > 0) {
        li.classList.add('va');
        setTimeout(function () {
          li.classList.remove('va');
        }, 130);
      }
      sumar(x(), n);
    }
    li.pinta = function () {
      var n = cuanto(x()),
        pre = typeof p.precio === 'number' ? p.precio : p.precio[capa];
      pr.textContent = (p.pz ? p.pz + ' unidades, ' : '') + N.pesos(pre);
      if (p.agotado) {
        N.vaciar(zona).append(el('span', { class: 'agotado', text: 'Agotado' }));
        return;
      }
      var foco = zona.contains(document.activeElement),
        era = zona.dataset.n;
      if (era === String(n)) return;
      zona.dataset.n = n;
      if (n > 0 && +era > 0) {
        $('b', zona).textContent = n * pz5;
        return;
      }
      N.vaciar(zona).append(
        n
          ? el('div', { class: 'veces' }, [
              el(
                'button',
                {
                  type: 'button',
                  'aria-label': 'Sumar ' + que,
                  onclick: function () {
                    mas(1);
                  },
                },
                [N.icono('mas')]
              ),
              el('b', { text: n * pz5, 'aria-live': 'polite' }),
              el(
                'button',
                {
                  type: 'button',
                  'aria-label': 'Sacar ' + que,
                  onclick: function () {
                    mas(-1);
                  },
                },
                [N.icono('menos')]
              ),
            ])
          : el(
              'button',
              {
                type: 'button',
                class: 'suma',
                'aria-label': 'Sumar ' + que + ' a la tabla',
                onclick: function () {
                  mas(1);
                },
              },
              [N.icono('mas')]
            )
      );
      if (foco) $('button', zona).focus({ preventScroll: true });
    };
    return li;
  }
  function pintarVeces() {
    $$('.plato').forEach(function (l) {
      if (l.pinta) l.pinta();
    });
  }
  function carta() {
    rollos = [];
    ['clasicos', 'vip'].forEach(function (k) {
      var u = N.vaciar($('#l-' + k));
      S.carta.forEach(function (p) {
        if (p.cat === k) u.append(plato(p));
      });
    });
    var u = N.vaciar($('#l-entradas'));
    S.carta.forEach(function (p) {
      if (p.cat === 'entradas' || p.cat === 'gohan') u.append(plato(p));
    });
    combos();
    handroll();
    pintarVeces();
  }
  function cambiarCapa(k) {
    capa = k;
    $('#cambio').classList.toggle('panko', k === 'panko');
    $$('#cambio button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.dataset.capa === k));
    });
    var o = { m: mezcla },
      f = k === 'panko' ? 1 : 0;
    function p() {
      mezcla = o.m;
      rollos.forEach(function (r) {
        r();
      });
    }
    if (N.quieto() || !window.gsap) {
      o.m = f;
      p();
    } else gsap.to(o, { m: f, duration: 0.45, ease: 'power2.out', onUpdate: p });
    $$('#l-clasicos .zona').forEach(function (z) {
      delete z.dataset.n;
    });
    pintarVeces();
  }
  /* Las promos son cerradas: se tocan y se va a pagar. No se eligen sabores. */
  function combos() {
    var c = N.vaciar($('#lista-combos'));
    S.carta.forEach(function (p) {
      if (p.cat !== 'promos') return;
      var foto = p.id === 'promo-vip',
        cv = foto
          ? el('img', {
              class: 'combo-foto',
              src: 'fotos/palta.jpg',
              width: 1080,
              height: 720,
              loading: 'lazy',
              alt: 'Rolls cubiertos de palta y caviar sobre una tabla negra',
            })
          : el('canvas', { 'aria-hidden': 'true' });
      function va(v) {
        return function () {
          sumar({ prod: p.id, var: v }, 1).then(pedido);
        };
      }
      c.append(
        el('div', { class: 'combo' }, [
          cv,
          el('h3', { text: p.nombre.replace('Promo 15 ', '') }),
          el('p', { class: 'precios', text: '15 unidades' }),
          p.agotado
            ? el('p', { class: 'precios', text: 'Agotado por hoy' })
            : el(
                'div',
                { class: 'combo-b' },
                p.var
                  ? p.var.map(function (v) {
                      return el('button', { type: 'button', class: 'btn negro', onclick: va(v[0]) }, [
                        el('span', { text: v[1] }),
                        el('b', { text: N.pesos(p.precio[v[0]]) }),
                      ]);
                    })
                  : [
                      el('button', { type: 'button', class: 'btn negro', onclick: va(null) }, [
                        el('span', { text: 'Pedir' }),
                        el('b', { text: N.pesos(p.precio) }),
                      ]),
                    ]
              ),
        ])
      );
      if (foto) return;
      var t = N.tablita(cv, 34);
      t.poner(N.enTabla([{ id: 'v' + p.id, prod: p.id, var: p.var ? 'sesamo' : null, n: 1 }], S.carta));
    });
  }
  var vistasHoja = null;
  function handroll() {
    var p = P('handroll'),
      c = N.vaciar($('#l-hand'));
    if (!p) return;
    var sb = 'sake',
      v = 'frio',
      cv = el('canvas', { 'aria-hidden': 'true' }),
      pr = el('p', { class: 'precio' }),
      t;
    function pinta() {
      pr.textContent = N.pesos(p.precio[v]);
      t.poner(N.enTabla([{ id: 'h' + sb, prod: p.id, var: v, n: 1, sel: [sb] }], S.carta));
    }
    c.append(
      el('h2', { id: 't-hand', text: p.nombre }),
      el('p', { text: 'Queso, alga. 10 piezas.' }),
      el('div', { class: 'hand' }, [
        cv,
        fichas(
          p.sabor.map(function (s) {
            return [s[0], s[1]];
          }),
          sb,
          function (x) {
            sb = x;
            pinta();
          },
          'Sabor'
        ),
        fichas(
          p.var,
          v,
          function (x) {
            v = x;
            pinta();
          },
          'Temperatura'
        ),
        pr,
        p.agotado
          ? el('b', { text: 'Agotado por hoy' })
          : btn('Sumar a la tabla', 'negro', function () {
              sumar({ prod: p.id, var: v, sel: [sb] }, 1);
              N.decir('Hand roll en la tabla.');
            }),
      ])
    );
    t = N.tablita(cv, 30);
    pinta();
  }

  /* ---------- El pedido, en tres pasos ---------- */
  function pedido() {
    if (!tabla.length) {
      abrir('Tu tabla está vacía', [
        el('p', {
          class: 'grande',
          text: 'Decinos cuántos son y Adán te arma una idea, o elegí vos desde la carta.',
        }),
        el('div', { class: 'botones' }, [
          btn('Ver la carta', 'naranja', function () {
            hoja.close();
            N.ir('#carta');
          }),
          btn(
            'Escribir por WhatsApp',
            'tenue',
            function () {
              whatsapp('¡Hola, Nori! Quiero hacer un pedido.');
            },
            'wa'
          ),
        ]),
      ]);
      return;
    }
    var cv = el('canvas', { class: 'tabla-hoja', 'aria-hidden': 'true' }),
      l = el('div'),
      av = el('div'),
      tot = el('b'),
      sig = btn('Elegir cuándo', 'naranja', function () {
        cuando();
      }),
      t;
    function pinta() {
      N.db.cotizar(lineas(), null).then(function (q) {
        Q = q;
        tot.textContent = N.pesos(q.total);
        N.vaciar(l);
        N.vaciar(av);
        if (t) t.poner(N.enTabla(lineas(), S.carta));
        q.lineas.forEach(function (x) {
          var f = q.falta.filter(function (z) {
            return z.id === x.id;
          })[0];
          l.append(
            el('div', { class: 'renglon' }, [
              el('div', null, [
                el('b', { text: x.nombre + (x.varNombre ? ', ' + x.varNombre.toLowerCase() : '') }),
                x.detalle || x.nota
                  ? el('small', { text: [x.detalle, x.nota].filter(Boolean).join('. ') })
                  : null,
                el('small', { text: N.pesos(x.sub) + (x.pz ? ', ' + x.pz + ' unidades' : '') }),
                f
                  ? el('small', {
                      class: 'mal',
                      text: 'Se agotó' + (f.nombre !== x.nombre ? ': ' + f.nombre : '') + '.',
                    })
                  : null,
              ]),
              el('div', { class: 'chiquito' }, [
                bot('menos', 'Sacar ' + x.nombre, -1, x.id),
                el('b', { text: x.pz || x.n }),
                bot('mas', 'Sumar ' + x.nombre, 1, x.id),
              ]),
            ])
          );
        });
        if (q.falta.length) {
          av.append(
            el('div', { class: 'aviso error', role: 'alert' }, [
              'Se agotó ' +
                q.falta
                  .map(function (f) {
                    return f.nombre;
                  })
                  .join(', ') +
                '. El resto de tu tabla sigue igual.',
              el('div', { class: 'fichas', style: null }, opciones(q.falta[0])),
            ])
          );
        }
        sig.disabled = !!q.falta.length;
        if (!q.lineas.length) hoja.close();
      });
    }
    function bot(ic, r, n, id) {
      return el(
        'button',
        {
          type: 'button',
          'aria-label': r,
          onclick: function () {
            var y = tabla.filter(function (z) {
              return z.id === id;
            })[0];
            if (y) {
              y.n = Math.min(30, y.n + n);
              y.sug = false;
              if (y.n < 1) tabla.splice(tabla.indexOf(y), 1);
              cambio().then(pinta);
            }
          },
        },
        [N.icono(ic)]
      );
    }
    function opciones(f) {
      var q = P(f.prod),
        alt = q
          ? S.carta
              .filter(function (z) {
                return z.cat === q.cat && z.id !== q.id && !z.agotado;
              })
              .slice(0, 4)
          : [];
      var o = alt.map(function (z) {
        return el('button', {
          type: 'button',
          class: 'ficha',
          text: 'Poner ' + z.nombre,
          onclick: function () {
            var y = tabla.filter(function (w) {
              return w.id === f.id;
            })[0];
            y.prod = z.id;
            y.var = z.var ? y.var || 'sesamo' : null;
            cambio().then(pinta);
          },
        });
      });
      o.push(
        el('button', {
          type: 'button',
          class: 'ficha',
          text: 'Sacarlo',
          onclick: function () {
            tabla = tabla.filter(function (w) {
              return w.id !== f.id;
            });
            cambio().then(pinta);
          },
        })
      );
      return o;
    }
    abrir('Mi pedido', [
      cv,
      av,
      l,
      el('p', { class: 'total' }, ['Total', tot]),
      el('div', { class: 'botones' }, [sig, btn('Compartir mi tabla', 'tenue', compartir)]),
    ]);
    t = N.tablita(cv, 40);
    vistasHoja = t;
    pinta();
  }
  function cuando() {
    var A = S.ajustes,
      mo = Object.keys(A.modos).filter(function (k) {
        return A.modos[k];
      }),
      hs = el('div', { class: 'horas', 'aria-live': 'polite' }),
      ds = el('div', { class: 'dias', role: 'group', 'aria-label': 'Día' }),
      av = el('div'),
      h = N.hoy(),
      i,
      sig = btn('Seguir', 'naranja', function () {
        if (E.ini == null) {
          N.vaciar(av).append(el('p', { class: 'aviso error', role: 'alert', text: 'Elegí una hora.' }));
          return;
        }
        datos();
      });
    if (mo.indexOf(E.modo) < 0) E.modo = mo[0];
    if (!E.fecha || E.fecha < h) {
      E.fecha = h;
      E.ini = null;
    }
    for (i = 0; i <= 14; i++)
      (function (f) {
        ds.append(
          el(
            'button',
            {
              type: 'button',
              'aria-pressed': String(f === E.fecha),
              'aria-label': N.fLarga(f),
              onclick: function (e) {
                E.fecha = f;
                E.ini = null;
                $$('button', ds).forEach(function (b) {
                  b.setAttribute('aria-pressed', String(b === e.currentTarget));
                });
                cargar();
              },
            },
            [f === h ? 'Hoy' : N.may(N.CORTOS[N.dow(f)]), el('b', { text: +f.slice(8) })]
          )
        );
      })(N.sumar(h, i));
    function cargar() {
      var f = E.fecha;
      sig.disabled = true;
      N.vaciar(hs);
      N.vaciar(av);
      N.db.franjas(f, Q.piezas).then(function (l) {
        if (f !== E.fecha) return;
        if (
          !l.some(function (x) {
            return x.libre && x.ini === E.ini;
          })
        )
          E.ini = null;
        sig.disabled = false;
        if (
          !l.some(function (x) {
            return x.libre;
          })
        ) {
          N.db.proxima(Q.piezas).then(function (p) {
            if (f !== E.fecha) return;
            hs.style.display = 'block';
            N.vaciar(hs).append(
              el('p', {
                class: 'aviso',
                text:
                  (l.length ? 'Ese día está completo' : 'Ese día ya no quedan horarios') +
                  (p
                    ? '. El próximo es ' + N.fCorta(p.fecha).toLowerCase() + ' a las ' + N.hhmm(p.ini) + '.'
                    : '. Escribinos y vemos.'),
              }),
              p
                ? btn('Usar ese horario', 'negro', function () {
                    E.fecha = p.fecha;
                    E.ini = p.ini;
                    cuando();
                  })
                : null
            );
          });
          return;
        }
        hs.style.display = '';
        l.forEach(function (x) {
          hs.append(
            el('button', {
              type: 'button',
              text: N.hhmm(x.ini),
              disabled: !x.libre,
              'aria-pressed': String(E.ini === x.ini),
              'aria-label': N.hhmm(x.ini) + (x.libre ? '' : ', completo'),
              onclick: function (e) {
                E.ini = x.ini;
                $$('button', hs).forEach(function (b) {
                  b.setAttribute('aria-pressed', String(b === e.currentTarget));
                });
                N.vaciar(av);
              },
            })
          );
        });
      });
    }
    abrir('¿Cómo y cuándo?', [
      fichas(
        mo.map(function (k) {
          return [k, N.MODO[k]];
        }),
        E.modo,
        function (k) {
          E.modo = k;
        },
        'Entrega'
      ),
      ds,
      hs,
      A.horarioEjemplo ? el('p', { text: 'Los horarios son de ejemplo hasta que Nori los confirme.' }) : null,
      av,
      sig,
      el('button', { type: 'button', class: 'volver', text: 'Volver a mi pedido', onclick: pedido }),
    ]);
    cargar();
  }
  function datos() {
    var A = S.ajustes,
      env = E.modo === 'envio',
      av = el('div'),
      tot = el('b'),
      sub = el('p'),
      k = uid() + uid(),
      visto = 0,
      b = btn('Mandar el pedido', 'naranja', enviar);
    function ent() {
      return { modo: E.modo, zona: E.zona };
    }
    function pinta() {
      return N.db.cotizar(lineas(), ent()).then(function (q) {
        Q = q;
        visto = q.total;
        tot.textContent = N.pesos(q.total);
        sub.textContent =
          (env
            ? q.envioAConsultar
              ? 'El costo del envío te lo confirma Nori. '
              : 'Incluye ' + N.pesos(q.envio) + ' de envío. '
            : '') + (A.pagos.length ? '' : 'La forma de pago la arreglás con Nori al confirmar.');
      });
    }
    abrir(
      'Tus datos',
      [
        el('p', {
          class: 'grande',
          text: N.MODO[E.modo] + ', ' + N.fLarga(E.fecha) + ' a las ' + N.hhmm(E.ini),
        }),
        el('button', {
          type: 'button',
          class: 'volver',
          text: 'Cambiar',
          onclick: function () {
            anota();
            cuando();
          },
        }),
        env && A.zonas.length
          ? fichas(
              A.zonas
                .map(function (z) {
                  return [z.id, z.nombre + ', ' + N.pesos(z.costo)];
                })
                .concat([[null, 'Otra zona']]),
              E.zona,
              function (z) {
                E.zona = z;
                pinta();
              },
              'Zona de envío'
            )
          : null,
        A.pagos.length
          ? fichas(
              A.pagos.map(function (p) {
                return [p, p];
              }),
              E.pago,
              function (p) {
                E.pago = p;
              },
              'Forma de pago'
            )
          : null,
      ].concat(personales(), [
        env
          ? campo('p-dir', 'Dirección', {
              type: 'text',
              autocomplete: 'street-address',
              maxlength: 140,
              value: quien.direccion,
              placeholder: 'Calle, número y referencia',
            })
          : null,
        campo(
          'p-ale',
          'Alergias (opcional)',
          { type: 'text', maxlength: 140, value: quien.alergia },
          'Consultanos antes de pedir si tenés alergia.'
        ),
        el('p', { class: 'total' }, ['Total', tot]),
        sub,
        av,
        b,
      ])
    );
    pinta();
    enter(enviar);
    function error(t, x) {
      b.disabled = false;
      $('span', b).textContent = 'Mandar el pedido';
      N.vaciar(av).append(el('div', { class: 'aviso error', role: 'alert' }, [t, x]));
    }
    function enviar() {
      if (b.disabled || !revisar()) return;
      if (env && quien.direccion.trim().length < 5) {
        mal('p-dir', N.MSG.direccion);
        return;
      }
      b.disabled = true;
      $('span', b).textContent = 'Mandando…';
      N.db
        .pedir({
          clave: k,
          lineas: lineas(),
          modo: E.modo,
          zona: E.zona,
          fecha: E.fecha,
          ini: E.ini,
          nombre: quien.nombre,
          tel: quien.tel,
          direccion: quien.direccion,
          alergia: quien.alergia,
          pago: E.pago,
          totalVisto: visto,
        })
        .then(listo, function (e) {
          k = uid() + uid();
          if (e.code === 'agotado') {
            refrescar().then(pedido);
            return;
          }
          if (e.code === 'precio') {
            refrescar()
              .then(pinta)
              .then(function () {
                error(N.msg(e));
              });
            return;
          }
          if (e.code === 'lleno' || e.code === 'cerrado') {
            N.db.franjas(E.fecha, Q.piezas).then(function (l) {
              l = l
                .filter(function (x) {
                  return x.libre;
                })
                .sort(function (a, c) {
                  return Math.abs(a.ini - E.ini) - Math.abs(c.ini - E.ini);
                })
                .slice(0, 4)
                .sort(function (a, c) {
                  return a.ini - c.ini;
                });
              error(
                N.msg(e),
                el(
                  'div',
                  { class: 'fichas' },
                  l
                    .map(function (x) {
                      return el('button', {
                        type: 'button',
                        class: 'ficha',
                        text: N.hhmm(x.ini),
                        onclick: function () {
                          anota();
                          E.ini = x.ini;
                          datos();
                        },
                      });
                    })
                    .concat([
                      el('button', {
                        type: 'button',
                        class: 'ficha',
                        text: 'Otro día',
                        onclick: function () {
                          anota();
                          E.ini = null;
                          cuando();
                        },
                      }),
                    ])
                )
              );
            });
            return;
          }
          error(N.msg(e));
        });
    }
  }
  function resumen() {
    return Q.lineas
      .map(function (l) {
        return (
          (l.pz && l.pz < 15 * l.n ? l.pz : l.n) +
          ' ' +
          l.nombre +
          (l.varNombre ? ' ' + l.varNombre.toLowerCase() : '') +
          (l.detalle ? ' (' + l.detalle + ')' : '')
        );
      })
      .join(', ');
  }
  function listo(r) {
    var ok = r.estado === 'confirmado',
      como = { retiro: 'retirar', aca: 'comer ahí', envio: 'recibir' }[r.modo],
      txt =
        '¡Hola! Hice el pedido ' +
        r.codigo +
        ': ' +
        resumen() +
        ', para ' +
        como +
        ' el ' +
        N.fLarga(r.fecha) +
        ' a las ' +
        N.hhmm(r.ini) +
        '. ¿Me lo confirman?',
      cv = el('canvas', { class: 'adan-hoja', role: 'img', 'aria-label': 'Adán festeja' }),
      v = r.vence
        ? new Date(r.vence).toLocaleTimeString('es-AR', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: 'America/Argentina/Rio_Gallegos',
          })
        : '',
      foto = N.enTabla(lineas(), S.carta);
    abrir(N.db.demo ? 'Pedido de prueba' : ok ? 'Pedido confirmado' : 'Recibimos tu pedido', [
      el('div', null, [
        cv,
        el('div', { class: 'cartel' }, [
          N.fLarga(r.fecha) + ', ' + N.hhmm(r.ini),
          el('b', { text: r.codigo }),
          N.pesos(r.total) + '. Guardá este código.',
        ]),
      ]),
      el('p', {
        class: 'aviso' + (ok ? ' bien' : ''),
        text: N.db.demo
          ? 'Simulación. Nori no recibió este pedido. El código funciona en este navegador.'
          : ok
            ? 'Te esperamos.'
            : 'Nori tiene que confirmarlo. Te guarda el horario hasta las ' + v + '.',
      }),
      el('div', { class: 'botones' }, [
        btn(
          'Avisar por WhatsApp',
          'naranja',
          function () {
            whatsapp(txt);
          },
          'wa'
        ),
        btn('Compartir mi tabla', 'tenue', function () {
          compartir(foto);
        }),
        btn('Listo', 'tenue', function () {
          hoja.close();
        }),
      ]),
    ]);
    N.adanSuelto(cv);
    tabla = [];
    limpiarDatos();
    personas = 0;
    $$('#cuantos button').forEach(function (b) {
      b.setAttribute('aria-pressed', 'false');
    });
    $('#armada').textContent = '';
    cambio();
  }
  function compartir(l) {
    l = Array.isArray(l) ? l : N.enTabla(lineas(), S.carta);
    var cv = N.postal(
      l,
      'Mi tabla de ' +
        pz(
          l.filter(function (x) {
            return !x.bol;
          }).length
        )
    );
    cv.toBlob(
      function (bl) {
        var f = null;
        try {
          f = new File([bl], 'mi-tabla-nori.jpg', { type: 'image/jpeg' });
        } catch (e) {
          /* navegador viejo */
        }
        if (f && navigator.canShare && navigator.canShare({ files: [f] }))
          navigator.share({ files: [f] }).catch(function () {
            /* cerró el menú */
          });
        else
          abrir('Mi tabla', [
            el('img', {
              class: 'postal',
              src: cv.toDataURL('image/jpeg', 0.86),
              alt: 'Imagen de tu tabla con Adán saludando',
            }),
            el('p', { text: 'Mantené apretada la imagen para guardarla o mandarla.' }),
          ]);
      },
      'image/jpeg',
      0.9
    );
  }

  /* ---------- Eventos, novedades y contacto ---------- */
  function evento() {
    var k = uid(),
      av = el('div'),
      b = btn('Mandar la consulta', 'naranja', va);
    abrir(
      'Sushi para muchos',
      [
        campo('e-fecha', 'Fecha que te gustaría', { type: 'date', min: N.hoy(), max: N.sumar(N.hoy(), 365) }),
        campo('e-n', '¿Cuántos son, más o menos?', { type: 'text', inputmode: 'numeric', maxlength: 3 }),
        campo('e-m', '¿Qué festejan? (opcional)', { type: 'text', maxlength: 60 }),
      ].concat(personales(), [
        el('p', { text: 'Es una consulta: la fecha no queda reservada hasta que Nori te conteste.' }),
        av,
        b,
      ])
    );
    enter(va);
    function va() {
      if (b.disabled) return;
      var f = val('e-fecha'),
        n = +val('e-n');
      if (!N.fechaValida(f) || f < N.hoy() || f > N.sumar(N.hoy(), 365)) {
        mal('e-fecha', N.MSG.fecha);
        return;
      }
      if (!Number.isInteger(n) || n < 2 || n > 500) {
        mal('e-n', N.MSG.personas);
        return;
      }
      if (!revisar()) return;
      b.disabled = true;
      N.db
        .consultar({
          clave: k,
          fecha: f,
          personas: n,
          motivo: val('e-m'),
          nombre: quien.nombre,
          tel: quien.tel,
        })
        .then(
          function (r) {
            limpiarDatos();
            abrir(N.db.demo ? 'Consulta de prueba' : 'Recibimos tu consulta', [
              el('div', { class: 'cartel' }, [
                N.fLarga(f),
                el('b', { text: r.codigo }),
                'Guardá este código.',
              ]),
              el('p', {
                class: 'aviso',
                text: N.db.demo
                  ? 'La fecha todavía no está reservada. Esta prueba no envía la consulta a Nori.'
                  : 'La fecha todavía no está reservada. Nori te contesta con la propuesta.',
              }),
              el('div', { class: 'botones' }, [
                btn(
                  'Seguir por WhatsApp',
                  'naranja',
                  function () {
                    whatsapp(
                      '¡Hola, Nori! Hice la consulta ' +
                        r.codigo +
                        ' para el ' +
                        N.fLarga(f) +
                        ', somos unos ' +
                        n +
                        '. ¿Me pasan una propuesta?'
                    );
                  },
                  'wa'
                ),
                btn('Listo', 'tenue', function () {
                  hoja.close();
                }),
              ]),
            ]);
          },
          function (e) {
            b.disabled = false;
            N.vaciar(av).append(el('p', { class: 'aviso error', role: 'alert', text: N.msg(e) }));
          }
        );
    }
  }
  function novedades() {
    var c = N.vaciar($('#l-nove'));
    $('#novedades').hidden = !S.novedades.length;
    S.novedades.forEach(function (n) {
      var p = n.prod && P(n.prod);
      c.append(
        el('article', { class: 'nota' }, [
          el('h3', { text: n.titulo }),
          el('p', { text: n.texto }),
          n.hasta ? el('small', { text: 'Hasta el ' + N.fLarga(n.hasta) }) : null,
          p
            ? p.agotado
              ? el('small', { text: 'Agotado por hoy' })
              : btn(p.cat === 'promos' ? 'Ver las promos' : 'Sumar a la tabla', 'negro', function () {
                  if (p.cat === 'promos') N.ir('#combos');
                  else {
                    sumar(
                      { prod: p.id, var: p.var ? p.var[0][0] : null, sel: p.sabor ? [p.sabor[0][0]] : null },
                      1
                    );
                    N.decir(p.nombre + ' en la tabla.');
                  }
                })
            : btn('Consultar una fecha', 'negro', evento),
        ])
      );
    });
  }
  function datosFijos() {
    var A = S.ajustes,
      h = S.hoy,
      t = N.vaciar($('#abierto'));
    $('#saludo').textContent = A.saludo.replace(/([!?.]) /, '$1\n');
    $('#t-inicio').textContent = A.titulo;
    $('#direccion').textContent = A.lugar + ', ' + A.direccion;
    $('#mapa').href =
      'https://www.google.com/maps/search/?api=1&query=' +
      encodeURIComponent('MOMA Food Hall, ' + A.direccion + ', Santa Cruz, Argentina');
    $('#ig').href = A.ig;
    $('#n-wa').textContent = $('[data-num]').textContent = tel(A.wa);
    var ej = A.horarioEjemplo ? ' (de ejemplo)' : '';
    $('#horario').textContent = h ? 'Hoy de ' + N.hhmm(h[0]) + ' a ' + N.hhmm(h[1]) + ej : 'Hoy está cerrado';
    t.append(
      N.icono('reloj'),
      el('span', {
        text: S.cerradaHoy
          ? 'Cocina cerrada por hoy'
          : S.abierta
            ? 'Cocina abierta' + ej
            : 'Cocina cerrada' + ej,
      })
    );
    N.db.proxima(15).then(function (p) {
      if (p)
        t.lastChild.textContent +=
          '. Próximo horario: ' + N.fCorta(p.fecha).toLowerCase() + ' ' + N.hhmm(p.ini);
    });
    $('#d-envio').textContent = A.zonas.length
      ? A.zonas
          .map(function (z) {
            return z.nombre + ': ' + N.pesos(z.costo);
          })
          .join('. ') + '.'
      : 'Depende de la zona. Nori te lo confirma cuando acepta el pedido.';
    $('#d-pago').textContent = A.pagos.length
      ? 'Con ' + A.pagos.join(', ').toLowerCase() + '.'
      : 'Lo arreglás con Nori al confirmar. En la página no se cobra nada.';
  }
  /* El chat de ejemplo: avanza solo una vez al verlo y después sigue el paso que se toque. Usa la tabla de cada uno. */
  var pasoT = [];
  function paso(n) {
    $('#chat').dataset.paso = n;
    $$('#chat .glo').forEach(function (g) {
      g.classList.toggle('si', +g.dataset.de <= n);
    });
    $$('#pasos button').forEach(function (b) {
      b.setAttribute('aria-pressed', String(+b.dataset.paso === n));
    });
  }
  function mensajeChat() {
    var hay = tabla.length && Q && Q.lineas.length;
    $('#chat-msj').textContent =
      '¡Hola! Hice el pedido NORI-7K2P: ' +
      (hay ? resumen() : '1 Promo 15 Maki Clásicos sésamo') +
      ', para retirar el ' +
      N.fLarga(N.hoy()) +
      ' a las 20:30. ¿Me lo confirman?';
  }
  function comoFunciona() {
    $('.chat-logo').append(N.logo(C.crema));
    $$('#pasos button').forEach(function (b) {
      b.onclick = function () {
        $('#chat').dataset.tocado = 1;
        pasoT.forEach(clearTimeout);
        pasoT = [];
        paso(+b.dataset.paso);
      };
    });
    var solo = N.quieto() || !window.IntersectionObserver;
    paso(solo ? 3 : 1);
    if (solo) return;
    var io = new IntersectionObserver(
      function (l) {
        if (!l[l.length - 1].isIntersecting) return;
        io.disconnect();
        if (!$('#chat').dataset.tocado)
          pasoT = [
            setTimeout(function () {
              paso(2);
            }, 1500),
            setTimeout(function () {
              paso(3);
            }, 4200),
          ];
      },
      { threshold: 0.55 }
    );
    io.observe($('#chat'));
  }
  function verEstado() {
    var d = $('#dice-estado'),
      c = val('cod');
    if (!c.trim()) {
      d.textContent = 'Escribí el código que te dimos, por ejemplo NORI-7K2P.';
      return;
    }
    N.db.estado(c).then(function (r) {
      d.textContent = !r
        ? 'No encontramos ese código. Revisá que esté completo.'
        : r.codigo +
          ', ' +
          N.fLarga(r.fecha) +
          ' ' +
          N.hhmm(r.ini) +
          '. ' +
          {
            nuevo: 'Nori todavía no lo confirmó.',
            confirmado: 'Está confirmado.',
            preparando: 'Lo están preparando.',
            listo: 'Está listo.',
            camino: 'Va en camino.',
            entregado: 'Ya se entregó. ¡Buen provecho!',
            rechazado: 'Nori no pudo tomarlo. Escribinos o elegí otro horario.',
            cancelado: 'Está cancelado.',
            vencido: 'Pasó el tiempo sin confirmación y el lugar se liberó. Pedilo de nuevo.',
          }[r.estado];
    });
  }
  function refrescar() {
    return N.db.sitio().then(function (s) {
      S = s;
      N.S = s;
      revisarTabla();
      carta();
      novedades();
      datosFijos();
      return cambio();
    });
  }
  N.refrescarWeb = function () {
    return refrescar().then(function () {
      barra.medir();
    });
  };

  function plano(r) {
    var W = r.width,
      H = r.height,
      hu = $('#hueco').getBoundingClientRect(),
      k = N.LOGO.h / N.LOGO.w,
      b = H,
      w,
      s,
      y;
    if (W >= 900) {
      var x0 = Math.max(W * 0.5, W / 2 - 60),
        an = Math.min(W - x0 - 40, 780);
      y = b * 0.62;
      s = Math.min((b * 0.56) / 210, an / 330);
      w = Math.min(an, 760);
      return {
        nori: { x: x0 + (an - w) / 2, y: Math.max(8, y - s * 210 - w * k * 0.55), w: w },
        adan: { x: x0 + an / 2, y: y + 6, s: s },
        loma: { x0: -40, x1: W + 40, y1: y + 40, alto: 44 },
        tabla: { x: x0 + an * 0.06, y: y + 6, w: an * 0.88, h: Math.min(210, b * 0.27) },
      };
    }
    var hh = hu.height;
    w = Math.min(W - 44, 460);
    s = hh * 0.00232;
    y = hh * 0.665;
    return {
      nori: { x: (W - w) / 2, y: 9, w: w },
      adan: { x: W * 0.47, y: y + 4, s: s },
      loma: { x0: -30, x1: W + 30, y1: y + 22, alto: 22 },
      tabla: { x: 20, y: y + 2, w: W - 40, h: hh - y - 22 },
    };
  }
  function ver() {
    var h = $('.hero').getBoundingClientRect().bottom,
      a = document.activeElement || {},
      esc = /^(INPUT|TEXTAREA)$/.test(a.tagName) && a.type !== 'checkbox';
    $('.cab').classList.toggle('con-logo', $('#inicio').getBoundingClientRect().top < -150);
    $('#mia').classList.toggle('fuera', esc || (!tabla.length && h > innerHeight * 0.5));
  }
  N.ir = function (h) {
    if (h.indexOf('#panel') === 0 && N.verPanel) {
      N.verPanel(true);
      return;
    }
    var d = document.getElementById(h.slice(1));
    if (!d) return;
    var y = h === '#inicio' ? 0 : d.getBoundingClientRect().top + scrollY - 70;
    scrollTo({ top: y, behavior: N.quieto() ? 'auto' : 'smooth' });
    if (!d.hasAttribute('tabindex')) d.setAttribute('tabindex', '-1');
    d.style.outline = 'none';
    d.focus({ preventScroll: true });
  };
  N.iniciarWeb = function () {
    hoja = $('#hoja');
    dentro = $('#hoja-in');
    $('.logo').append(N.logo(C.crema));
    $('.cab-menu').append(N.icono('menu'));
    $('.cerrar-menu').append(N.icono('cerrar'));
    $('.mia .wa').append(N.icono('wa'));
    for (var i = 1; i <= 6; i++)
      (function (n) {
        $('#cuantos').append(
          el('button', {
            type: 'button',
            'aria-pressed': 'false',
            'aria-label': n === 6 ? '6 o más personas' : n === 1 ? '1 persona' : n + ' personas',
            text: n === 6 ? '6+' : n,
            onclick: function () {
              proponer(n);
            },
          })
        );
      })(i);
    $$('#cambio button').forEach(function (b) {
      b.onclick = function () {
        cambiarCapa(b.dataset.capa);
      };
    });
    $('#consultar').onclick = evento;
    comoFunciona();
    $('#ver-estado').onclick = verEstado;
    $('#cod').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        verEstado();
      }
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]'),
        b = e.target.closest('[data-pedir],[data-wa]');
      if (a) {
        e.preventDefault();
        if ($('#menu').open) $('#menu').close();
        N.ir(a.getAttribute('href'));
        return;
      }
      if (!b) return;
      if (b.dataset.pedir !== undefined) pedido();
      else whatsapp('¡Hola, Nori! Quiero hacer una consulta.');
    });
    hoja.addEventListener('click', function (e) {
      if (e.target === hoja) hoja.close();
    });
    hoja.addEventListener('close', function () {
      if (hoja.open) return;
      dentro.onkeydown = null;
      vistasHoja = null;
      if (volverA && volverA.isConnected) volverA.focus({ preventScroll: true });
    });
    $('#abrir-menu').onclick = function () {
      $('#menu').showModal();
    };
    $('.cerrar-menu').onclick = function () {
      $('#menu').close();
    };
    window.addEventListener('nori:cambio', function () {
      if (!$('#mundo').hidden) {
        var y = scrollY;
        refrescar().then(function () {
          scrollTo({ top: y, behavior: 'instant' });
        });
      }
    });
    try {
      tabla = JSON.parse(localStorage.getItem('nori-tabla-2')) || [];
    } catch (e) {
      tabla = [];
    }
    barra = N.barra($('#barra'), plano);
    vistas = [N.tablita($('#tabla-mia'), 11), N.tablita($('#tabla-lado'), 34, true)];
    N.adanSuelto($('#adan-chau'));
    return refrescar().then(function () {
      barra.medir();
      barra.entrar();
      addEventListener('scroll', ver, { passive: true });
      document.addEventListener('focusin', ver);
      document.addEventListener('focusout', function () {
        setTimeout(ver, 60);
      });
      if (document.fonts && document.fonts.ready)
        document.fonts.ready.then(function () {
          barra.medir();
        });
      ver();
      try {
        if (location.hash.length > 1) N.ir(location.hash);
      } catch (e) {
        /* vista previa cerrada */
      }
      window.noriListo = true;
    });
  };
  N.prueba = {
    sumar: sumar,
    tabla: function () {
      return tabla;
    },
  };
})();
