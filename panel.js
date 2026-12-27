/* Panel de la cocina: botones grandes y un solo paso por vez. */
(function () {
  'use strict';
  var N = window.N,
    $ = N.$,
    el = N.el,
    s = null,
    vista = 'hoy',
    busca = '',
    vistos = null,
    dia = null;
  var TABS = [
      ['hoy', 'Pedidos', 'bandeja'],
      ['cocina', 'Cocina', 'reloj'],
      ['carta', 'Carta', 'menu'],
      ['mas', 'Más', 'ajustes'],
    ],
    SIG = {
      nuevo: ['confirmado', 'Confirmar'],
      confirmado: ['preparando', 'Empezar a preparar'],
      preparando: ['listo', 'Marcar listo'],
      camino: ['entregado', 'Entregado'],
    },
    EST = {
      nuevo: 'Nuevo',
      confirmado: 'Confirmado',
      preparando: 'En preparación',
      listo: 'Listo',
      camino: 'En camino',
      entregado: 'Entregado',
      cancelado: 'Cancelado',
      rechazado: 'Rechazado',
      vencido: 'Vencido',
    },
    ACT = ['nuevo', 'confirmado', 'preparando', 'listo', 'camino'];
  function btn(t, c, f, d) {
    return el('button', { type: 'button', class: 'btn ' + c, onclick: f, disabled: d, text: t });
  }
  function hacer(p, ok, cerrar) {
    return p.then(
      function (r) {
        if (cerrar !== false) N.cerrarHoja();
        if (ok) N.decir(ok);
        return cargar().then(function () {
          return r;
        });
      },
      function (e) {
        N.decir(N.msg(e));
        throw e;
      }
    );
  }
  function calla() {
    /* ya se avisó */
  }
  function campo(id, etq, at, h) {
    var t = at.tag || 'input';
    delete at.tag;
    return el('div', { class: 'campo' }, [
      el('label', { for: id, text: etq }),
      el(t, Object.assign({ id: id }, at), h),
    ]);
  }
  function v(id) {
    var n = document.getElementById(id);
    return n ? (n.type === 'checkbox' ? n.checked : n.value) : '';
  }
  function opc(l, x) {
    return l.map(function (o) {
      return el('option', { value: o[0], selected: String(o[0]) === String(x), text: o[1] });
    });
  }
  function horas(a, z, x) {
    var o = [],
      m;
    for (m = a; m <= z; m += 30) o.push([m, N.hhmm(m)]);
    return opc(o, x);
  }
  function tel(t) {
    return t.slice(0, 4) + ' ' + t.slice(4);
  }
  function wa(p, txt) {
    N.abrirHoja('Mensaje para ' + p.nombre.split(' ')[0], [
      el('p', {
        text:
          'En el panel real se abre WhatsApp con el ' + tel(p.tel) + '. En la demostración no se manda nada.',
      }),
      el('p', { class: 'mensaje', text: txt }),
      btn('Listo', 'negro', N.cerrarHoja),
    ]);
  }
  function falta(p) {
    var m = Math.max(0, Math.round((p.vence - Date.now()) / 6e4));
    return 'Se libera en ' + m + ' min';
  }
  function lin(p) {
    return el(
      'ul',
      null,
      p.lineas.map(function (l) {
        return el('li', null, [
          el('b', { text: (l.pz && l.pz < 15 * l.n ? l.pz : l.n) + ' ' + l.nombre }),
          l.varNombre ? ', ' + l.varNombre.toLowerCase() : '',
          l.detalle || l.nota
            ? el('small', { text: ' (' + [l.detalle, l.nota].filter(Boolean).join('. ') + ')' })
            : null,
        ]);
      })
    );
  }

  function tarjeta(p) {
    var sg = SIG[p.estado],
      n = p.nombre.split(' ')[0];
    if (p.estado === 'listo')
      sg = p.modo === 'envio' ? ['camino', 'Salió el envío'] : ['entregado', 'Entregado'];
    function pasar(b) {
      b.target.disabled = true;
      hacer(N.db.mover(p.id, sg[0]), p.codigo + ': ' + EST[sg[0]].toLowerCase() + '.', false).then(
        function () {
          if (sg[0] === 'confirmado')
            wa(
              p,
              '¡Hola, ' +
                n +
                '! Tu pedido ' +
                p.codigo +
                ' está confirmado para el ' +
                N.fLarga(p.fecha) +
                ' a las ' +
                N.hhmm(p.ini) +
                '.'
            );
          else if (sg[0] === 'listo')
            wa(
              p,
              '¡Hola, ' +
                n +
                '! Tu pedido ' +
                p.codigo +
                ' ya está listo' +
                (p.modo === 'envio' ? ' y sale para tu casa.' : ' en MOMA.')
            );
        },
        function () {
          b.target.disabled = false;
          cargar();
        }
      );
    }
    return el('article', { class: 'p-ped ' + p.estado, 'aria-label': 'Pedido ' + p.codigo }, [
      el('div', { class: 'p-arriba' }, [
        el('b', { text: N.hhmm(p.ini) }),
        el('span', {
          text:
            (p.fecha !== N.hoy() ? N.fCorta(p.fecha) + '. ' : '') +
            { retiro: 'Retira', aca: 'Come acá', envio: 'Envío' }[p.modo],
        }),
      ]),
      el('div', { class: 'p-arriba' }, [
        el('span', { class: 'p-estado e-' + p.estado, text: EST[p.estado] }),
        p.vence ? el('span', { text: falta(p) }) : null,
      ]),
      p.alergia ? el('p', { class: 'p-ale', text: 'Alergia: ' + p.alergia }) : null,
      lin(p),
      el('small', { text: p.nombre + ', ' + p.codigo + ', ' + N.pesos(p.total) }),
      el('div', { class: 'p-acc' }, [
        sg ? btn(sg[1], 'negro', pasar) : null,
        p.estado === 'nuevo'
          ? btn('Rechazar', 'borde', function () {
              hacer(N.db.mover(p.id, 'rechazado'), 'Rechazado. El horario quedó libre.', false).catch(calla);
            })
          : null,
        btn('Ver', 'borde', function () {
          ficha(p);
        }),
      ]),
    ]);
  }
  function ficha(p) {
    var d = [
      ['Celular', tel(p.tel)],
      p.direccion ? ['Dirección', p.direccion] : null,
      ['Entrega', N.MODO[p.modo] + (p.zona ? ', ' + p.zona : '')],
      ['Cuándo', N.fLarga(p.fecha) + ', ' + N.hhmm(p.ini)],
      ['Total', N.pesos(p.total) + (p.envioAConsultar ? ' más envío' : '')],
      p.pago ? ['Pago', p.pago] : null,
      ['Entró por', p.origen === 'web' ? 'La web' : 'Teléfono o mostrador'],
    ].filter(Boolean);
    N.abrirHoja(p.nombre, [
      p.alergia ? el('p', { class: 'p-ale', text: 'Alergia: ' + p.alergia }) : null,
      lin(p),
      el(
        'div',
        null,
        d.map(function (x) {
          return el('div', { class: 'renglon' }, [el('span', { text: x[0] }), el('b', { text: x[1] })]);
        })
      ),
      el('div', { class: 'botones' }, [
        btn('Escribirle por WhatsApp', 'tenue', function () {
          wa(
            p,
            '¡Hola, ' + p.nombre.split(' ')[0] + '! Te escribimos de Nori por tu pedido ' + p.codigo + '.'
          );
        }),
        ACT.indexOf(p.estado) >= 0
          ? btn('Cancelar el pedido', 'tenue', function (e) {
              var b = e.target;
              if (!b.dataset.va) {
                b.dataset.va = 1;
                b.textContent = 'Tocá de nuevo para cancelar';
                b.classList.replace('tenue', 'naranja');
                return;
              }
              hacer(N.db.mover(p.id, 'cancelado'), 'Cancelado. El horario quedó libre.').catch(calla);
            })
          : null,
      ]),
    ]);
  }

  function hoy() {
    var q = busca.toLowerCase().trim(),
      h = N.hoy(),
      l = s.pedidos
        .filter(function (p) {
          return q
            ? (p.nombre + ' ' + p.codigo + ' ' + p.tel).toLowerCase().indexOf(q) >= 0
            : ACT.indexOf(p.estado) >= 0;
        })
        .sort(function (a, b) {
          return (
            (a.estado === 'nuevo' ? 0 : 1) - (b.estado === 'nuevo' ? 0 : 1) ||
            a.fecha.localeCompare(b.fecha) ||
            a.ini - b.ini
          );
        }),
      nv = l.filter(function (p) {
        return p.estado === 'nuevo';
      }),
      c = s.consultas.filter(function (x) {
        return q
          ? (x.nombre + ' ' + x.codigo + ' ' + x.tel).toLowerCase().indexOf(q) >= 0
          : x.estado === 'nueva';
      }),
      inp = el('input', {
        id: 'p-busca',
        type: 'search',
        value: busca,
        autocomplete: 'off',
        placeholder: 'Código, nombre o celular',
        oninput: function (e) {
          busca = e.target.value;
          var k = e.target.selectionStart;
          pintar();
          var n = $('#p-busca');
          n.focus();
          n.setSelectionRange(k, k);
        },
      });
    var r = [
      el('div', null, [
        el('h1', { text: N.may(N.fLarga(h)) }),
        el('p', {
          class: 'p-sub',
          text: nv.length
            ? nv.length === 1
              ? 'Hay 1 pedido nuevo sin confirmar.'
              : 'Hay ' + nv.length + ' pedidos nuevos sin confirmar.'
            : 'No hay pedidos nuevos.',
        }),
      ]),
      el('div', { class: 'p-acc' }, [
        btn('Cargar un pedido', 'naranja', cargarPedido),
        btn(s.cerrada === h ? 'Reabrir la cocina' : 'Cerrar por hoy', 'tenue', function () {
          hacer(
            N.db.cerrarHoy(s.cerrada !== h),
            s.cerrada !== h ? 'Cocina cerrada: la web no toma pedidos para hoy.' : 'Cocina abierta.',
            false
          ).catch(calla);
        }),
      ]),
      el('div', { class: 'campo' }, [el('label', { for: 'p-busca', text: 'Buscar' }), inp]),
      el(
        'div',
        { class: 'p-filas col' },
        l.length
          ? l.map(tarjeta)
          : [el('p', { class: 'p-nada', text: q ? 'Nada con “' + busca + '”.' : 'No hay pedidos en curso.' })]
      ),
    ];
    if (c.length)
      r.push(
        el('section', null, [
          el('h2', { text: 'Consultas por eventos' }),
          el(
            'div',
            { class: 'p-filas col' },
            c.map(function (x) {
              return el('article', { class: 'p-ped' }, [
                el('div', { class: 'p-arriba' }, [
                  el('b', { text: x.personas }),
                  el('span', { text: N.fLarga(x.fecha) }),
                ]),
                el('p', {
                  text: x.nombre + (x.motivo ? ', ' + x.motivo.toLowerCase() : '') + '. ' + x.codigo,
                }),
                x.estado === 'nueva'
                  ? el('div', { class: 'p-acc' }, [
                      btn('Contestar', 'negro', function () {
                        hacer(N.db.consulta(x.id, 'contestada'), null, false).then(function () {
                          wa(
                            x,
                            '¡Hola, ' +
                              x.nombre.split(' ')[0] +
                              '! Vimos tu consulta ' +
                              x.codigo +
                              ' para ' +
                              x.personas +
                              ' personas. Te pasamos la propuesta.'
                          );
                        }, calla);
                      }),
                    ])
                  : null,
              ]);
            })
          ),
        ])
      );
    return r;
  }
  /* Cuántas piezas de cada cosa hay que hacer, por horario */
  function cocina() {
    dia = dia || N.hoy();
    var l = s.pedidos.filter(function (p) {
        return p.fecha === dia && ['nuevo', 'confirmado', 'preparando'].indexOf(p.estado) >= 0;
      }),
      fr = {},
      r;
    l.forEach(function (p) {
      var f = (fr[p.ini] = fr[p.ini] || { pz: 0, ped: 0, c: Object.create(null), al: [] });
      f.pz += p.piezas;
      f.ped++;
      if (p.alergia) f.al.push(p.alergia + ' (' + p.codigo + ')');
      p.lineas.forEach(function (x) {
        function pon(n, k) {
          f.c[n] = (f.c[n] || 0) + k;
        }
        pon(
          x.nombre +
            (x.detalle ? ' de ' + x.detalle.toLowerCase() : '') +
            (x.varNombre ? ', ' + x.varNombre.toLowerCase() : ''),
          x.pz || x.n
        );
      });
    });
    r = [
      el('div', null, [
        el('h1', { text: 'Para preparar' }),
        el('p', { class: 'p-sub', text: 'Piezas de todos los pedidos juntos, por horario.' }),
      ]),
      el(
        'div',
        { class: 'fichas' },
        [0, 1, 2].map(function (i) {
          var f = N.sumar(N.hoy(), i);
          return el('button', {
            type: 'button',
            class: 'ficha',
            'aria-pressed': String(f === dia),
            text: N.may(N.fCorta(f)),
            onclick: function () {
              dia = f;
              pintar();
            },
          });
        })
      ),
    ];
    var ks = Object.keys(fr)
      .map(Number)
      .sort(function (a, b) {
        return a - b;
      });
    r.push(
      el(
        'div',
        { class: 'p-filas col' },
        ks.length
          ? ks.map(function (m) {
              var f = fr[m],
                b = el('i');
              b.style.width = Math.min(100, (f.pz / s.ajustes.maxPiezas) * 100) + '%';
              return el('section', { class: 'p-franja' }, [
                el('h2', null, [
                  N.hhmm(m),
                  el('span', { text: f.pz + ' de ' + s.ajustes.maxPiezas + ' piezas' }),
                ]),
                el('div', { class: 'p-cupo' }, [b]),
                f.al.length ? el('p', { class: 'p-ale', text: 'Alergia: ' + f.al.join(', ') }) : null,
                el(
                  'ul',
                  null,
                  Object.keys(f.c)
                    .sort(function (a, b) {
                      return f.c[b] - f.c[a];
                    })
                    .map(function (k) {
                      return el('li', null, [k, el('b', { text: f.c[k] })]);
                    })
                ),
              ]);
            })
          : [el('p', { class: 'p-nada', text: 'Nada para preparar ese día.' })]
      )
    );
    return r;
  }
  function carta() {
    var G = [
        ['promos', 'Promos'],
        ['clasicos', 'Maki clásicos'],
        ['vip', 'Vip maki'],
        ['handroll', 'Hand roll'],
        ['entradas', 'Entradas'],
        ['gohan', 'Gohan'],
      ],
      ed = N.rol !== 'Cocina',
      r = [
        el('div', null, [
          el('h1', { text: 'Carta' }),
          el('p', {
            class: 'p-sub',
            text: 'Lo agotado vuelve solo mañana.' + (ed ? ' Tocá un nombre para editarlo.' : ''),
          }),
        ]),
      ];
    G.forEach(function (g) {
      r.push(
        el('section', null, [
          el('h2', { text: g[1] }),
          el(
            'div',
            { class: 'p-filas dos-col' },
            s.carta
              .filter(function (p) {
                return p.cat === g[0];
              })
              .map(function (p) {
                var no = p.agotado === N.hoy();
                return el('div', { class: 'p-prod' + (no || !p.activo ? ' no' : '') }, [
                  el(
                    'button',
                    {
                      type: 'button',
                      disabled: !ed,
                      onclick: function () {
                        producto(p);
                      },
                    },
                    [
                      el('b', { text: p.nombre + (p.activo ? '' : ' (oculto)') }),
                      typeof p.precio === 'number'
                        ? N.pesos(p.precio)
                        : p.var
                            .map(function (x) {
                              return x[1] + ' ' + N.pesos(p.precio[x[0]]);
                            })
                            .join(', '),
                    ]
                  ),
                  btn(no ? 'Agotado' : 'Hay', no ? 'naranja' : 'borde', function () {
                    hacer(
                      N.db.producto(p.id, { agotado: !no }),
                      no ? p.nombre + ' vuelve a la web.' : p.nombre + ' aparece agotado en la web.',
                      false
                    ).catch(calla);
                  }),
                ]);
              })
          ),
        ])
      );
    });
    return r;
  }
  function producto(p) {
    var f =
      typeof p.precio === 'number'
        ? [campo('c-p', 'Precio', { type: 'text', inputmode: 'numeric', maxlength: 8, value: p.precio })]
        : p.var.map(function (x) {
            return campo('c-' + x[0], 'Precio ' + x[1].toLowerCase(), {
              type: 'text',
              inputmode: 'numeric',
              maxlength: 8,
              value: p.precio[x[0]],
            });
          });
    N.abrirHoja(
      p.nombre,
      [
        campo('c-n', 'Nombre', { type: 'text', maxlength: 50, value: p.nombre }),
        campo('c-d', 'Descripción', { tag: 'textarea', maxlength: 200 }, [p.desc || '']),
      ].concat(f, [
        el('label', { class: 'p-check' }, [
          el('input', { type: 'checkbox', id: 'c-a', checked: p.activo }),
          'Se muestra en la web',
        ]),
        btn('Guardar', 'naranja', function () {
          function nu(i) {
            var precio = v(i).trim();
            return /^(?:[0-9]+|[0-9]{1,3}(?:[.][0-9]{3})+)$/.test(precio) ? +precio.replace(/[.]/g, '') : NaN;
          }
          var pr;
          if (typeof p.precio === 'number') pr = nu('c-p');
          else {
            pr = {};
            p.var.forEach(function (x) {
              pr[x[0]] = nu('c-' + x[0]);
            });
          }
          hacer(
            N.db.producto(p.id, {
              nombre: v('c-n').trim(),
              desc: v('c-d').trim(),
              precio: pr,
              activo: v('c-a'),
            }),
            'Guardado. Ya se ve en la web.'
          ).catch(calla);
        }),
      ])
    );
  }
  function cargarPedido() {
    var L = {},
      lis = el('div'),
      hs = el('select', { id: 'n-h' }),
      modos = Object.keys(N.MODO).filter(function (k) {
        return s.ajustes.modos[k];
      }),
      modo = modos[0],
      visto = 0,
      f = N.hoy(),
      tot = el('b', { text: N.pesos(0) });
    function lineas() {
      return Object.keys(L)
        .filter(function (k) {
          return L[k].n > 0;
        })
        .map(function (k) {
          return L[k];
        });
    }
    function suma() {
      visto = null;
      N.db.cotizar(lineas(), { modo: modo }).then(function (q) {
        visto = q.total;
        tot.textContent = N.pesos(q.total) + (q.envioAConsultar ? ' más envío' : '');
      }, calla);
    }
    s.carta.forEach(function (p) {
      if (!p.activo || p.agotado === N.hoy()) return;
      (p.sabor
        ? p.sabor.reduce(function (a, z) {
            return a.concat(
              p.var.map(function (x) {
                return [x[0], z[1] + ', ' + x[1].toLowerCase(), [z[0]]];
              })
            );
          }, [])
        : p.var
          ? p.var.map(function (x) {
              return [x[0], x[1].toLowerCase(), null];
            })
          : [[null, '', null]]
      ).forEach(function (x) {
        var k = p.id + x[0] + (x[2] || ''),
          b = el('b', { text: 0 }),
          me;
        L[k] = { id: k, prod: p.id, var: x[0], sel: x[2], n: 0 };
        function pon(d) {
          return function () {
            L[k].n = Math.max(0, Math.min(30, L[k].n + d));
            b.textContent = L[k].n;
            me.disabled = !L[k].n;
            suma();
          };
        }
        me = el(
          'button',
          {
            type: 'button',
            disabled: true,
            'aria-label': 'Sacar ' + p.nombre + ' ' + x[1],
            onclick: pon(-1),
          },
          [N.icono('menos')]
        );
        lis.append(
          el('div', { class: 'renglon' }, [
            el('div', null, [
              el('b', { text: p.nombre }),
              el('small', { text: [x[1], p.pz ? p.pz + ' unidades' : ''].filter(Boolean).join(', ') }),
            ]),
            el('div', { class: 'chiquito' }, [
              me,
              b,
              el(
                'button',
                { type: 'button', 'aria-label': 'Sumar ' + p.nombre + ' ' + x[1], onclick: pon(1) },
                [N.icono('mas')]
              ),
            ]),
          ])
        );
      });
    });
    function franjas() {
      var fecha = f;
      N.vaciar(hs);
      hs.disabled = true;
      N.db.franjasPanel(f).then(function (l) {
        if (fecha !== f) return;
        hs.disabled = false;
        var ya = f === N.hoy() ? N.ahora() - 30 : 0;
        l = l.filter(function (x) {
          return x.ini >= ya;
        });
        if (!l.length) hs.append(el('option', { value: '', text: 'Cerrado' }));
        l.forEach(function (x) {
          hs.append(
            el('option', {
              value: x.ini,
              disabled: !x.libre,
              text: N.hhmm(x.ini) + (x.libre ? '' : ' (completo)'),
            })
          );
        });
      });
    }
    franjas();
    var b = btn('Guardar confirmado', 'naranja', function () {
      if (visto === null) {
        N.decir('Esperá a que se actualice el total.');
        return;
      }
      if (hs.disabled || !hs.value) {
        N.decir('Elegí un día y una hora disponibles.');
        return;
      }
      var l = lineas();
      b.disabled = true;
      hacer(
        N.db.cargar({
          totalVisto: visto,
          lineas: l,
          modo: modo,
          fecha: f,
          ini: +hs.value,
          nombre: v('n-n'),
          tel: v('n-t'),
          direccion: v('n-d'),
          alergia: v('n-a'),
        }),
        'Pedido cargado.'
      ).catch(function (e) {
        if (e.code === 'precio') suma();
        b.disabled = false;
      });
    });
    N.abrirHoja('Cargar un pedido', [
      el('p', { class: 'aviso', text: 'Usá datos ficticios. El panel de prueba no tiene contraseña.' }),
      lis,
      el('div', { class: 'p-dos' }, [
        campo('n-f', 'Día', {
          type: 'date',
          value: f,
          min: N.hoy(),
          max: N.sumar(N.hoy(), 60),
          onchange: function (e) {
            f = e.target.value;
            franjas();
          },
        }),
        el('div', { class: 'campo' }, [el('label', { for: 'n-h', text: 'Hora' }), hs]),
      ]),
      campo(
        'n-m',
        'Entrega',
        {
          tag: 'select',
          onchange: function (e) {
            modo = e.target.value;
            suma();
          },
        },
        opc(
          modos.map(function (k) {
            return [k, N.MODO[k]];
          }),
          modo
        )
      ),
      campo('n-n', 'Nombre', { type: 'text', maxlength: 60, autocomplete: 'off' }),
      campo('n-t', 'Celular', {
        type: 'tel',
        maxlength: 20,
        autocomplete: 'off',
        placeholder: '2966 123456',
      }),
      campo('n-d', 'Dirección, si es envío', { type: 'text', maxlength: 140, autocomplete: 'off' }),
      campo('n-a', 'Alergias', { type: 'text', maxlength: 140, autocomplete: 'off' }),
      el('p', { class: 'total' }, ['Total', tot]),
      b,
    ]);
  }
  function mas() {
    var A = s.ajustes,
      admin = N.rol === 'Administración',
      r = [el('h1', { text: N.rol === 'Contenidos' ? 'Contenido' : 'Más' })];
    if (N.rol === 'Cocina')
      r.push(
        el('p', {
          class: 'p-nada',
          text: 'Los horarios, los precios y la web los cambian Administración y Contenidos.',
        })
      );
    else
      r.push(
        el('section', null, [
          el('div', { class: 'p-arriba' }, [
            el('h2', { text: 'Novedades' }),
            btn('Escribir una', 'negro', function () {
              nota({});
            }),
          ]),
          el(
            'div',
            { class: 'p-filas' },
            s.novedades.map(function (n) {
              var vj = n.hasta && n.hasta < N.hoy();
              return el('div', { class: 'p-prod' }, [
                el(
                  'button',
                  {
                    type: 'button',
                    onclick: function () {
                      nota(n);
                    },
                  },
                  [el('b', { text: n.titulo }), n.hasta ? 'Hasta el ' + N.fNum(n.hasta) : 'Sin vencimiento']
                ),
                el('span', {
                  class: 'p-estado' + (n.estado === 'publicada' && !vj ? ' e-listo' : ''),
                  text: vj ? 'Venció' : n.estado === 'publicada' ? 'En la web' : 'Borrador',
                }),
              ]);
            })
          ),
        ]),
        el('div', { class: 'p-form' }, [
          el('h2', { text: 'Portada' }),
          campo('a-s', 'Saludo de Adán', { type: 'text', maxlength: 40, value: A.saludo }),
          campo('a-t', 'Título', { type: 'text', maxlength: 34, value: A.titulo }),
          btn('Guardar la portada', 'naranja', function () {
            if (v('a-t').trim().length < 3) {
              N.decir('El título quedó vacío.');
              return;
            }
            hacer(
              N.db.ajustes({ saludo: v('a-s').trim(), titulo: v('a-t').trim() }),
              'Portada actualizada.',
              false
            ).catch(calla);
          }),
        ])
      );
    if (admin) {
      var h = A.horario.filter(Boolean)[0] || [720, 1410];
      r.push(
        el(
          'div',
          { class: 'p-form' },
          [
            el('h2', { text: 'Horario y cocina' }),
            el('div', { class: 'p-dos' }, [
              campo('a-a', 'Primer pedido', { tag: 'select' }, horas(480, 1380, h[0])),
              campo('a-z', 'Último pedido', { tag: 'select' }, horas(540, 1410, h[1])),
              campo('a-pz', 'Piezas por franja', {
                type: 'text',
                inputmode: 'numeric',
                maxlength: 3,
                value: A.maxPiezas,
              }),
              campo('a-pe', 'Pedidos por franja', {
                type: 'text',
                inputmode: 'numeric',
                maxlength: 2,
                value: A.maxPedidos,
              }),
              campo('a-de', 'Aviso previo, en min', {
                type: 'text',
                inputmode: 'numeric',
                maxlength: 3,
                value: A.demora,
              }),
              campo(
                'a-re',
                'Tiempo para confirmar',
                { tag: 'select' },
                opc(
                  [
                    [10, '10 min'],
                    [20, '20 min'],
                    [30, '30 min'],
                    [60, '1 hora'],
                  ],
                  A.retencion
                )
              ),
              campo('a-pp', 'Piezas por persona', {
                type: 'text',
                inputmode: 'numeric',
                maxlength: 2,
                value: A.porPersona,
              }),
            ]),
          ].concat(
            [1, 2, 3, 4, 5, 6, 0].map(function (d) {
              return el('label', { class: 'p-check' }, [
                el('input', { type: 'checkbox', id: 'a-d' + d, checked: !!A.horario[d] }),
                'Abre los ' + N.DIAS[d] + (/s$/.test(N.DIAS[d]) ? '' : 's'),
              ]);
            }),
            [
              el('label', { class: 'p-check' }, [
                el('input', { type: 'checkbox', id: 'a-au', checked: A.auto }),
                'Confirmar los pedidos solos',
              ]),
              el('label', { class: 'p-check' }, [
                el('input', { type: 'checkbox', id: 'a-ej', checked: !A.horarioEjemplo }),
                'El horario ya es el verdadero',
              ]),
              btn('Guardar', 'naranja', function () {
                var a = +v('a-a'),
                  z = +v('a-z'),
                  P = +v('a-pz'),
                  Q = +v('a-pe'),
                  de = +v('a-de'),
                  pp = +v('a-pp');
                if (z <= a || !(P >= 15) || !(Q >= 1) || !(de >= 0) || !(pp >= 3)) {
                  N.decir('Revisá los números y que cierre después de abrir.');
                  return;
                }
                hacer(
                  N.db.ajustes({
                    horario: [0, 1, 2, 3, 4, 5, 6].map(function (d) {
                      return v('a-d' + d) ? [a, z] : null;
                    }),
                    maxPiezas: P,
                    maxPedidos: Q,
                    demora: de,
                    porPersona: pp,
                    retencion: +v('a-re'),
                    auto: v('a-au'),
                    horarioEjemplo: !v('a-ej'),
                  }),
                  'Horario guardado.',
                  false
                ).catch(calla);
              }),
            ]
          )
        )
      );
      r.push(
        el('div', { class: 'p-form' }, [
          el('h2', { text: 'Días cerrados' }),
          s.feriados.length
            ? el(
                'div',
                { class: 'fichas' },
                s.feriados.map(function (f) {
                  return el('button', {
                    type: 'button',
                    class: 'ficha',
                    text: 'Abrir ' + N.fNum(f),
                    onclick: function () {
                      hacer(N.db.feriado(f, false), 'Ese día vuelve a estar abierto.', false).catch(calla);
                    },
                  });
                })
              )
            : null,
          campo('a-f', 'Sumar un día', { type: 'date', min: N.hoy() }),
          btn('Cerrar ese día', 'negro', function () {
            if (v('a-f')) hacer(N.db.feriado(v('a-f'), true), 'Ese día no toma pedidos.', false).catch(calla);
          }),
        ]),
        el(
          'div',
          { class: 'p-form' },
          [
            el('h2', { text: 'Envío, pago y contacto' }),
            campo('a-zo', 'Zonas y costo, una por renglón', { tag: 'textarea', placeholder: 'Centro 2000' }, [
              A.zonas
                .map(function (z) {
                  return z.nombre + ' ' + z.costo;
                })
                .join('\n'),
            ]),
            campo('a-pa', 'Formas de pago, separadas por coma', {
              type: 'text',
              maxlength: 120,
              value: A.pagos.join(', '),
              placeholder: 'Efectivo, transferencia',
            }),
            campo('a-wa', 'WhatsApp de pedidos, con 549', { type: 'tel', maxlength: 15, value: A.wa }),
          ].concat(
            Object.keys(N.MODO).map(function (k) {
              return el('label', { class: 'p-check' }, [
                el('input', { type: 'checkbox', id: 'a-m-' + k, checked: A.modos[k] }),
                N.MODO[k],
              ]);
            }),
            [
              btn('Guardar', 'naranja', function () {
                var w = v('a-wa').replace(/\D/g, ''),
                  m = {},
                  mal = false,
                  z = v('a-zo')
                    .split('\n')
                    .map(function (x) {
                      return x.trim();
                    })
                    .filter(Boolean)
                    .map(function (x, i) {
                      var q = x.match(/^(.+?)\s+\$?\s*([\d.]+)$/);
                      if (!q || !/^(?:[0-9]+|[0-9]{1,3}(?:[.][0-9]{3})+)$/.test(q[2])) {
                        mal = true;
                        return null;
                      }
                      return { id: 'z' + i, nombre: q[1].slice(0, 40), costo: +q[2].replace(/\./g, '') };
                    });
                Object.keys(N.MODO).forEach(function (k) {
                  m[k] = v('a-m-' + k);
                });
                if (!/^549\d{10}$/.test(w)) {
                  N.decir('Revisá el WhatsApp: va con 549 y 10 números.');
                  return;
                }
                if (mal) {
                  N.decir('Cada zona va con su costo: Centro 2000.');
                  return;
                }
                if (!m.retiro && !m.aca && !m.envio) {
                  N.decir('Dejá al menos una forma de entrega.');
                  return;
                }
                hacer(
                  N.db.ajustes({
                    zonas: z,
                    pagos: v('a-pa')
                      .split(',')
                      .map(function (x) {
                        return x.trim();
                      })
                      .filter(Boolean)
                      .slice(0, 6),
                    wa: w,
                    modos: m,
                  }),
                  'Guardado.',
                  false
                ).catch(calla);
              }),
            ]
          )
        )
      );
      r.push(btn('Bajar los pedidos en planilla', 'negro', planilla));
    }
    r.push(
      el('section', null, [
        el('h2', { text: 'Quién hizo qué' }),
        s.historial.length
          ? el(
              'ul',
              { class: 'p-hist p-filas' },
              s.historial.slice(0, 12).map(function (x) {
                return el('li', null, [
                  el('b', { text: x.que }),
                  x.codigo,
                  el('small', {
                    text:
                      x.quien +
                      ', ' +
                      new Date(x.cuando).toLocaleString('es-AR', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: false,
                        timeZone: 'America/Argentina/Rio_Gallegos',
                      }),
                  }),
                ]);
              })
            )
          : el('p', { class: 'p-nada', text: 'Todavía no hubo cambios.' }),
      ]),
      btn('Volver a los datos de ejemplo', 'tenue', function () {
        if (!window.confirm('¿Borrar los pedidos, consultas, cambios y la tabla de este navegador?')) return;
        N.db.reiniciar().then(function () {
          N.limpiarDemo();
          N.decir('Demo reiniciada.');
          cargar();
        });
      })
    );
    return r;
  }
  function planilla() {
    function c(x) {
      x = String(x == null ? '' : x);
      if (/^[=+\-@\t]/.test(x)) x = "'" + x;
      return '"' + x.replace(/"/g, '""') + '"';
    }
    var f = [['Código', 'Día', 'Hora', 'Entrega', 'Nombre', 'Celular', 'Pedido', 'Total', 'Estado']];
    s.pedidos.forEach(function (p) {
      f.push([
        p.codigo,
        N.fNum(p.fecha),
        N.hhmm(p.ini),
        N.MODO[p.modo],
        p.nombre,
        p.tel,
        p.lineas
          .map(function (l) {
            return l.n + ' ' + l.nombre;
          })
          .join(', '),
        p.total,
        EST[p.estado],
      ]);
    });
    var a = el('a', {
      download: 'pedidos-nori.csv',
      href:
        'data:text/csv;charset=utf-8,' +
        encodeURIComponent(
          '\ufeff' +
            f
              .map(function (r) {
                return r.map(c).join(';');
              })
              .join('\r\n')
        ),
    });
    document.body.append(a);
    a.click();
    a.remove();
    N.decir('Planilla lista.');
  }
  function nota(n) {
    function g(e) {
      if (v('v-h') && v('v-h') < v('v-d')) {
        N.decir('La fecha de fin es anterior a la de inicio.');
        return;
      }
      hacer(
        N.db.novedad({
          id: n.id,
          titulo: v('v-t').trim(),
          texto: v('v-x').trim(),
          prod: v('v-p') || null,
          desde: v('v-d') || N.hoy(),
          hasta: v('v-h') || null,
          estado: e,
        }),
        e === 'publicada' ? 'Publicada en la web.' : 'Borrador guardado.'
      ).catch(calla);
    }
    N.abrirHoja(n.id ? 'Editar novedad' : 'Nueva novedad', [
      campo('v-t', 'Título', { type: 'text', maxlength: 60, value: n.titulo || '' }),
      campo('v-x', 'Texto', { tag: 'textarea', maxlength: 300 }, [n.texto || '']),
      campo(
        'v-p',
        'El botón lleva a',
        { tag: 'select' },
        opc(
          [['', 'Consultar por un evento']].concat(
            s.carta.map(function (p) {
              return [p.id, p.nombre];
            })
          ),
          n.prod || ''
        )
      ),
      el('div', { class: 'p-dos' }, [
        campo('v-d', 'Desde', { type: 'date', value: n.desde || N.hoy() }),
        campo('v-h', 'Hasta', { type: 'date', value: n.hasta || '' }),
      ]),
      el('div', { class: 'botones' }, [
        btn('Publicar', 'naranja', function () {
          g('publicada');
        }),
        btn('Guardar como borrador', 'tenue', function () {
          g('borrador');
        }),
        n.id
          ? btn('Borrar', 'tenue', function (e) {
              var b = e.target;
              if (!b.dataset.va) {
                b.dataset.va = 1;
                b.textContent = 'Tocá de nuevo para borrar';
                return;
              }
              hacer(N.db.borrarNovedad(n.id), 'Borrada.').catch(calla);
            })
          : null,
      ]),
    ]);
  }

  var V = { hoy: hoy, cocina: cocina, carta: carta, mas: mas };
  function pintar() {
    if (!s) return;
    var tb = TABS.filter(function (x) {
      return N.rol !== 'Contenidos' || x[0] === 'carta' || x[0] === 'mas';
    });
    if (
      !tb.some(function (x) {
        return x[0] === vista;
      })
    )
      vista = tb[0][0];
    var m = N.vaciar($('#p-main'));
    V[vista]().forEach(function (x) {
      if (x) m.append(x);
    });
    var nv = s.pedidos.filter(function (p) {
        return p.estado === 'nuevo';
      }).length,
      t = N.vaciar($('#p-tabs'));
    tb.forEach(function (x) {
      t.append(
        el(
          'button',
          {
            type: 'button',
            'aria-current': vista === x[0] ? 'page' : null,
            'aria-label': x[0] === 'hoy' && nv ? 'Pedidos, ' + nv + ' nuevos' : null,
            onclick: function () {
              vista = x[0];
              busca = '';
              pintar();
              scrollTo(0, 0);
              $('#p-main').focus({ preventScroll: true });
            },
          },
          [N.icono(x[2]), x[1], x[0] === 'hoy' && nv ? el('i', { text: nv }) : null]
        )
      );
    });
  }
  function cargar() {
    return N.db.todo().then(function (x) {
      s = x;
      if ($('#panel').hidden) return;
      var n = s.pedidos
        .filter(function (p) {
          return p.estado === 'nuevo';
        })
        .map(function (p) {
          return p.id;
        });
      if (
        vistos &&
        N.rol !== 'Contenidos' &&
        n.some(function (i) {
          return vistos.indexOf(i) < 0;
        })
      )
        N.decir('Entró un pedido nuevo.');
      vistos = n;
      pintar();
    });
  }
  N.verPanel = function (si) {
    $('#mundo').hidden = si;
    $('#mia').hidden = si;
    $('.demo').hidden = si;
    $('#panel').hidden = !si;
    N.rol = si ? $('#p-rol').value : 'Web';
    if (si)
      cargar().then(function () {
        scrollTo(0, 0);
      });
    else {
      N.refrescarWeb();
      scrollTo(0, 0);
    }
  };
  N.iniciarPanel = function () {
    $('.p-logo').append(N.logo(N.C.crema));
    $('#p-salir').onclick = function () {
      N.verPanel(false);
    };
    $('#p-rol').onchange = function (e) {
      N.rol = e.target.value;
      pintar();
    };
    window.addEventListener('nori:cambio', function () {
      var a = document.activeElement;
      if (!$('#panel').hidden && !(a && a.closest('#p-main') && /INPUT|TEXTAREA|SELECT/.test(a.tagName)))
        cargar();
    });
    setInterval(function () {
      if (!$('#panel').hidden && (vista === 'hoy' || vista === 'cocina') && !$('#hoja').open && !busca)
        cargar();
    }, 20000);
  };
})();
