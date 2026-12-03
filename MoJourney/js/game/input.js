/* Journey to Jannah – controls.
   Keyboard and on-screen buttons end up as the same small "pad" object:
     { left, right, jump (held), jumpP (just pressed), powerP (just pressed) }
   One player:  arrows or A/D to walk · Up, W or Space to jump · X, / or Shift for the power ·
                C, Q or Tab to switch hero · P or Esc to pause.
   Two players: player 1 (Baby Mo) arrows, Up or Space, / or Right Shift or Enter ·
                player 2 (Baby Ais) A/D, W, E or F.
   To add a game controller later, write its state into `T` (touch) or add a third source in pad(). */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const held = {}, T = { left: false, right: false, jump: false };
  const edge = { jump1: 0, jump2: 0, pow1: 0, pow2: 0, sw: 0, pause: 0 };
  const J1 = ['ArrowUp', 'Space'], J2 = ['KeyW'], P1 = ['Slash', 'ShiftRight', 'Enter', 'Period'], P2 = ['KeyE', 'KeyF'], PS = ['KeyX', 'ShiftLeft'];

  window.addEventListener('keydown', (e) => {
    if (MJ.scene !== 'play' || e.metaKey || e.ctrlKey) return;
    const c = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Slash'].includes(c)) e.preventDefault();
    if (e.repeat) return;
    held[c] = true;
    if (J1.includes(c)) edge.jump1++; if (J2.includes(c)) edge.jump2++;
    if (P1.includes(c) || PS.includes(c)) edge.pow1++; if (P2.includes(c)) edge.pow2++;
    if (c === 'KeyC' || c === 'KeyQ' || c === 'Tab') edge.sw++;
    if (c === 'Escape' || c === 'KeyP') edge.pause++;
  });
  window.addEventListener('keyup', (e) => { held[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; T.left = T.right = T.jump = false; });

  const any = (list) => list.some((k) => held[k]);
  const take = (k) => { const n = edge[k]; edge[k] = 0; return n > 0; };

  const Input = {
    T, edge, take,
    /* mode: 'solo' (every key and the touch buttons), 'p1' or 'p2' */
    pad(mode) {
      if (mode === 'p2') return { left: !!held.KeyA, right: !!held.KeyD, jump: any(J2), jumpP: take('jump2'), powerP: take('pow2') };
      const solo = mode === 'solo';
      const j2 = solo ? take('jump2') : false, p2 = solo ? take('pow2') : false;
      return {
        left: !!held.ArrowLeft || T.left || (solo && !!held.KeyA), right: !!held.ArrowRight || T.right || (solo && !!held.KeyD),
        jump: any(J1) || T.jump || (solo && any(J2)), jumpP: take('jump1') || j2, powerP: take('pow1') || p2,
      };
    },
    clear() { for (const k in edge) edge[k] = 0; for (const k in held) held[k] = false; T.left = T.right = T.jump = false; },

    init() {
      /* walking: one wide strip, the left half walks left and the right half walks right, so a
         thumb can slide from one to the other without lifting */
      const dp = $('#dpad');
      const side = (e) => { const r = dp.getBoundingClientRect(), right = e.clientX > r.left + r.width / 2; T.left = !right; T.right = right; dp.dataset.on = right ? 'r' : 'l'; };
      dp.addEventListener('pointerdown', (e) => { e.preventDefault(); try { dp.setPointerCapture(e.pointerId); } catch (x) {} side(e); });
      dp.addEventListener('pointermove', (e) => { if (T.left || T.right) side(e); });
      const up = () => { T.left = T.right = false; dp.dataset.on = ''; };
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => dp.addEventListener(ev, up));

      const btn = (id, down, upFn) => {
        const b = $(id);
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); down(); });
        ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => { b.classList.remove('on'); upFn && upFn(); }));
      };
      btn('#cJump', () => { T.jump = true; edge.jump1++; }, () => { T.jump = false; });
      btn('#cPow', () => { edge.pow1++; });
      btn('#cSw', () => { edge.sw++; });
      $('#hWho').addEventListener('click', () => { edge.sw++; });
      /* no scrolling, zooming or text selection while playing */
      $('#play').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
      $('#play').addEventListener('contextmenu', (e) => e.preventDefault());
    },
  };
  MJ.Input = Input;
})();
