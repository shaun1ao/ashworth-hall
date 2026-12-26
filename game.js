/* The game shell: ten chapters, searching, interviews, hints, the accusation. */

const Game = (() => {
  const $ = id => document.getElementById(id);
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const btn = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const KEY = 'ashworth-hall-v1';

  const DIFF = {
    easy:   { name: 'Easy', hints: 30, flag: true,  skipAfter: 3,  note: 'Thirty hints. Contradictions are marked for you. A puzzle can be set aside after three wrong tries.' },
    medium: { name: 'Medium', hints: 14, flag: false, skipAfter: 6, note: 'Fourteen hints. You must spot the contradictions yourself. A puzzle can be set aside after six wrong tries.' },
    hard:   { name: 'Hard', hints: 5, flag: false, skipAfter: 0,  note: 'Five hints for the whole night. Nothing is marked, nothing is skipped, and nobody will help you.' },
  };

  let S = null;
  const blank = diff => ({
    diff, ch: 1, clues: [], asked: [], solved: [], hints: DIFF[diff].hints,
    tries: {}, seenClose: [], accused: null, done: false, started: Date.now(),
  });

  const has = c => S.clues.includes(c);
  const give = c => { if (c && !has(c)) { S.clues.push(c); save(); return true; } return false; };
  const chapter = () => CHAPTERS[S.ch - 1];
  const chClues = n => Object.entries(CLUES).filter(([, c]) => c.ch === n).map(([id]) => id);
  const chPuzzles = n => CH_PUZZLES[n] || [];
  const granted = (() => {
    const g = new Set();
    for (const p of Object.values(PUZZLES)) if (p.gives) g.add(p.gives);
    for (const list of Object.values(TOPICS)) for (const t of list) if (t.gives) g.add(t.gives);
    return g;
  })();
  const searchable = n => chClues(n).filter(id => !granted.has(id));
  const chapterComplete = n => chClues(n).every(has) && chPuzzles(n).every(p => S.solved.includes(p));

  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function load() { try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) { } }

  /* ---------------- screens ---------------- */
  const show = name => {
    document.querySelectorAll('.screen').forEach(s => s.hidden = s.id !== 'sc-' + name);
    window.scrollTo(0, 0);
  };

  function title() {
    show('title');
    const saved = load();
    $('resume').hidden = !saved || saved.done;
    if (saved && !saved.done) $('resumetext').textContent = `Chapter ${saved.ch} of 10 — ${CHAPTERS[saved.ch - 1].title}, on ${DIFF[saved.diff].name}`;
  }

  function begin(diff) {
    S = blank(diff); save();
    Sound.start();
    openChapter();
  }
  function resume() {
    S = load(); if (!S) return title();
    Sound.start();
    openChapter();
  }

  /* ---------------- chapter ---------------- */
  function openChapter() {
    const c = chapter();
    Sound.tense(false);
    Sound.ambience(c.room);
    show('brief');
    $('brief-n').textContent = `Chapter ${c.n} of 10`;
    $('brief-title').textContent = c.title;
    $('brief-room').textContent = ROOMS[c.room].name;
    $('brief-text').textContent = c.brief;
    $('brief-stars').innerHTML = chPuzzles(c.n).map(id => `<span class="st">${'★'.repeat(PUZZLES[id].stars)}</span>`).join('');
    $('brief-count').textContent = `${chPuzzles(c.n).length} puzzles · ${chClues(c.n).length} things to find`;
    save();
  }

  function room() {
    const c = chapter();
    show('room');
    Sound.ambience(c.room);
    const R = ROOMS[c.room];
    $('room-art').innerHTML = `<svg viewBox="0 0 1200 700" class="scene" role="img" aria-label="${esc(R.name)}">${Art.rooms[R.art]()}${R.front ? Art.rooms[R.front]() : ''}${Art.vign}</svg>`;
    $('room-name').textContent = R.name;
    $('room-ch').textContent = `Chapter ${c.n} — ${c.title}`;
    $('room-desc').textContent = R.desc;
    renderTasks();
    renderHud();
  }

  function renderHud() {
    $('hud-hints').textContent = S.hints;
    $('hud-clues').textContent = S.clues.length;
    $('hud-diff').textContent = DIFF[S.diff].name;
  }

  function renderTasks() {
    const c = chapter(), host = $('tasks'); host.innerHTML = '';

    // --- things to find
    const found = chClues(c.n).filter(has), left = searchable(c.n).filter(id => !has(id));
    const box = el('section', 'panel');
    box.appendChild(el('h3', null, `Evidence in this room — ${found.length} of ${chClues(c.n).length}`));
    const cl = el('div', 'cluelist');
    chClues(c.n).forEach(id => {
      const k = CLUES[id];
      if (has(id)) {
        const b = el('button', 'cluecard' + (k.key ? ' key' : ''), `${Art.icon(k.icon)}<span>${esc(k.name)}</span>`);
        b.type = 'button';
        b.addEventListener('click', () => showClue(id));
        cl.appendChild(b);
      } else cl.appendChild(el('div', 'cluecard blank', `<span class="qm">?</span><span>Not yet found</span>`));
    });
    box.appendChild(cl);
    if (left.length) {
      box.appendChild(btn(`Search the ${ROOMS[c.room].name.toLowerCase()}`, 'go', () => {
        const id = left[0];
        give(id); Sound.play('clue');
        showClue(id, true);
      }));
    } else if (!chClues(c.n).every(has)) {
      box.appendChild(el('p', 'tip', 'What is left in this room will come out of the puzzles, or out of somebody’s mouth.'));
    }
    host.appendChild(box);

    // --- puzzles
    const pz = el('section', 'panel');
    pz.appendChild(el('h3', null, 'Puzzles'));
    chPuzzles(c.n).forEach(id => {
      const p = PUZZLES[id], done = S.solved.includes(id);
      const b = el('button', 'task' + (done ? ' done' : ''), `
        <span class="tname">${esc(p.name)}</span>
        <span class="tstars">${'★'.repeat(p.stars)}</span>
        <span class="tstate">${done ? 'Solved' : 'Open'}</span>`);
      b.type = 'button';
      b.addEventListener('click', () => done ? showDone(p) : openPuzzle(id));
      pz.appendChild(b);
    });
    host.appendChild(pz);

    // --- people
    const who = c.people.filter(p => TOPICS[p]?.some(t => t.ch <= S.ch));
    if (who.length) {
      const pe = el('section', 'panel');
      pe.appendChild(el('h3', null, 'People you may question'));
      const row = el('div', 'faces');
      who.forEach(p => {
        const open = available(p).length, hot = DIFF[S.diff].flag && available(p).some(t => t.by && has(t.by) && !S.asked.includes(key(p, t)));
        const b = el('button', 'face' + (hot ? ' hot' : ''), `${Art.portrait(p)}<span class="fname">${esc(PEOPLE[p].short)}</span><span class="frole">${open ? open + ' to ask' : 'nothing new'}</span>`);
        b.type = 'button';
        b.addEventListener('click', () => openPerson(p));
        row.appendChild(b);
      });
      pe.appendChild(row);
      host.appendChild(pe);
    }

    // --- advance
    const adv = el('section', 'panel adv');
    if (chapterComplete(c.n)) {
      adv.appendChild(el('p', 'ready', 'You have everything this chapter holds.'));
      adv.appendChild(btn(S.ch === 10 ? 'Name the murderer' : `Go on to Chapter ${S.ch + 1}`, 'go big', closeChapter));
    } else {
      const needC = chClues(c.n).filter(id => !has(id)).length, needP = chPuzzles(c.n).filter(p => !S.solved.includes(p)).length;
      adv.appendChild(el('p', 'tip', `Still to do: ${needC ? needC + ' piece' + (needC > 1 ? 's' : '') + ' of evidence' : ''}${needC && needP ? ', ' : ''}${needP ? needP + ' puzzle' + (needP > 1 ? 's' : '') : ''}.`));
    }
    host.appendChild(adv);
  }

  const key = (p, t) => p + '|' + t.q;
  const available = p => (TOPICS[p] || []).filter(t => t.ch <= S.ch && (!t.need || has(t.need)) && !S.asked.includes(key(p, t)));

  /* ---------------- modals ---------------- */
  function modal(titleText, body, opts = {}) {
    const m = $('modal'); m.hidden = false;
    $('modal-title').textContent = titleText;
    const b = $('modal-body'); b.innerHTML = '';
    if (typeof body === 'string') b.appendChild(el('div', 'prose', body));
    else b.appendChild(body);
    const f = $('modal-foot'); f.innerHTML = '';
    (opts.buttons || [['Close', closeModal]]).forEach(([label, fn, cls]) => f.appendChild(btn(label, cls || 'sm', fn)));
    $('modal-card').scrollTop = 0;
    (f.querySelector('button') || $('modal-close')).focus();
  }
  function closeModal() {
    $('modal').hidden = true; Sound.tense(false);
    if (!S || $('sc-room').hidden) return;
    renderTasks(); renderHud();
  }

  function showClue(id, isNew) {
    const k = CLUES[id];
    const body = el('div');
    body.appendChild(el('div', 'cluebig', Art.icon(k.icon)));
    body.appendChild(el('div', 'prose', esc(k.text).replace(/\n/g, '<br>')));
    if (k.key) body.appendChild(el('p', 'keynote', 'This one matters.'));
    modal((isNew ? 'Found: ' : '') + k.name, body);
  }
  function showDone(p) {
    modal(p.name + ' — solved', esc(p.done).replace(/\n/g, '<br>'));
  }

  /* ---------------- interviews ---------------- */
  function openPerson(p) {
    const P = PEOPLE[p];
    const body = el('div', 'intv');
    const head = el('div', 'intvhead');
    head.innerHTML = Art.portrait(p);
    const bio = el('div');
    bio.appendChild(el('h4', null, esc(P.name)));
    bio.appendChild(el('p', 'role', esc(P.role) + ', ' + P.age));
    if (P.bio) bio.appendChild(el('p', 'tip', esc(P.bio)));
    head.appendChild(bio);
    body.appendChild(head);
    const log = el('div', 'qlog');
    body.appendChild(log);
    const qs = el('div', 'qlist');
    body.appendChild(qs);

    const paintAsked = () => {
      log.innerHTML = '';
      (TOPICS[p] || []).forEach(t => {
        if (!S.asked.includes(key(p, t))) return;
        log.appendChild(el('p', 'q', '“' + esc(t.q) + '”'));
        log.appendChild(el('div', 'a', esc(t.a).replace(/\n\n/g, '<br><br>')));
      });
    };
    const paintQs = () => {
      qs.innerHTML = '';
      const open = available(p);
      if (!open.length) { qs.appendChild(el('p', 'tip', 'Nothing further, for the moment. Find more and come back.')); return; }
      open.forEach(t => {
        const challenge = t.by && has(t.by);
        const b = el('button', 'qbtn' + (challenge && DIFF[S.diff].flag ? ' chal' : ''), esc(t.q) + (challenge && DIFF[S.diff].flag ? '<em>you can break this</em>' : ''));
        b.type = 'button';
        b.addEventListener('click', () => {
          S.asked.push(key(p, t));
          if (t.gives) give(t.gives);
          if (challenge) { Sound.tense(true); Sound.play('sting'); } else Sound.play('page');
          save(); paintAsked(); paintQs();
          log.lastElementChild?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });
        qs.appendChild(b);
      });
    };
    paintAsked(); paintQs();
    Sound.play('door');
    modal('Questioning ' + P.short, body);
  }

  /* ---------------- puzzles ---------------- */
  function openPuzzle(id) {
    const p = PUZZLES[id];
    const body = el('div', 'pz');
    body.appendChild(el('div', 'prose', esc(p.intro).replace(/\n\n/g, '<br><br>')));
    body.appendChild(el('p', 'stars', '★'.repeat(p.stars) + '☆'.repeat(5 - p.stars)));
    const stage = el('div', 'stage');
    body.appendChild(stage);
    const msg = el('p', 'msg', '');
    body.appendChild(msg);

    const say = (t, bad) => { msg.textContent = t; msg.className = 'msg' + (bad ? ' bad' : ''); };
    const hooks = {
      say,
      fail(t) {
        S.tries[id] = (S.tries[id] || 0) + 1; save();
        say(t + (DIFF[S.diff].skipAfter ? ` (${S.tries[id]} wrong)` : ''), true);
        foot();
      },
      solve() {
        if (!S.solved.includes(id)) S.solved.push(id);
        if (p.gives) give(p.gives);
        save(); Sound.play('win'); Sound.tense(false);
        modal(p.name + ' — solved', esc(p.done).replace(/\n/g, '<br>'), {
          buttons: [['Good', () => { closeModal(); }, 'go']],
        });
      },
    };

    const foot = () => {
      const f = $('modal-foot'); f.innerHTML = '';
      f.appendChild(btn(`Hint (${S.hints} left)`, 'sm', () => {
        if (S.hints <= 0) return say('No hints left. You are on your own now.', true);
        S.hints--; save(); renderHud();
        say(p.hint); Sound.play('chime');
        foot();
      }));
      const after = DIFF[S.diff].skipAfter;
      if (after && (S.tries[id] || 0) >= after) {
        f.appendChild(btn('Set this one aside', 'sm', () => {
          if (!S.solved.includes(id)) S.solved.push(id);
          if (p.gives) give(p.gives);
          save(); Sound.play('page');
          modal(p.name + ' — set aside', '<p class="tip">You left this one. The evidence it held is in your notebook all the same.</p>' + esc(p.done).replace(/\n/g, '<br>'), { buttons: [['Go on', closeModal, 'go']] });
        }));
      }
      f.appendChild(btn('Leave it for now', 'sm', closeModal));
    };

    modal(p.name, body);
    Puzzle.render(p, stage, hooks);
    foot();
  }

  /* ---------------- chapter close ---------------- */
  function closeChapter() {
    const c = chapter();
    Sound.play('toll');
    modal('End of Chapter ' + c.n, `<div class="prose">${esc(c.close).replace(/\n/g, '<br>')}</div>`, {
      buttons: [[S.ch === 10 ? 'The drawing room is waiting' : 'Next chapter', () => {
        $('modal').hidden = true;
        if (S.ch === 10) return accuse();
        S.ch++; save(); openChapter();
      }, 'go']],
    });
  }

  /* ---------------- the accusation ---------------- */
  function accuse() {
    show('accuse');
    const host = $('accuse-body'); host.innerHTML = '';
    let who = null, how = null, why = null;

    const sec = (titleText, items, pick, kind) => {
      const s = el('section', 'panel');
      s.appendChild(el('h3', null, titleText));
      const row = el('div', kind === 'who' ? 'faces' : 'optlist');
      items.forEach(it => {
        const b = kind === 'who'
          ? el('button', 'face', `${Art.portrait(it)}<span class="fname">${esc(PEOPLE[it].short)}</span><span class="frole">${esc(PEOPLE[it].role)}</span>`)
          : el('button', 'opt', esc(it.text));
        b.type = 'button';
        b.addEventListener('click', () => {
          [...row.children].forEach(x => x.classList.remove('chosen'));
          b.classList.add('chosen'); Sound.play('click');
          pick(kind === 'who' ? it : it.id);
          $('accuse-go').disabled = !(who && how && why);
        });
        row.appendChild(b);
      });
      s.appendChild(row);
      host.appendChild(s);
    };
    sec('Who painted that glass?', FINALE.suspects, v => who = v, 'who');
    sec('How was it done?', FINALE.methods, v => how = v);
    sec('And why?', FINALE.motives, v => why = v);

    const go = $('accuse-go');
    go.disabled = true;
    go.onclick = () => {
      const okWho = who === 'viv';
      const okHow = how === FINALE.methods.find(m => m.ok).id;
      const okWhy = why === FINALE.motives.find(m => m.ok).id;
      if (okWho && okHow && okWhy) return verdict(true);
      Sound.play('bad');
      if (!okWho) {
        modal('No.', `<div class="prose">${esc(FINALE.wrong[who] || '')}</div><p class="tip">Think again. Nobody has been charged yet.</p>`);
      } else {
        modal('The right hand, the wrong account.', `<div class="prose">You have the person. You have not yet got the ${!okHow ? 'method' : 'reason'}, and a jury will want all three.</div>`);
      }
    };
  }

  function verdict() {
    S.done = true; S.accused = 'viv'; save();
    show('end');
    Sound.tense(false); Sound.play('win');
    $('end-title').textContent = FINALE.solve.title;
    $('end-art').innerHTML = Art.portrait('viv', 'calm', 'big');
    $('end-text').innerHTML = esc(FINALE.solve.text).replace(/\n\n/g, '</p><p>').replace(/^/, '<p>') + '</p>';
    $('end-after').innerHTML = esc(FINALE.solve.after).replace(/\n\n/g, '</p><p>').replace(/^/, '<p>') + '</p>';
    const mins = Math.round((Date.now() - S.started) / 60000);
    $('end-stats').textContent = `${DIFF[S.diff].name} · ${S.solved.length} of ${Object.keys(PUZZLES).length} puzzles · ${S.clues.length} pieces of evidence · ${S.hints} hints unspent · ${mins} minutes`;
  }

  /* ---------------- notebook ---------------- */
  function notebook() {
    const body = el('div');
    const byCh = {};
    S.clues.forEach(id => { const k = CLUES[id]; (byCh[k.ch] ||= []).push(id); });
    if (!S.clues.length) body.appendChild(el('p', 'tip', 'Nothing in it yet.'));
    Object.keys(byCh).sort((a, b) => a - b).forEach(n => {
      body.appendChild(el('h4', null, `Chapter ${n} — ${esc(CHAPTERS[n - 1].title)}`));
      byCh[n].forEach(id => {
        const k = CLUES[id];
        const d = el('details', 'nbitem');
        d.appendChild(el('summary', null, esc(k.name) + (k.key ? ' ·' : '')));
        d.appendChild(el('div', 'prose', esc(k.text)));
        body.appendChild(d);
      });
    });
    modal('Your notebook', body);
  }

  function peopleList() {
    const body = el('div', 'faces wide');
    FINALE.suspects.forEach(p => {
      const said = (TOPICS[p] || []).filter(t => S.asked.includes(key(p, t))).length;
      const b = el('button', 'face', `${Art.portrait(p)}<span class="fname">${esc(PEOPLE[p].short)}</span><span class="frole">${esc(PEOPLE[p].role)}</span><span class="frole">${said} answers</span>`);
      b.type = 'button';
      b.addEventListener('click', () => {
        const d = el('div');
        d.appendChild(el('div', 'cluebig', Art.portrait(p, 'calm', 'big')));
        d.appendChild(el('p', 'role', esc(PEOPLE[p].role) + ', ' + PEOPLE[p].age));
        d.appendChild(el('div', 'prose', esc(PEOPLE[p].bio || '')));
        (TOPICS[p] || []).forEach(t => {
          if (!S.asked.includes(key(p, t))) return;
          d.appendChild(el('p', 'q', '“' + esc(t.q) + '”'));
          d.appendChild(el('div', 'a', esc(t.a).replace(/\n\n/g, '<br><br>')));
        });
        modal(PEOPLE[p].name, d, { buttons: [['Back', peopleList, 'sm'], ['Close', closeModal, 'sm']] });
      });
      body.appendChild(b);
    });
    modal('Everybody in the house', body);
  }

  function advice() {
    const c = chapter();
    const needC = chClues(c.n).filter(id => !has(id));
    const needP = chPuzzles(c.n).filter(p => !S.solved.includes(p));
    let t;
    if (needC.length && searchable(c.n).some(id => !has(id))) t = `Search the ${ROOMS[c.room].name.toLowerCase()} again. There is more in this room.`;
    else if (needP.length) t = `The puzzle called “${PUZZLES[needP[0]].name}” is still open, and solving it will put something in your notebook.`;
    else if (needC.length) t = `Somebody in this house is still holding “${CLUES[needC[0]].name}”. Ask again — new evidence opens new questions.`;
    else t = 'You have everything in this chapter. Go on.';
    modal('Where to look next', `<div class="prose">${esc(t)}</div>`);
  }

  /* ---------------- wire up ---------------- */
  function init() {
    $('cover').innerHTML = Art.title();
    document.querySelectorAll('[data-diff]').forEach(b => b.addEventListener('click', () => {
      Sound.start(); Sound.play('door');
      const d = b.dataset.diff;
      if (load()) {
        modal('Start again?', '<div class="prose">There is a night already in progress. Starting a new one will put it out.</div>', {
          buttons: [['Start a new night', () => { wipe(); $('modal').hidden = true; begin(d); }, 'go'], ['Keep the old one', () => { $('modal').hidden = true; }, 'sm']],
        });
      } else begin(d);
    }));
    $('resume-go').addEventListener('click', () => { Sound.start(); resume(); });
    $('brief-go').addEventListener('click', () => { Sound.play('steps'); room(); });
    $('nb').addEventListener('click', notebook);
    $('who').addEventListener('click', peopleList);
    $('advice').addEventListener('click', () => {
      if (S.hints <= 0) return modal('No hints left', '<div class="prose">You have spent them all. There is nothing for it but to think.</div>');
      S.hints--; save(); renderHud(); Sound.play('chime'); advice();
    });
    $('modal-close').addEventListener('click', closeModal);
    $('modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('modal').hidden) closeModal(); });
    $('sfx').addEventListener('change', e => Sound.set('sfx', e.target.checked));
    $('mus').addEventListener('change', e => Sound.set('music', e.target.checked));
    $('again').addEventListener('click', () => { wipe(); S = null; title(); });
    $('quit').addEventListener('click', () => {
      modal('Leave the house?', '<div class="prose">Your night is saved. You may come back to it.</div>', {
        buttons: [['Leave', () => { $('modal').hidden = true; title(); }, 'go'], ['Stay', () => { $('modal').hidden = true; }, 'sm']],
      });
    });
    document.querySelectorAll('[data-diff]').forEach(b => {
      const d = DIFF[b.dataset.diff];
      b.querySelector('.dnote').textContent = d.note;
    });
    title();
  }

  return { init, _state: () => S };
})();

document.addEventListener('DOMContentLoaded', Game.init);
