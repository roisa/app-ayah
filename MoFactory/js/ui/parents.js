/* Mo Factory – parent area (behind the hold-to-open gate): difficulty, a short learning report,
   sound and language, accessibility, the prayer pause and the reset. */
(function () {
  const MF = window.MF, $ = MF.$;
  const t = (k, v) => MF.i18n.t(k, v);
  const SKILLS = ['color', 'shape', 'size', 'count', 'category', 'number', 'multi', 'pattern', 'sequence'];

  const Parents = {
    open() { Parents.render(); MF.UI.ov('parents', true); },
    render() {
      const S = MF.Save.data, st = S.settings;
      $('#segAge').innerHTML = [['little', 'ageLittle'], ['big', 'ageBig']].map(([a, k]) => `<button data-a="${a}" class="${S.age === a ? 'on' : ''}">${t(k)}</button>`).join('');
      $('#ageTip').textContent = t(S.age === 'big' ? 'ageTipBig' : 'ageTipLittle');
      $('#segLang').innerHTML = [['en', 'English'], ['id', 'Bahasa Indonesia']].map(([l, n]) => `<button data-l="${l}" class="${MF.i18n.lang === l ? 'on' : ''}">${n}</button>`).join('');
      const tog = (k, label) => `<button class="tog${st[k] ? ' on' : ''}" data-k="${k}" role="switch" aria-checked="${st[k]}"><span>${t(label)}</span><i></i></button>`;
      $('#togSound').innerHTML = tog('sound', 'tSound') + tog('music', 'tMusic') + tog('voice', 'tVoice');
      $('#togAccess').innerHTML = tog('calm', 'tCalm') + tog('hints', 'tHints');
      /* report */
      let done = 0, stars = 0, total = 0, three = 0;
      MF.WORLDS.filter((w) => w.ready).forEach((w) => { const sv = MF.Save.world(w.id); total += w.levels; for (const k in sv.stars) { done++; stars += sv.stars[k]; if (sv.stars[k] === 3) three++; } });
      const max = Math.max(1, ...SKILLS.map((k) => S.stats.skills[k] || 0));
      $('#report').innerHTML = `<div class="rnums"><div><b>${done} / ${total}</b>${t('rLevels')}</div><div><b>${stars} / ${total * 3}</b>${t('rStars')}</div><div><b>${S.coins}</b>${t('rCoins')}</div></div>
        <label>${t('rSkills')}</label><div class="skills">${SKILLS.map((k) => { const n = S.stats.skills[k] || 0; return `<div class="sk"><span>${t('sk.' + k)}</span><i><u style="width:${Math.round((n / max) * 100)}%"></u></i><b>${n}</b></div>`; }).join('')}</div>
        ${S.age === 'little' && done >= 10 && three / done >= 0.8 ? `<p class="suggest">${t('ageSuggest')}</p>` : ''}`;
      MF.Prayer.renderSettings();
    },
    init() {
      $('#sClose').onclick = () => { MF.UI.ov('parents', false); MF.Prayer.recheck(); MF.Prayer.renderChip(Date.now()); MF.Screens.Home.render(); };
      $('#segAge').addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (!b) return; MF.Save.data.age = b.dataset.a; MF.Save.save(); Parents.render(); });
      $('#segLang').addEventListener('click', (e) => { const b = e.target.closest('[data-l]'); if (!b) return; MF.i18n.set(b.dataset.l); Parents.render(); });
      const onTog = (e) => {
        const b = e.target.closest('.tog'); if (!b) return; const st = MF.Save.data.settings; st[b.dataset.k] = !st[b.dataset.k]; MF.Save.save();
        if (b.dataset.k === 'music') { if (st.music) MF.Audio.musicOn(); else MF.Audio.musicOff(); }
        if (b.dataset.k === 'voice' && !st.voice) MF.Audio.hush();
        MF.UI.renderSound(); Parents.render();
      };
      $('#togSound').addEventListener('click', onTog); $('#togAccess').addEventListener('click', onTog);
      MF.holdable($('#resetHold'), 3000, () => { MF.Save.reset(); MF.UI.coins(); Parents.render(); MF.UI.toast(t('resetDone')); });
    },
  };
  MF.Parents = Parents;
})();
