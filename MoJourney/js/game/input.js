/* Journey to Jannah – controls.
   Keyboard and on-screen buttons end up as the same small "pad" object:
     { left, right, jump (held), jumpP (just pressed), fireP (just pressed) }
   Keyboard: arrows or A/D to walk · Up, W or Space to jump (hold longer = higher) · X or F to use
   the bow or the hat · P or Esc to pause.
   Touch: a walk strip on the left, a big jump button on the right, and a second button that
   appears only while the hero is holding the bow or the hat.
   To add a game controller or a second player later, add another source in pad(). */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const held = {}, T = { left: false, right: false, jump: false };
  const edge = { jump: 0, fire: 0, pause: 0 };
  const JUMP = ['ArrowUp', 'Space', 'KeyW'], FIRE = ['KeyX', 'KeyF', 'Enter', 'ShiftLeft', 'ShiftRight'];

  window.addEventListener('keydown', (e) => {
    if (MJ.scene !== 'play' || e.metaKey || e.ctrlKey) return;
    const c = e.code;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(c)) e.preventDefault();
    if (e.repeat) return;
    held[c] = true;
    if (JUMP.includes(c)) edge.jump++;
    if (FIRE.includes(c)) edge.fire++;
    if (c === 'Escape' || c === 'KeyP') edge.pause++;
  });
  window.addEventListener('keyup', (e) => { held[e.code] = false; });
  window.addEventListener('blur', () => { for (const k in held) held[k] = false; T.left = T.right = T.jump = false; });

  const take = (k) => { const n = edge[k]; edge[k] = 0; return n > 0; };

  const Input = {
    T, edge, take,
    pad() {
      return {
        left: !!held.ArrowLeft || !!held.KeyA || T.left, right: !!held.ArrowRight || !!held.KeyD || T.right,
        jump: JUMP.some((k) => held[k]) || T.jump, jumpP: take('jump'), fireP: take('fire'),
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
      const b = $('#cJump');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); T.jump = true; edge.jump++; });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => b.addEventListener(ev, () => { b.classList.remove('on'); T.jump = false; }));
      const fb = $('#cFire');
      fb.addEventListener('pointerdown', (e) => { e.preventDefault(); fb.classList.add('on'); edge.fire++; });
      ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => fb.addEventListener(ev, () => fb.classList.remove('on')));
      /* no scrolling, zooming or text selection while playing */
      $('#play').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
      $('#play').addEventListener('contextmenu', (e) => e.preventDefault());
    },
  };
  MJ.Input = Input;
})();
