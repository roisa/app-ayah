/* Journey to Jannah – Settings (sound, language, Helping hand) and the parent area behind the
   hold-to-open gate: a progress report without scores or rankings, accessibility, the prayer
   pause and reset. */
(function () {
  const MJ = window.MJ, $ = MJ.$;
  const t = (k, v) => MJ.i18n.t(k, v);
  const tog = (on, key, label) => `<button class="tog${on ? ' on' : ''}" data-k="${key}" role="switch" aria-checked="${!!on}"><span>${t(label)}</span><i></i></button>`;

  const Parents = {
    openSettings() { Parents.renderSettings(); MJ.UI.ov('settings', true); },
    renderSettings() {
      const st = MJ.Save.data.settings;
      $('#togSound').innerHTML = tog(st.sound, 'sound', 'tSound') + tog(st.music, 'music', 'tMusic') + tog(st.voice, 'voice', 'tVoice');
      $('#segLang').innerHTML = [['en', 'English'], ['id', 'Bahasa Indonesia']].map(([l, n]) => `<button data-l="${l}" class="${MJ.i18n.lang === l ? 'on' : ''}">${n}</button>`).join('');
      $('#togEasy').innerHTML = tog(st.easy, 'easy', 'tEasy');
    },
    open() { Parents.render(); MJ.UI.ov('parents', true); },
    render() {
      const s = MJ.Save.data, st = s.settings, P = MJ.Progress;
      $('#togAccess').innerHTML = tog(st.sound, 'sound', 'tSound') + tog(st.music, 'music', 'tMusic') + tog(st.voice, 'voice', 'tVoice') + tog(st.calm, 'calm', 'tCalm') + tog(st.hints, 'hints', 'tHints') + tog(st.easy, 'easy', 'tEasy');
      const vals = P.values();
      $('#report').innerHTML = `<div class="rnums"><div><b>${P.levelsDone()}</b>${t('rLevels')}</div><div><b>${P.deedCount()}</b>${t('rDeeds')}</div><div><b>${MJ.Save.count('badges')} / ${MJ.BADGES.length}</b>${t('rBadges')}</div><div><b>${Math.round(s.stats.secs / 60)} ${t('min')}</b>${t('rTime')}</div></div>
        <label style="margin-top:10px">${t('rValues')}</label><div class="rlist">${vals.length ? vals.map((v) => `<span class="on">✓ ${t(v)}</span>`).join('') : '<span>—</span>'}</div>`;
      MJ.Prayer.renderSettings();
    },
    init() {
      $('#stClose').onclick = () => MJ.UI.ov('settings', false);
      $('#toParents').onclick = () => { MJ.UI.ov('settings', false); MJ.UI.gate(Parents.open); };
      $('#sClose').onclick = () => { MJ.UI.ov('parents', false); MJ.Prayer.recheck(); MJ.Prayer.renderChip(Date.now()); };
      $('#segLang').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; MJ.i18n.set(b.dataset.l); Parents.renderSettings(); });
      const onTog = (e) => {
        const b = e.target.closest('.tog'); if (!b) return; const st = MJ.Save.data.settings, k = b.dataset.k;
        st[k] = !st[k]; MJ.Save.save();
        if (k === 'music') { if (st.music) MJ.Audio.musicOn(); else MJ.Audio.musicOff(); }
        if (k === 'voice' && !st.voice) MJ.Audio.hush();
        MJ.Audio.sfx.tap(); MJ.UI.renderTop(); Parents.renderSettings(); if ($('#parents').classList.contains('on')) Parents.render();
      };
      ['togSound', 'togEasy', 'togAccess'].forEach((id) => $('#' + id).addEventListener('click', onTog));
      MJ.holdable($('#resetHold'), 3000, () => { MJ.Save.reset(); Parents.render(); MJ.UI.toast(t('resetDone')); });
      MJ.on('lang', () => { if ($('#parents').classList.contains('on')) Parents.render(); });
    },
  };
  MJ.Parents = Parents;
})();
