/* 🦖 DinoPet V3.0 — Paleta de sonidos (Web Audio API, sin archivos)
 * Uso: sfxPlay('nam'); sfxSetOn(false);
 * Cada receta recibe (ctx, destino, t0) para poder sonar en vivo o renderizarse offline.
 */
(function (global) {
  'use strict';
  var AC = global.AudioContext || global.webkitAudioContext || null;
  var ctx = null, master = null, encendido = true;
  var VOL_MAESTRO = 0.35;      // volumen bajo por defecto
  var TOPE_MS = 120;           // mismo sonido no se repite antes de 120 ms
  var ultimo = {};
  // Toques rápidos suenan siempre; los petardos del show, como mucho uno por segundo
  var TOPE_POR = { voltear: 40, ficha: 40, crack: 60, salto: 60, petardo: 2500 };
  var ruidoCache = (typeof WeakMap === 'function') ? new WeakMap() : null;

  // ---------- utilidades ----------
  function env(g, t, a, pico, d, fin) { // ataque-caída exponencial
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(pico, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
    if (fin) g.gain.setValueAtTime(0, t + a + d + 0.01);
  }
  function tono(c, out, t, o) { // o: {f, f2, tipo, dur, vol, a}
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = o.tipo || 'sine';
    osc.frequency.setValueAtTime(o.f, t);
    if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + (o.glide || o.dur));
    if (o.vib) { // vibrato suave
      var lfo = c.createOscillator(), lg = c.createGain();
      lfo.frequency.value = o.vib; lg.gain.value = o.f * 0.03;
      lfo.connect(lg); lg.connect(osc.frequency);
      lfo.start(t); lfo.stop(t + o.dur + 0.05);
    }
    env(g, t, o.a || 0.008, o.vol || 0.3, o.dur);
    osc.connect(g); g.connect(out);
    osc.start(t); osc.stop(t + (o.a || 0.008) + o.dur + 0.02);
  }
  function bufRuido(c) {
    if (ruidoCache && ruidoCache.has(c)) return ruidoCache.get(c);
    var n = Math.floor(c.sampleRate * 1.3), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    var s = 12345; // ruido pseudoaleatorio determinista
    for (var i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = s / 0x3fffffff - 1; }
    if (ruidoCache) ruidoCache.set(c, b);
    return b;
  }
  function ruido(c, out, t, o) { // o: {dur, vol, filtro, f, f2, q, a}
    var src = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    src.buffer = bufRuido(c);
    fl.type = o.filtro || 'bandpass';
    fl.frequency.setValueAtTime(o.f || 1000, t);
    if (o.f2) fl.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
    fl.Q.value = o.q || 1;
    env(g, t, o.a || 0.004, o.vol || 0.3, o.dur);
    src.connect(fl); fl.connect(g); g.connect(out);
    src.start(t); src.stop(t + (o.a || 0.004) + o.dur + 0.02);
  }
  function arpegio(c, out, t, notas, paso, o) {
    notas.forEach(function (f, i) {
      tono(c, out, t + i * paso, { f: f, tipo: o.tipo || 'triangle', dur: (i === notas.length - 1 ? o.ultima : o.dur), vol: o.vol });
    });
  }
  // notas (Hz)
  var N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77,
            C6: 1046.5, D6: 1174.66, E6: 1318.5, G6: 1567.98, C7: 2093, G4: 392, C4: 261.63, E4: 329.63 };

  // ---------- recetas ----------
  var SFX = {
    crack: function (c, o, t) { // cascarón: dos chasquidos secos y un "pop"
      ruido(c, o, t, { f: 2500, q: 3, dur: 0.05, vol: 0.5 });
      ruido(c, o, t + 0.09, { f: 3200, q: 3, dur: 0.06, vol: 0.45 });
      tono(c, o, t + 0.17, { f: 300, f2: 900, tipo: 'sine', dur: 0.12, vol: 0.35 });
    },
    nace: function (c, o, t) { // fanfarria corta Do-Mi-Sol-Do
      arpegio(c, o, t, [N.C5, N.E5, N.G5, N.C6], 0.09, { dur: 0.1, ultima: 0.35, vol: 0.3 });
    },
    nam: function (c, o, t) { // dos mordiscos "ñam ñam"
      [0, 0.16].forEach(function (d) {
        tono(c, o, t + d, { f: 420, f2: 220, tipo: 'square', dur: 0.09, vol: 0.12 });
        ruido(c, o, t + d, { f: 900, q: 2, dur: 0.05, vol: 0.2 });
      });
    },
    juego: function (c, o, t) { // boing saltarín hacia arriba
      tono(c, o, t, { f: 300, f2: 700, tipo: 'sine', dur: 0.18, vol: 0.35, vib: 18 });
      tono(c, o, t + 0.16, { f: 500, f2: 1000, tipo: 'sine', dur: 0.16, vol: 0.28, vib: 18 });
    },
    ronquido: function (c, o, t) { // respiración grave + silbidito, muy suave (≈1,1 s)
      ruido(c, o, t, { filtro: 'lowpass', f: 350, q: 4, dur: 0.5, vol: 0.18, a: 0.25 });
      tono(c, o, t, { f: 90, f2: 70, tipo: 'sine', dur: 0.5, vol: 0.15, a: 0.25 });
      tono(c, o, t + 0.75, { f: 900, f2: 1300, tipo: 'sine', dur: 0.3, vol: 0.06, a: 0.05 });
    },
    cura: function (c, o, t) { // brillitos subiendo, mágicos
      [N.G5, N.C6, N.E6, N.G6].forEach(function (f, i) {
        tono(c, o, t + i * 0.07, { f: f, tipo: 'sine', dur: 0.3, vol: 0.18 });
      });
    },
    evoluciona: function (c, o, t) { // barrido ascendente + acorde final de fanfarria
      tono(c, o, t, { f: 200, f2: 800, tipo: 'triangle', dur: 0.3, vol: 0.2, glide: 0.3 });
      arpegio(c, o, t + 0.3, [N.C5, N.E5, N.G5], 0.08, { dur: 0.09, ultima: 0.1, vol: 0.22 });
      [N.C5, N.E5, N.G5, N.C6].forEach(function (f) {
        tono(c, o, t + 0.55, { f: f, tipo: 'triangle', dur: 0.38, vol: 0.12 });
      });
    },
    moneda: function (c, o, t) { // ding clásico de dos notas
      tono(c, o, t, { f: N.B5, tipo: 'square', dur: 0.06, vol: 0.1 });
      tono(c, o, t + 0.06, { f: N.E6, tipo: 'square', dur: 0.3, vol: 0.1 });
    },
    compra: function (c, o, t) { // "cha-ching": tic de caja + dos dings
      ruido(c, o, t, { f: 4000, q: 2, dur: 0.04, vol: 0.25 });
      tono(c, o, t + 0.05, { f: N.E6, tipo: 'triangle', dur: 0.12, vol: 0.2 });
      tono(c, o, t + 0.14, { f: N.G6, tipo: 'triangle', dur: 0.3, vol: 0.2 });
    },
    voltear: function (c, o, t) { // piedra que gira: roce + toc hueco
      ruido(c, o, t, { f: 600, f2: 1500, q: 1.5, dur: 0.08, vol: 0.2 });
      tono(c, o, t + 0.06, { f: 220, f2: 160, tipo: 'sine', dur: 0.08, vol: 0.35 });
    },
    pareja: function (c, o, t) { // dos notas alegres que suben (¡iguales!)
      tono(c, o, t, { f: N.E5, tipo: 'triangle', dur: 0.1, vol: 0.28 });
      tono(c, o, t + 0.1, { f: N.A5, tipo: 'triangle', dur: 0.25, vol: 0.28 });
    },
    error: function (c, o, t) { // "uh-oh" suave que baja, sin zumbido
      tono(c, o, t, { f: 440, tipo: 'sine', dur: 0.12, vol: 0.22 });
      tono(c, o, t + 0.14, { f: 330, f2: 300, tipo: 'sine', dur: 0.22, vol: 0.22 });
    },
    gana: function (c, o, t) { // mini victoria: Sol-Do-Mi-Sol + Do alto
      arpegio(c, o, t, [N.G4, N.C5, N.E5, N.G5, N.C6], 0.08, { dur: 0.09, ultima: 0.4, vol: 0.26 });
    },
    ficha: function (c, o, t) { // clic de ficha de hueso/madera
      ruido(c, o, t, { f: 2200, q: 6, dur: 0.03, vol: 0.4 });
      tono(c, o, t, { f: 1400, f2: 1100, tipo: 'sine', dur: 0.04, vol: 0.15 });
    },
    mezclar: function (c, o, t) { // fichas barajándose: ráfaga de clics
      for (var i = 0; i < 7; i++) {
        ruido(c, o, t + i * 0.055, { f: 1600 + (i % 3) * 500, q: 5, dur: 0.03, vol: 0.25 });
      }
    },
    salto: function (c, o, t) { // fiuu hacia arriba
      tono(c, o, t, { f: 350, f2: 900, tipo: 'square', dur: 0.15, vol: 0.09 });
    },
    choque: function (c, o, t) { // "pum" acolchado, no asusta
      tono(c, o, t, { f: 180, f2: 60, tipo: 'sine', dur: 0.22, vol: 0.45 });
      ruido(c, o, t, { filtro: 'lowpass', f: 800, f2: 200, dur: 0.18, vol: 0.25 });
    },
    regalo: function (c, o, t) { // papel que se abre + campanitas
      ruido(c, o, t, { filtro: 'highpass', f: 2000, dur: 0.12, vol: 0.18 });
      [N.C6, N.E6, N.G6, N.C7].forEach(function (f, i) {
        tono(c, o, t + 0.12 + i * 0.06, { f: f, tipo: 'sine', dur: 0.25, vol: 0.14 });
      });
    },
    logro: function (c, o, t) { // campanada brillante doble (medalla)
      [N.C6, N.G6].forEach(function (f, i) {
        tono(c, o, t + i * 0.12, { f: f, tipo: 'sine', dur: 0.5, vol: 0.2 });
        tono(c, o, t + i * 0.12, { f: f * 2, tipo: 'sine', dur: 0.25, vol: 0.06 });
      });
    },
    petardo: function (c, o, t) { // silbido subiendo + "pop" amortiguado + chispitas
      tono(c, o, t, { f: 700, f2: 2000, tipo: 'sine', dur: 0.3, vol: 0.08, glide: 0.3 });
      ruido(c, o, t + 0.32, { filtro: 'lowpass', f: 1500, f2: 300, dur: 0.25, vol: 0.35 });
      for (var i = 0; i < 5; i++) {
        ruido(c, o, t + 0.4 + i * 0.07, { f: 5000 + i * 700, q: 8, dur: 0.04, vol: 0.12 });
      }
    }
  };
  // Duraciones máximas esperadas (s), usadas por las pruebas
  var DUR_MAX = { ronquido: 1.2 };

  // ---------- motor ----------
  function asegurarCtx() {
    if (!AC) return null;
    try {
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = VOL_MAESTRO;
        var comp = ctx.createDynamicsCompressor ? ctx.createDynamicsCompressor() : null;
        if (comp) { master.connect(comp); comp.connect(ctx.destination); } else master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume().catch(function () {});
    } catch (e) { ctx = null; }
    return ctx;
  }
  var desbloqueado = false;
  function desbloquear() {
    desbloqueado = true;
    if (encendido) asegurarCtx();
    // truco iPhone: tocar un búfer vacío dentro del gesto
    try {
      if (ctx) { var b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0); }
    } catch (e) {}
  }
  if (global.addEventListener) {
    ['pointerdown', 'touchend', 'mousedown', 'keydown'].forEach(function (ev) {
      global.addEventListener(ev, desbloquear, { capture: true, passive: true });
    });
  }

  function sfxPlay(nombre) {
    try {
      if (!encendido || !desbloqueado || !SFX[nombre]) return false;
      var ahora = Date.now();
      var tope = TOPE_POR[nombre] || TOPE_MS;
      if (ultimo[nombre] && ahora - ultimo[nombre] < tope) return false;
      var c = asegurarCtx();
      if (!c || c.state === 'closed') return false;
      ultimo[nombre] = ahora;
      SFX[nombre](c, master, c.currentTime + 0.01);
      return true;
    } catch (e) { return false; }
  }
  function sfxSetOn(on) {
    encendido = !!on;
    try {
      if (ctx) { if (encendido) { if (desbloqueado) ctx.resume(); } else ctx.suspend(); }
    } catch (e) {}
    try { global.localStorage && localStorage.setItem('dinopet-sonido', encendido ? 'on' : 'off'); } catch (e) {}
    return encendido;
  }
  try { if (global.localStorage && localStorage.getItem('dinopet-sonido') === 'off') encendido = false; } catch (e) {}

  // Volumen relativo (por ejemplo 0.4 de noche)
  function sfxVolume(mult) {
    try { if (master) master.gain.value = VOL_MAESTRO * Math.max(0, Math.min(1, mult)); } catch (e) {}
  }
  // Pantalla oculta: se apaga el audio para ahorrar batería; vuelve con el siguiente toque
  if (global.document && global.document.addEventListener) {
    global.document.addEventListener('visibilitychange', function () {
      try { if (ctx && global.document.hidden) ctx.suspend(); } catch (e) {}
    });
  }
  // iPhone: que respete el interruptor de silencio y no corte la música de la familia
  try { if (global.navigator && global.navigator.audioSession) global.navigator.audioSession.type = 'ambient'; } catch (e) {}

  global.SFX = SFX;
  global.sfxVolume = sfxVolume;
  global.sfxIsOn = function () { return encendido; };
  global.sfxPlay = sfxPlay;
  global.sfxSetOn = sfxSetOn;
  global.SFX_VOL = VOL_MAESTRO;
  global.SFX_DUR_MAX = DUR_MAX;
  if (typeof module !== 'undefined' && module.exports) module.exports = { SFX: SFX, sfxPlay: sfxPlay, sfxSetOn: sfxSetOn };
})(typeof window !== 'undefined' ? window : globalThis);
