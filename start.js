/* Get started: puts the visitor's own question into the steps, and lets them tick steps off. */
(() => {
  const $ = id => document.getElementById(id), KEY = 'll-steps';
  document.documentElement.classList.add('js');
  const s = Q.load();
  if (s) {
    const q = Q.text(s);
    document.querySelectorAll('[data-q]').forEach(x => { x.textContent = q; });
    document.querySelectorAll('[data-curl]').forEach(x => { x.textContent = Q.curl(q); });
    $('q-title').textContent = 'Your question';
    $('q-note').textContent = Q.note(s);
    $('q-edit').textContent = 'Change it';
  }
  document.querySelectorAll('pre[data-copy], .plabel [data-q]').forEach(p => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'copy'; b.textContent = 'Copy';
    b.onclick = () => Q.copy(b, p.textContent);
    if (p.closest('.plabel')) $('q-row').prepend(b); else p.after(b);
  });

  /* gates */
  const gates = [...document.querySelectorAll('.gate')];
  const pick = r => {
    gates.forEach(g => g.setAttribute('aria-pressed', g.dataset.r === r));
    for (const x of ['desktop', 'cli']) $(x).hidden = x !== r;
  };
  gates.forEach(g => { g.onclick = () => pick(g.dataset.r); });
  const fromHash = () => { const h = location.hash.slice(1); if (h === 'cli' || h === 'desktop') { pick(h); $(h).scrollIntoView(); } };
  $('gates').hidden = false; pick('desktop'); fromHash(); addEventListener('hashchange', fromHash);

  /* ticks */
  let done = [];
  try { done = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* storage off: ticks last for this visit */ }
  if (!Array.isArray(done)) done = [];
  document.querySelectorAll('.stops > li').forEach(li => {
    const id = li.dataset.s || li, /* the last step has no id: it comes round again with every question, so its tick is not kept */
       n = [...li.parentNode.children].indexOf(li) + 1, b = document.createElement('button');
    b.type = 'button'; b.className = 'st'; b.setAttribute('aria-label', `Step ${n} done: ${li.querySelector('h3').textContent}`);
    const draw = () => { const d = done.includes(id); li.classList.toggle('done', d); b.setAttribute('aria-pressed', d); b.textContent = d ? '✓' : n; };
    b.onclick = () => { done = done.includes(id) ? done.filter(x => x !== id) : [...done, id]; try { localStorage.setItem(KEY, JSON.stringify(done.filter(x => typeof x === 'string'))); } catch { /* as above */ } draw(); };
    li.prepend(b); draw();
  });
})();
