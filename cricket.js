// Bat Ball Stump: Bat beats Ball, Ball beats Stump, Stump beats Bat.
(() => {
  const MOVES = ['Bat', 'Ball', 'Stump'];
  const ICON = { Bat: '🏏', Ball: '⚾', Stump: '🪵' };
  const BEATS = { Bat: 'Ball', Ball: 'Stump', Stump: 'Bat' };
  const WHY = { Bat: 'Bat hits Ball', Ball: 'Ball breaks Stump', Stump: 'Stump stops Bat' };
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem('Score'));   // same key as the original version
      if (s && typeof s.win === 'number') return { win: s.win, lost: s.lost || 0, tie: s.tie || 0, streak: s.streak || 0, best: s.best || 0, recent: s.recent || [] };
    } catch {}
    return { win: 0, lost: 0, tie: 0, streak: 0, best: 0, recent: [] };
  }
  let score = load();
  const save = () => { try { localStorage.setItem('Score', JSON.stringify(score)); } catch {} };

  function renderScore() {
    $('s-win').textContent = score.win; $('s-tie').textContent = score.tie; $('s-lost').textContent = score.lost;
    const played = score.win + score.tie + score.lost;
    $('streak').textContent = played ? `Win streak ${score.streak} · best ${score.best}` : '';
    $('reset').hidden = !played;
    $('recent').innerHTML = score.recent.map((r) => `<li class="${r.o}">${ICON[r.u]} vs ${ICON[r.c]}</li>`).join('');
  }

  function play(user) {
    const cpu = MOVES[Math.floor(Math.random() * 3)];
    const outcome = user === cpu ? 'tie' : BEATS[user] === cpu ? 'win' : 'lost';
    score[outcome]++;
    if (outcome === 'win') { score.streak++; score.best = Math.max(score.best, score.streak); }
    else if (outcome === 'lost') score.streak = 0;
    score.recent = [{ u: user, c: cpu, o: outcome }, ...score.recent].slice(0, 8);
    save();

    const you = $('you'), comp = $('cpu'), verdict = $('verdict');
    const buttons = document.querySelectorAll('[data-move]');
    const reveal = () => {
      you.textContent = ICON[user]; comp.textContent = ICON[cpu];
      you.className = 'pick' + (outcome === 'win' ? ' won' : outcome === 'lost' ? ' lost' : '');
      comp.className = 'pick' + (outcome === 'lost' ? ' won' : outcome === 'win' ? ' lost' : '');
      verdict.className = 'verdict ' + outcome;
      const reason = outcome === 'tie' ? `Both chose ${user}` : WHY[outcome === 'win' ? user : cpu];
      verdict.innerHTML = `${outcome === 'win' ? 'You win!' : outcome === 'lost' ? 'Computer wins' : "It's a tie"}<small>${reason}</small>`;
      renderScore();
      buttons.forEach((b) => (b.disabled = false));
    };
    if (reduce) return reveal();
    buttons.forEach((b) => (b.disabled = true));
    you.textContent = comp.textContent = '✊';
    you.className = comp.className = 'pick shake';
    verdict.className = 'verdict'; verdict.textContent = 'Bowling…';
    setTimeout(reveal, 450);
  }

  document.querySelectorAll('[data-move]').forEach((b) => b.addEventListener('click', () => play(b.dataset.move)));
  document.addEventListener('keydown', (e) => {
    const m = { 1: 'Bat', 2: 'Ball', 3: 'Stump', b: 'Bat', l: 'Ball', s: 'Stump' }[e.key.toLowerCase()];
    if (m && !e.repeat && !document.querySelector('[data-move]:disabled')) play(m);
  });
  $('reset').addEventListener('click', () => {
    score = { win: 0, lost: 0, tie: 0, streak: 0, best: 0, recent: [] }; save(); renderScore();
    $('you').textContent = $('cpu').textContent = '?';
    $('you').className = $('cpu').className = 'pick';
    $('verdict').className = 'verdict'; $('verdict').textContent = 'Score reset. Pick a move.';
  });
  renderScore();
})();
