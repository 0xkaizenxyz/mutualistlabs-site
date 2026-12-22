/* Builds the question on the home page and carries it to start.html.
   Everything stays in this browser: no request is made. The question is kept in sessionStorage,
   which the browser clears when the tab closes; ticked setup steps are kept in localStorage. */
const Q = (() => {
  const PEER = '32d752272593c042888bb6e997c466d3574a9f52';
  const isAddr = s => /^0x[0-9a-fA-F]{40}$/.test(s.trim());
  const isTx = s => /^0x[0-9a-fA-F]{64}$/.test(s.trim());
  const isAmount = s => /^(\d+|\d{1,3}(,\d{3})+)(\.\d+)?$/.test(s.trim());
  const isToken = s => /^[A-Za-z0-9.]{1,12}$/.test(s.trim());
  const day = ago => {
    const d = new Date(Date.now() - ago * 864e5); // LedgerLens works in whole UTC days
    return d.toISOString().slice(0, 10);
  };
  const days = s => Math.round((Date.parse(s.to) - Date.parse(s.from)) / 864e5) + 1;
  const fresh = () => ({ intent: 'paid', wallet: '', tx: '', amount: '', token: 'USDC', sender: '', chain: 'Base', from: day(30), to: day(0), csv: false });
  const sample = () => ({ ...fresh(), intent: 'all', wallet: '0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe', chain: 'Ethereum', from: '2024-02-23', to: '2024-02-27' });

  // Anything shaped like a secret. The page clears the field and says why.
  const secret = (s, allowHash) => {
    s = s.trim();
    if (s.split(/\s+/).length >= 6) return 'That looks like a recovery phrase, so we cleared it. LedgerLens only ever needs a public address.';
    if (!allowHash && /^(0x)?[0-9a-fA-F]{64}$/.test(s)) return 'That is 64 characters: a transaction hash or a private key, so we cleared it. A wallet address is 0x and 40 characters.';
    if (allowHash && /^[0-9a-fA-F]{64}$/.test(s)) return 'Without 0x in front, that could be a private key, so we cleared it. A transaction hash starts with 0x.';
    return '';
  };

  // [field id, what is missing], in the order the form shows them
  const missing = s => {
    const m = [];
    if (s.intent === 'tx') { if (!isTx(s.tx)) m.push(['tx', 'a full transaction hash']); return m; }
    if (!isAddr(s.wallet)) m.push(['wallet', 'a full wallet address']);
    if (s.intent === 'paid') {
      if (!isAmount(s.amount)) m.push(['amount', 'the amount in figures, like 4,000']);
      if (!isToken(s.token)) m.push(['token', 'a token symbol']);
      if (s.sender.trim() && !isAddr(s.sender)) m.push(['sender', 'a full sender address, or none']);
    }
    if (!(days(s) > 0)) m.push(['to', 'an end date on or after the start']);
    else if (s.from > day(0)) m.push(['from', 'a start date that is not in the future']);
    return m;
  };

  const text = s => {
    const w = isAddr(s.wallet) ? s.wallet.trim() : '[wallet address]';
    const on = s.chain ? ' on ' + s.chain : '';
    const when = ` between ${s.from || '[start]'} and ${s.to || '[end]'}`;
    if (s.intent === 'tx') return `What did transaction ${isTx(s.tx) ? s.tx.trim() : '[transaction hash]'}${on} do, and what was it worth?`;
    if (s.intent === 'paid') return `Did ${w} receive ${isAmount(s.amount) ? s.amount.trim() : '[amount]'} ${isToken(s.token) ? s.token.trim() : '[token]'}${isAddr(s.sender) ? ' from ' + s.sender.trim() : ''}${on}${when}? If not in full, what is the difference?`;
    if (s.intent === 'odd') return `What did ${w} receive${on}${when}? Which of it is spam, a lookalike token or address poisoning?`;
    return `What did ${w} receive${on}${when}?${s.csv ? ' Give me every receipt as a CSV.' : ''}`;
  };

  const note = s => {
    if (s.intent !== 'tx' && days(s) > 270) return `That is ${days(s)} days, and one question covers up to 270. The answer will name the dates it left out, so ask in parts.`;
    if (!s.chain) return 'With no chain given, LedgerLens will ask you which one.';
    return 'Usually 0.5 to 2 US cents, rarely over 4.';
  };

  const curl = q => `curl http://localhost:8377/v1/messages \\
  -H 'content-type: application/json' \\
  -d '${JSON.stringify({ model: PEER + '@ledgerlens', max_tokens: 2048, messages: [{ role: 'user', content: q }] })}'`;

  const KEY = 'll-question';
  const save = s => { try { sessionStorage.setItem(KEY, JSON.stringify(s)); return true; } catch { return false; } };
  const load = () => {
    try {
      const o = JSON.parse(sessionStorage.getItem(KEY)), s = fresh();
      if (!o) return null;
      for (const k in s) if (typeof o[k] === typeof s[k]) s[k] = o[k];
      return missing(s).length ? null : s;
    } catch { return null; }
  };
  const copy = async (b, t) => {
    const was = b.dataset.was || (b.dataset.was = b.textContent);
    try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Select the text to copy it'; }
    setTimeout(() => { b.textContent = was; }, 1800);
  };
  return { fresh, sample, secret, missing, text, note, curl, save, load, copy };
})();
if (typeof module !== 'undefined') module.exports = Q;
