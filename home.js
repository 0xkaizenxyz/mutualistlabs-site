/* Home page: the inspection belt and the declaration form. */
(() => {
  const $ = id => document.getElementById(id);

  /* belt: the parcels are already in the HTML; this moves them */
  const slots = [...$('outer').children], calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 10, run = !calm.matches, timer;
  const show = i => {
    at = (i + slots.length) % slots.length;
    const d = slots[at].dataset;
    for (const id of ['outer', 'inner']) $(id).style.transform = `translateX(${-(at + .5) * 270}px)`;
    $('stk').textContent = d.ok ? 'Genuine' : 'Do not touch';
    $('stk').className = d.ok ? 'stk ok' : 'stk';
    $('rt').textContent = d.t;
    $('rm').textContent = d.m;
    slots.forEach((b, k) => { b.tabIndex = Math.abs(k - at) < 2 ? 0 : -1; });
  };
  const clock = () => {
    clearInterval(timer);
    if (run) timer = setInterval(() => { if (!document.hidden) show(at + 1); }, 3600);
    $('play').textContent = run ? 'Pause' : 'Play';
  };
  const stop = i => { run = false; clock(); show(i); };
  $('prev').onclick = () => stop(at - 1);
  $('next').onclick = () => stop(at + 1);
  $('play').onclick = () => { run = !run; clock(); };
  $('outer').onclick = e => { const b = e.target.closest('button'); if (b) stop(slots.indexOf(b)); };
  $('ctl').hidden = false;
  show(at); clock();

  /* declaration */
  const f = $('form'), fields = ['wallet', 'tx', 'amount', 'token', 'sender', 'chain', 'from', 'to'];
  let s = Q.load() || Q.fresh();
  const fill = () => { fields.forEach(k => { $(k).value = s[k]; }); $('csv').checked = s.csv; $('i-' + s.intent).checked = true; };
  const clearMarks = () => f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
  const draw = () => {
    f.querySelectorAll('[data-for]').forEach(c => { c.hidden = !c.dataset.for.split(' ').includes(s.intent); });
    const m = Q.missing(s);
    $('q').textContent = Q.text(s);
    $('need').textContent = m.length ? 'Still needed: ' + m.map(x => x[1]).join('; ') + '.' : Q.note(s);
  };
  const ready = () => {
    clearMarks();
    const m = Q.missing(s);
    if (!m.length) return true;
    m.forEach(([id]) => $(id).setAttribute('aria-invalid', 'true'));
    $(m[0][0]).focus();
    return false;
  };
  f.addEventListener('input', e => {
    const x = e.target;
    if (x.name === 'intent') s.intent = x.value;
    else if (x.id === 'csv') s.csv = x.checked;
    else s[x.id] = x.value;
    x.removeAttribute('aria-invalid');
    const err = $('e-' + x.id);
    if (err) { const why = Q.secret(x.value, x.id === 'tx'); if (why) x.value = s[x.id] = ''; err.textContent = why; }
    draw();
  });
  f.addEventListener('submit', e => { e.preventDefault(); if (ready()) { Q.save(s); location.href = '/start.html'; } });
  $('copy').onclick = e => { if (ready()) Q.copy(e.currentTarget, Q.text(s)); };
  $('example').onclick = () => { s = Q.sample(); clearMarks(); f.querySelectorAll('.err').forEach(x => { x.textContent = ''; }); fill(); draw(); };
  f.hidden = false; fill(); draw();
})();
