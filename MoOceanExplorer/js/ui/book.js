/* Mo Ocean Explorer – the Ocean Book (encyclopedia) and the animal page.
   Both are drawn from OX.CREATURES, so a new animal in the data appears here by itself. */
(function () {
  const OX = window.OX, $ = OX.$, A = () => OX.Art;
  const t = (k, v) => OX.i18n.t(k, v);
  const S = () => OX.Save.data;
  const CAT_ICON = { all: 'art/treasures/compass.webp', fish: 'art/creatures/clownfish.webp', mammal: 'art/fish/dolphin.webp', reptile: 'art/creatures/green-sea-turtle.webp', mollusk: 'art/creatures/octopus.webp', crustacean: 'art/fish/crab.webp', other: 'art/creatures/starfish.webp' };
  const G = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const ROW = {
    habitat: ['#3fa8ff', G('<path d="M3 12l9-8 9 8M6 10v9h12v-9"/>')], diet: ['#ff8a1f', G('<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>')],
    size: ['#22c08d', G('<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l2 2M13 6l2 2"/>')], where: ['#ff5fa8', G('<path d="M12 21s7-6.5 7-11.5A7 7 0 0 0 5 9.5C5 14.500 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>')],
  };

  const Book = {
    cat: 'all', cur: null, seenNew: {},
    show() { Book.render(); OX.UI.show('book'); },
    render() {
      const s = S(), cats = ['all', ...OX.CATS];
      $('#bookN').textContent = `${OX.Save.count('found')}/${OX.CREATURES.length}`;
      $('#bookCats').innerHTML = cats.map((c) => `<button class="cat${Book.cat === c ? ' on' : ''}" data-c="${c}"><img src="${CAT_ICON[c]}" alt=""><span style="width:auto;height:auto">${t('cat.' + c)}</span></button>`).join('');
      const list = OX.CREATURES.filter((c) => Book.cat === 'all' || c.cat === Book.cat);
      $('#bookGrid').innerHTML = list.length ? list.map((c) => {
        const on = !!s.found[c.id];
        return `<button class="card${on ? '' : ' off'}" data-id="${c.id}"><div class="pic"><span>${A().creature(c)}</span>${on ? '' : '<i class="q">?</i>'}</div><b>${on ? OX.L(c.name) : '???'}</b><small>${on ? t('cat.' + c.cat) : OX.L(OX.world(c.world).name)}</small>${on && s.found[c.id] === 1 && !Book.seenNew[c.id] ? `<span class="new">${t('new')}</span>` : ''}</button>`;
      }).join('') : `<p class="empty">${t('catEmpty')}</p>`;
    },
    open(id) {
      const c = OX.creature(id); if (!c || !S().found[id]) return;
      Book.cur = id; Book.seenNew[id] = 1; Book.shut = { 0: true, 1: true, 2: true };
      Book.page(); OX.UI.show('animal');
      setTimeout(() => { if (OX.scene === 'animal') OX.Audio.say(OX.L(c.name)); }, 350);
    },
    page() {
      const c = OX.creature(Book.cur), open = OX.Game.factsOpen(c.id);
      const row = (k, label, text) => `<div class="arow"><i style="background:${ROW[k][0]}">${ROW[k][1]}</i><div><small>${label}</small><span>${text}</span></div></div>`;
      $('#anName').textContent = OX.L(c.name);
      $('#anPage').innerHTML = `
        <div class="astage" id="anStage"><span class="catchip">${t('cat.' + c.cat)}</span><div class="big" id="anBig">${A().creature(c)}</div><span class="rb speak"><img class="ico" src="ui/sound-on.webp" alt=""></span></div>
        <p class="asay">${OX.L(c.say)}</p>
        <div class="arows">${row('habitat', t('habitat'), OX.L(c.habitat))}${row('diet', t('diet'), OX.L(c.diet))}${row('size', t('size'), OX.L(c.size))}${row('where', t('foundIn'), OX.L(OX.world(c.world).name))}</div>
        <div class="afacts"><h4>${t('funFacts')}</h4>${c.facts.map((f, i) => i >= open
          ? `<div class="fact-b lock"><i>?</i><span>${t('factLocked')}</span></div>`
          : `<button class="fact-b${Book.shut[i] ? ' shut' : ''}" data-f="${i}"><i>${i + 1}</i><span>${Book.shut[i] ? t('factTap') : OX.L(f)}</span></button>`).join('')}</div>
        <h4>${t('care')}</h4><div class="acare"><span>${A().heart()}</span><div>${OX.L(c.care)}</div></div>`;
    },
    init() {
      $('#bookCats').addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b) return; OX.Audio.sfx.tap(); Book.cat = b.dataset.c; Book.render(); });
      $('#bookGrid').addEventListener('click', (e) => {
        const b = e.target.closest('[data-id]'); if (!b) return;
        if (b.classList.contains('off')) { OX.Audio.sfx.bubble(); b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); OX.UI.toast(t('bookLocked')); return; }
        OX.Audio.sfx.tap(); Book.open(b.dataset.id);
      });
      $('#anPage').addEventListener('click', (e) => {
        const c = OX.creature(Book.cur); if (!c) return;
        const f = e.target.closest('[data-f]');
        if (f) { const i = +f.dataset.f; if (Book.shut[i]) { Book.shut[i] = false; OX.Audio.sfx.star(i); f.classList.remove('shut'); f.querySelector('span').textContent = OX.L(c.facts[i]); OX.UI.burst(f.querySelector('i'), '#ffc928'); } OX.Audio.say(OX.L(c.facts[i])); return; }
        if (e.target.closest('.fact-b.lock')) { OX.Audio.sfx.bubble(); OX.UI.toast(t('factLocked')); return; }
        if (e.target.closest('#anStage')) { const big = $('#anBig'); big.classList.remove('spin'); void big.offsetWidth; big.classList.add('spin'); OX.Audio.sfx.bubble(); OX.Audio.say(`${OX.L(c.name)}. ${OX.L(c.say)}`); }
      });
      OX.on('lang', () => { if (OX.scene === 'book') Book.render(); if (OX.scene === 'animal' && Book.cur) Book.page(); });
      OX.on('save:reset', () => { Book.cur = null; Book.seenNew = {}; });
    },
  };
  OX.Book = Book;
})();
