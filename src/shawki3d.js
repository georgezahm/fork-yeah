/* ---------- Shawki in 3D, one Shawki for the whole app (Karim, 22 Dec) ----------
   Model: Dana's rigged Shawki (Lina's dress-up model + skeleton + 5 moves), file 3d/shawki.glb.
   The look comes from Lina's dress-up key (localStorage "shawki-dress"), the same one the game reads.
   One live 3D stage at a time (Today, Dress up, Move); everywhere else Shawki is Lina's matching render,
   layered from her dress-up pictures (dress/*.webp), so every screen shows the same Shawki and outfit.
   Physics: drag to spin (it keeps turning, then springs back to face you), tap to tickle (hop with
   squash and stretch, a giggle), the head lags behind fast turns, and Move plays each exercise. */
const S3_LOOK_KEY = 'shawki-dress';
const S3 = (() => {
  const COLS = [['cream', 'Cream', 'كريمي', '#FBFDEE', '#FFD86B'], ['lemon', 'Lemon', 'ليموني', '#FFE266', '#9FD3FA'], ['peach', 'Peach', 'خوخي', '#FFB48A', '#B8E6A8'], ['sky', 'Sky', 'سماوي', '#8CCBF5', '#FFD86B'], ['leaf', 'Leaf', 'ورقي', '#A3DE95', '#FFC1A6'], ['lilac', 'Lilac', 'ليلكي', '#C9B6F2', '#FFE38A'], ['mint', 'Mint', 'نعناعي', '#9EE6D0', '#FFB8C9'], ['cocoa', 'Cocoa', 'كاكاو', '#9A6A48', '#FFD86B']];
  const COVER = ['chef', 'party', 'beanie', 'cap', 'crown', 'flowers'];
  const ORDER = ['back', 'base', 'shoe', 'fit', 'neck', 'face', 'hair', 'eye', 'hat'];
  const blank = () => ({ base: 'cream', hair: null, hat: null, eye: null, neck: null, fit: null, back: null, face: [], shoe: 'lemon' });
  const hairShown = st => st.hair && !(st.hat && COVER.includes(st.hat));
  function look() { try { const s = JSON.parse(localStorage.getItem(S3_LOOK_KEY) || 'null'); if (s && s.base) { const o = Object.assign(blank(), s); delete o.hand; return o; } } catch (e) { } return blank(); }
  function setLook(st) { try { localStorage.setItem(S3_LOOK_KEY, JSON.stringify(st)); } catch (e) { } S.lookKey = ''; if (S.view) S.view.apply(st); }
  const col = st => COLS.find(c => c[0] === st.base) || COLS[0];
  // Lina's renders, layered: same pictures as her dress-up page and the game
  function layers(st) {
    const out = [];
    for (const k of ORDER) {
      if (k === 'face') (st.face || []).forEach(f => out.push('dress/face_' + f + '.webp'));
      else if (k === 'hair') { if (hairShown(st)) out.push('dress/hair_' + st.hair + '.webp'); }
      else if (k === 'base') out.push('dress/base_' + st.base + '.webp');
      else if (st[k]) out.push('dress/' + k + '_' + st[k] + '.webp');
    }
    return out;
  }
  // a still Shawki: full body, or the head and shoulders for small spots. Pictures are 657 x 686.
  function still(size, o) {
    o = o || {}; const st = o.look || look(), full = o.full || size >= 96;
    const box = full ? { x: 170, y: 0, w: 320, h: 686 } : { x: 185, y: 15, w: 290, h: 330 };
    const sc = (full ? size / box.h : size / box.w), w = Math.round(box.w * sc), h = Math.round(box.h * sc);
    const imgs = layers(st).map(u => '<img src="' + u + '" alt="" draggable="false" style="position:absolute;left:' + (-box.x * sc).toFixed(1) + 'px;top:' + (-box.y * sc).toFixed(1) + 'px;width:' + (657 * sc).toFixed(1) + 'px;height:' + (686 * sc).toFixed(1) + 'px;max-width:none">').join('');
    return '<span class="S3still' + (full ? ' full' : '') + '" style="width:' + w + 'px;height:' + h + 'px" ' + (o.label ? 'role="img" aria-label="' + esc(o.label) + '"' : 'aria-hidden="true"') + '>' + imgs + '</span>';
  }

  /* ---------- live 3D ---------- */
  const S = { state: 'idle', canvas: null, renderer: null, scene: null, camera: null, model: null, mixer: null, clips: {}, act: null, idle: null, kit: null, R: null, parts: {}, clay: null, el: null, mode: '', raf: 0, last: 0, view: null, lookKey: '',
    spin: { yaw: 0, v: 0, drag: false, lx: 0 }, jelly: { s: 0, v: 0 }, hop: { y: 0, v: 0 }, headLag: { a: 0, v: 0 }, exercise: '', exT: 0, bpm: 60, paused: false, giggleAt: 0 };
  const reduce = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let T = null, loadP = null;
  function load() {
    if (loadP) return loadP;
    S.state = 'loading';
    loadP = (async () => {
      const [three, gl, dr, re] = await Promise.all([
        import('three'), import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/DRACOLoader.js'), import('three/addons/environments/RoomEnvironment.js')]);
      T = three;
      const canvas = document.createElement('canvas'); canvas.className = 'S3gl';
      const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      const scene = new T.Scene();
      const pm = new T.PMREMGenerator(renderer); scene.environment = pm.fromScene(new re.RoomEnvironment(renderer), 0.04).texture;
      const key = new T.DirectionalLight(0xfff4e4, 1.6); key.position.set(-4, 8, 6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
      Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 25 }); key.shadow.bias = -0.0005; key.shadow.radius = 6;
      scene.add(key); scene.add(new T.HemisphereLight(0xffffff, 0xe8dcc4, 0.6));
      const ground = new T.Mesh(new T.CircleGeometry(4, 48), new T.ShadowMaterial({ opacity: 0.16 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
      const camera = new T.PerspectiveCamera(30, 1, 0.1, 100);
      const draco = new dr.DRACOLoader(); draco.setDecoderPath('draco/'); draco.setDecoderConfig({ type: 'js' });
      const loader = new gl.GLTFLoader(); loader.setDRACOLoader(draco);
      const gltf = await new Promise((res, rej) => loader.load('3d/shawki.glb', res, null, rej));
      const model = new T.Group(); model.add(gltf.scene); scene.add(model);
      gltf.scene.traverse(o => {
        if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; if (o.material && o.material.name === 'SHAWKI_CLAY') S.clay = o.material; if (o.material && o.material.sheen) o.material.sheen = Math.min(o.material.sheen, 0.4); }
        const m = /^g_([a-z]+)_([a-z]+)__/.exec(o.name);
        if (m && !(o.parent && /^g_/.test(o.parent.name))) (S.parts[m[1] + '_' + m[2]] = S.parts[m[1] + '_' + m[2]] || []).push(o);
      });
      S.mixer = new T.AnimationMixer(gltf.scene);
      gltf.animations.forEach(a => { S.clips[a.name] = S.mixer.clipAction(a); });
      S.mixer.addEventListener('finished', e => { if (e.action === S.act) { S.act.fadeOut(0.15); S.idle.reset().fadeIn(0.15).play(); S.act = null; } });
      S.idle = S.clips.idle_dance; if (S.idle) S.idle.play();
      S.kit = typeof s3PoseKit === 'function' ? s3PoseKit(T) : null;
      S.R = S.kit ? S.kit.rig(gltf.scene) : null;
      Object.assign(S, { canvas, renderer, scene, camera, model, gltfScene: gltf.scene, head: gltf.scene.getObjectByName('head') });
      S.view = { apply: applyLook };
      applyLook(look());
      wire(canvas);
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); giveUp('context lost'); });
      S.state = 'ready';
      attach();
    })().catch(err => { S.state = 'failed'; S.diag = 'could not load: ' + String(err && err.message || err).slice(0, 80); try { console.warn('Shawki 3D could not load', err); } catch (e) { } document.querySelectorAll('.S3stage').forEach(fallback); });
    return loadP;
  }
  function applyLook(st) {
    if (!S.model) return;
    for (const k in S.parts) {
      const i = k.indexOf('_'), cat = k.slice(0, i), id = k.slice(i + 1);
      const on = !!(cat === 'face' ? (st.face || []).includes(id) : cat === 'hair' ? (hairShown(st) && st.hair === id) : st[cat] === id);
      S.parts[k].forEach(o => { o.visible = on; });
    }
    if (S.clay) S.clay.color.set(col(st)[3]);
    S.lookKey = JSON.stringify(st);
  }
  function fallback(el) {
    if (el.dataset.fb) return; el.dataset.fb = '1';
    // the dressed-up picture of Shawki stays (never the old flat buddy)
    if (el.querySelector('.S3ph')) return; // its picture of Shawki is already showing
    el.insertAdjacentHTML('beforeend', '<span class="S3fb">' + still(Math.round(el.clientHeight * 0.92) || 220, { full: true }) + '</span>');
  }
  // move the one canvas to the stage that is on screen now (a sheet's stage wins over the page's)
  function attach() {
    const all = [...document.querySelectorAll('.S3stage')];
    const el = all.reverse().find(e => e.isConnected && e.offsetParent !== null) || null;
    if (S.state === 'failed') { all.forEach(e => { e.classList.remove('live'); fallback(e); }); return; }
    if (!el) { stop(); S.el = null; return; }
    if (S.state !== 'ready') { if (S.state === 'idle') load(); el.classList.add('loading'); return; }
    if (el !== S.el || S.canvas.parentNode !== el) {
      if (S.el && S.el !== el) S.el.classList.remove('live');
      S.el = el; el.classList.remove('loading'); el.appendChild(S.canvas); S.needLive = true;
      S.mode = el.dataset.s3 || 'hero';
      S.spin.yaw = 0; S.spin.v = 0;
      if (S.mode !== 'move') setExercise('');
    }
    S.mode = el.dataset.s3 || 'hero';
    if (S.mode === 'move') setExercise(el.dataset.mv || '', el.dataset.run !== '0');
    const st = look(); if (JSON.stringify(st) !== S.lookKey) applyLook(st);
    size(); start();
  }
  function size() {
    const el = S.el; if (!el) return;
    const w = el.clientWidth || 300, h = el.clientHeight || 300;
    if (S.cw !== w || S.ch !== h) { S.cw = w; S.ch = h; S.renderer.setSize(w, h, false); S.camera.aspect = w / h; S.camera.updateProjectionMatrix(); }
  }
  function frameCamera(floor) {
    const c = S.camera, a = c.aspect || 1;
    if (floor) { const d = Math.max(8, 10.3 / a); c.position.set(-0.8, 2.4, d); c.lookAt(0, .75, 0); return; }
    // whole body: Shawki stands about 4 units tall, tines included, with room for a hop
    const d = Math.max(10.4, 6.2 / a); c.position.set(-2.2, 3.1, d); c.lookAt(0, 2.35, 0);
  }
  function start() { if (!S.raf) { S.last = performance.now(); S.raf = requestAnimationFrame(tick); } }
  function stop() { if (S.raf) cancelAnimationFrame(S.raf); S.raf = 0; }
  function tick(now) {
    S.raf = 0;
    try { tickBody(now); } catch (err) { giveUp(err); }
  }
  function giveUp(err) {
    S.state = 'failed'; stop(); try { console.warn('Shawki 3D stopped', err); } catch (e) { } S.diag = 'stopped: ' + String(err && err.message || err).slice(0, 80);
    if (S.canvas && S.canvas.parentNode) S.canvas.parentNode.removeChild(S.canvas);
    document.querySelectorAll('.S3stage').forEach(el => { el.classList.remove('live'); fallback(el); });
  }
  function tickBody(now) {
    if (!S.el || !S.el.isConnected || document.hidden) { if (S.el && !S.el.isConnected) S.el = null; return; }
    const dt = Math.min(0.05, (now - S.last) / 1000); S.last = now;
    size();
    const still = reduce();
    // --- spin physics: dragging sets the turn speed; let go and it keeps turning, slows, and springs back to face you
    const sp = S.spin;
    if (!sp.drag) {
      if (S.mode === 'dress') sp.v *= Math.pow(0.12, dt);
      else { const k = 18, c = 5.5; sp.v += (-k * wrap(sp.yaw) - c * sp.v) * dt; }
      sp.yaw += sp.v * dt;
    }
    // --- jelly: squash and stretch spring; hop: gravity and a bouncy landing
    const j = S.jelly; j.v += (-160 * j.s - 9 * j.v) * dt; j.s += j.v * dt;
    const hp = S.hop; if (hp.y > 0 || hp.v > 0) { hp.v -= 26 * dt; hp.y += hp.v * dt; if (hp.y <= 0) { hp.y = 0; if (hp.v < -2) j.v -= Math.min(6, -hp.v * .55); hp.v = 0; } }
    // --- head lags behind a fast turn, then catches up
    const hl = S.headLag; hl.v += (-90 * (hl.a + sp.v * 0.045) - 11 * hl.v) * dt; hl.a += hl.v * dt;
    let floor = false;
    if (S.exercise && S.kit && S.R) {
      if (S.exRun && !still) S.exT += dt;
      const dur = S.kit.dur(S.exercise) * (S.exSlow || 1), p = S.kit.sample(S.exercise, (S.exT % dur) / dur);
      S.kit.reset(S.R); S.kit.apply(S.R, p); floor = p.floor > .5;
    } else if (S.mixer) {
      if (S.idle) S.idle.timeScale = S.mode === 'hero' ? 0.42 : S.mode === 'cheer' ? 1 : 0.5;
      S.mixer.update(still ? 0 : dt);
    }
    if (S.head && !S.exercise) { S.head.rotateZ(Math.max(-.5, Math.min(.5, hl.a))); }
    const sq = Math.max(-.35, Math.min(.35, j.s));
    S.model.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5);
    S.model.position.y = hp.y;
    S.model.rotation.y = floor ? 0 : sp.yaw;
    frameCamera(floor);
    S.renderer.render(S.scene, S.camera);
    // only hide the picture once Shawki is really on the canvas; if a frame comes out empty, the picture shows again
    S.frames = (S.frames || 0) + 1;
    const isLive = S.el.classList.contains('live');
    if ((S.needLive && S.frames % 4 === 0) || (isLive && S.frames % 45 === 0)) {
      if (drew()) { S.needLive = false; S.empty = 0; S.el.classList.add('live'); S.diag = 'drawing ' + (S.exercise || S.mode); }
      else { S.empty = (S.empty || 0) + 1; S.diag = 'empty frame ' + (S.exercise || S.mode); if (isLive && S.empty >= 2) { S.el.classList.remove('live'); S.needLive = true; } }
    }
    S.raf = requestAnimationFrame(tick);
  }
  function drew() {
    try {
      const gl = S.renderer.getContext(), W = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
      const x0 = Math.floor(W * .2), w = Math.max(1, Math.floor(W * .6)), px = new Uint8Array(w * H * 4);
      gl.readPixels(x0, 0, w, H, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let n = 0; for (let i = 3; i < px.length; i += 4 * 37) if (px[i] > 200 && ++n > 25) return true;
      return false;
    } catch (e) { return true; }
  }
  const wrap = a => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
  function wire(cv) {
    const sp = S.spin; let down = null;
    cv.style.touchAction = 'pan-y';
    cv.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now(), id: e.pointerId }; sp.lx = e.clientX; sp.drag = false; });
    cv.addEventListener('pointermove', e => {
      if (!down || S.mode === 'move') return;
      const dx = e.clientX - sp.lx, tot = e.clientX - down.x;
      if (!sp.drag && Math.abs(tot) > 6 && Math.abs(tot) > Math.abs(e.clientY - down.y)) { sp.drag = true; try { cv.setPointerCapture(down.id); } catch (x) { } }
      if (sp.drag) { const r = dx / Math.max(120, cv.clientWidth) * Math.PI * 1.6; sp.yaw += r; sp.v = r / (1 / 60); sp.lx = e.clientX; e.preventDefault(); }
    });
    const up = e => {
      if (!down) return;
      const quick = performance.now() - down.t < 350 && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8;
      if (sp.drag) { sp.v = Math.max(-14, Math.min(14, sp.v)); } else if (quick && S.mode !== 'move') tickle();
      sp.drag = false; down = null;
    };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => { sp.drag = false; down = null; });
  }
  function play(name) {
    const a = S.clips[name]; if (!a || !S.idle || S.exercise) return;
    if (S.act && S.act !== a) S.act.fadeOut(0.08);
    a.reset(); a.setLoop(T.LoopOnce, 1); a.clampWhenFinished = true; S.idle.fadeOut(0.08); a.fadeIn(0.08).play(); S.act = a;
  }
  function tickle() {
    S.hop.v = 5.2; S.hop.y = 0.001; S.jelly.v += 3.5;
    play(Math.random() < .7 ? 'happy_jump' : 'oops');
    if (performance.now() - S.giggleAt > 900) { S.giggleAt = performance.now(); snd(Math.random() < .5 ? 'giggle' : 'chuckle'); }
  }
  function cheer() { if (S.state !== 'ready') return; S.hop.v = 6; S.hop.y = 0.001; S.jelly.v += 4; play('happy_jump'); }
  function setExercise(mv, run) {
    const k = S.kit; const name = mv && k && k.has(mv) ? mv : (mv ? 'march' : '');
    if (name !== S.exercise) { S.exercise = name; S.exT = 0; if (S.R) S.kit.reset(S.R); if (!name && S.idle) { S.mixer.stopAllAction(); S.idle.reset().play(); } else if (name) S.mixer.stopAllAction(); }
    S.exRun = run !== false;
  }
  // sounds: Ziad's picks and George's giggles, all behind the one sound switch
  let AC = null; const BUF = {};
  function snd(name, vol) {
    if (typeof sfxOn === 'function' && !sfxOn()) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume();
      const p = BUF[name] || (BUF[name] = fetch('sound/' + name + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => AC.decodeAudioData(b, res, rej))));
      p.then(b => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = vol == null ? 1 : vol; s.connect(g).connect(AC.destination); s.start(); }).catch(() => { BUF[name] = null; });
    } catch (e) { }
  }
  function warm() { ['tick', 'countdown', 'win', 'water'].forEach(n => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (!BUF[n]) BUF[n] = fetch('sound/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => AC.decodeAudioData(b, res, rej))); } catch (e) { } }); }
  let pend = 0;
  const mo = new MutationObserver(() => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; attach(); }); });
  function boot() { mo.observe(document.body, { childList: true, subtree: true }); document.addEventListener('visibilitychange', () => { if (!document.hidden) attach(); }); window.addEventListener('resize', () => { S.cw = 0; }); attach(); }
  return { diag: () => (S.state || '') + (S.diag ? ', ' + S.diag : ''), COLS, COVER, blank, look, setLook, layers, still, load, attach, cheer, play, snd, warm, setExercise, boot, get state() { return S.state; }, get S() { return S; } };
})();
