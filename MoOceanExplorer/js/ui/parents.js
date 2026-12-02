/* Mo Ocean Explorer – Settings (for the child: sound, language, easy swimming) and the parent
   area behind the hold-to-open gate (progress report, accessibility, prayer pause, reset). */
(function () {
  const OX = window.OX, $ = OX.$;
  const t = (k, v) => OX.i18n.t(k, v);
  const tog = (on, key, label) => `<button class="tog${on ? ' on' : ''}" data-k="${key}" role="switch" aria-checked="${!!on}"><span>${t(label)}</span><i></i></button>`;

  const Parents = {
    openSettings() { Parents.renderSettings(); OX.UI.ov('settings', true); },
    renderSettings() {
      const s = OX.Save.data, st = s.settings;
      $('#togSound').innerHTML = tog(st.sound, 'sound', 'tSound') + tog(st.music, 'music', 'tMusic') + tog(st.voice, 'voice', 'tVoice');
      $('#segLang').innerHTML = [['en', 'English'], ['id', 'Bahasa Indonesia']].map(([l, n]) => `<button data-l="${l}" class="${OX.i18n.lang === l ? 'on' : ''}">${n}</button>`).join('');
      $('#togEasy').innerHTML = tog(s.easy, 'easy', 'tEasy');
    },
    open() { Parents.render(); OX.UI.ov('parents', true); },
    render() {
      const s = OX.Save.data, st = s.settings;
      $('#togAccess').innerHTML = tog(st.calm, 'calm', 'tCalm') + tog(st.hints, 'hints', 'tHints');
      const g = OX.Game.stats('reef');
      $('#report').innerHTML = `<div class="rnums"><div><b>${g.a} / ${g.aT}</b>${t('rAnimals')}</div><div><b>${g.p} / ${g.pT}</b>${t('rPuzzles')}</div><div><b>${OX.Save.count('treasures')} / ${OX.TREASURES.length}</b>${t('rTreasures')}</div><div><b>${s.stats.dives}</b>${t('rDives')}</div></div>
        <label style="margin-top:10px">${t('rMet')}</label><div class="rlist">${OX.CREATURES.map((c) => `<span class="${s.found[c.id] ? 'on' : ''}">${s.found[c.id] ? '✓ ' : ''}${OX.L(c.name)}</span>`).join('')}</div>`;
      OX.Prayer.renderSettings();
    },
    init() {
      $('#stClose').onclick = () => OX.UI.ov('settings', false);
      $('#toParents').onclick = () => { OX.UI.ov('settings', false); OX.UI.gate(Parents.open); };
      $('#sClose').onclick = () => { OX.UI.ov('parents', false); OX.Prayer.recheck(); OX.Prayer.renderChip(Date.now()); };
      $('#segLang').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; OX.i18n.set(b.dataset.l); Parents.renderSettings(); });
      const onTog = (e) => {
        const b = e.target.closest('.tog'); if (!b) return; const s = OX.Save.data, st = s.settings, k = b.dataset.k;
        if (k === 'easy') s.easy = !s.easy; else st[k] = !st[k];
        OX.Save.save();
        if (k === 'music') { if (st.music) OX.Audio.musicOn(); else OX.Audio.musicOff(); }
        if (k === 'voice' && !st.voice) OX.Audio.hush();
        OX.Audio.sfx.tap(); OX.UI.renderTop(); Parents.renderSettings(); if ($('#parents').classList.contains('on')) Parents.render();
      };
      ['togSound', 'togEasy', 'togAccess'].forEach((id) => $('#' + id).addEventListener('click', onTog));
      OX.holdable($('#resetHold'), 3000, () => { OX.Save.reset(); Parents.render(); OX.UI.toast(t('resetDone')); });
    },
  };
  OX.Parents = Parents;
})();
