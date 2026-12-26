/* Puzzle mechanics. Every puzzle is clickable and keyboard-reachable,
   nothing is drag-only, and nothing is timed. */

const Puzzle = (() => {
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const btn = (label, cls, fn) => { const b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const shiftLetter = (ch, by) => {
    const c = ch.toUpperCase();
    if (c < 'A' || c > 'Z') return ch;
    return String.fromCharCode((c.charCodeAt(0) - 65 + by + 26) % 26 + 65);
  };

  let api = null;           // { solve(), fail(), say(msg, bad) }
  const build = {};

  /* ---------- 1. spot ---------- */
  build.spot = (p, host) => {
    const found = new Set();
    const need = p.all ? p.ok.length : 1;
    const wrap = el('div', 'spotwrap');
    wrap.innerHTML = `<svg viewBox="0 0 ${p.w} ${p.h}" class="spotsvg">${p.svg()}</svg>`;
    const svg = wrap.querySelector('svg');
    const ns = 'http://www.w3.org/2000/svg';
    p.spots.forEach((s, i) => {
      const g = document.createElementNS(ns, 'g');
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', s.x); r.setAttribute('y', s.y);
      r.setAttribute('width', s.w); r.setAttribute('height', s.h);
      r.setAttribute('class', 'hot'); r.setAttribute('tabindex', '0');
      r.setAttribute('role', 'button');
      r.setAttribute('aria-label', 'Examine this');
      const hit = () => {
        if (found.has(i)) return;
        if (p.ok.includes(i)) {
          found.add(i); r.setAttribute('class', 'hot got');
          Sound.play('clue');
          if (found.size >= need) api.solve();
          else api.say(`Found ${found.size} of ${need}. Keep looking.`);
        } else { Sound.play('bad'); api.fail(p.wrong || 'Nothing there.'); }
      };
      r.addEventListener('click', hit);
      r.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(); } });
      g.appendChild(r); svg.appendChild(g);
    });
    host.appendChild(wrap);
    host.appendChild(el('p', 'tip', p.all ? `Find all ${need}. Click or tab to each part of the picture.` : 'Click the part of the picture that is wrong.'));
  };

  /* ---------- 2. grid ---------- */
  build.grid = (p, host) => {
    const state = {};
    if (p.clues) {
      const ul = el('ul', 'clues');
      p.clues.forEach(c => ul.appendChild(el('li', null, esc(c))));
      host.appendChild(ul);
    }
    const legend = el('ol', 'glegend');
    p.cols.forEach(([, label]) => legend.appendChild(el('li', null, esc(label))));
    host.appendChild(legend);
    const sc = el('div', 'scroll');
    const t = el('table', 'lgrid');
    const head = el('tr'); head.appendChild(el('th', 'corner', ''));
    p.cols.forEach(([, label], i) => {
      const th = el('th', null, `<span class="cnum">${i + 1}</span><span class="clab">${esc(label)}</span>`);
      head.appendChild(th);
    });
    t.appendChild(head);
    p.rows.forEach(([rid, rlabel]) => {
      const tr = el('tr');
      tr.appendChild(el('th', 'rowlab', esc(rlabel)));
      p.cols.forEach(([cid]) => {
        const td = el('td');
        const b = el('button', 'cell', '');
        b.type = 'button';
        b.setAttribute('aria-label', `${rlabel}, ${p.cols.find(c => c[0] === cid)[1]}`);
        b.addEventListener('click', () => {
          const cur = state[rid + cid] || 0, next = (cur + 1) % 3;
          state[rid + cid] = next;
          b.textContent = next === 1 ? '✓' : next === 2 ? '✗' : '';
          b.className = 'cell' + (next === 1 ? ' yes' : next === 2 ? ' no' : '');
          Sound.play('blip', 320 + (next * 90));
          if (next === 1) p.cols.forEach(([other]) => {
            if (other === cid) return;
            if ((state[rid + other] || 0) === 1) { state[rid + other] = 0; const o = t.querySelector(`[data-k="${rid + other}"]`); if (o) { o.textContent = ''; o.className = 'cell'; } }
          });
        });
        b.dataset.k = rid + cid;
        td.appendChild(b); tr.appendChild(td);
      });
      t.appendChild(tr);
    });
    sc.appendChild(t); host.appendChild(sc);
    host.appendChild(el('p', 'tip', 'Click a square once for a tick, twice for a cross, three times to clear it. One tick in each row.'));
    host.appendChild(btn('Check the grid', 'go', () => {
      const bad = p.rows.filter(([rid]) => (state[rid + p.sol[rid]] || 0) !== 1);
      const placed = p.rows.filter(([rid]) => p.cols.some(([cid]) => (state[rid + cid] || 0) === 1));
      if (placed.length < p.rows.length) return api.say('Every row still needs a tick.', true);
      if (bad.length) { Sound.play('bad'); api.fail(bad.length === 1 ? 'One row is in the wrong place.' : `${bad.length} rows are in the wrong place.`); }
      else api.solve();
    }));
  };

  /* ---------- 3. clock ---------- */
  build.clock = (p, host) => {
    let total = ((p.face[0] % 12) * 60 + p.face[1] + 720) % 720;
    const H = () => Math.floor(total / 60), M = () => total % 60;
    const wrap = el('div', 'clockwrap');
    const face = el('div', 'clockface');
    wrap.appendChild(face);
    const read = el('p', 'bigread', '');
    const draw = () => {
      const h = H(), m = M(), ma = m * 6, ha = h * 30 + m * .5;
      face.innerHTML = `<svg viewBox="0 0 240 240" role="img" aria-label="Clock showing ${fmt()}">
        <circle cx="120" cy="120" r="114" fill="url(#brass)"/><circle cx="120" cy="120" r="100" fill="#fdf6ec"/>
        ${Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${120 + Math.sin(a) * 80}" y="${128 - Math.cos(a) * 80}" font-size="22" fill="#2a0f19" text-anchor="middle" font-family="Georgia,serif">${i + 1}</text>`; }).join('')}
        ${Array.from({ length: 60 }, (_, i) => `<rect x="119.2" y="${i % 5 ? 26 : 22}" width="1.6" height="${i % 5 ? 5 : 9}" fill="#8c6d74" transform="rotate(${i * 6} 120 120)"/>`).join('')}
        <rect x="117" y="56" width="6" height="68" fill="#2a0f19" rx="3" transform="rotate(${ha} 120 120)"/>
        <rect x="118.5" y="30" width="3" height="94" fill="#2a0f19" rx="1.5" transform="rotate(${ma} 120 120)"/>
        <circle cx="120" cy="120" r="7" fill="#8c1f3b"/></svg>`;
      read.textContent = fmt();
    };
    const fmt = () => `${((H() + 11) % 12) + 1}.${String(M()).padStart(2, '0')}`;
    const step = d => { total = (total + d + 720) % 720; draw(); Sound.play('tick'); };
    const row = el('div', 'btnrow');
    row.appendChild(btn('− Hour', 'sm', () => step(-60)));
    row.appendChild(btn('+ Hour', 'sm', () => step(60)));
    row.appendChild(btn('− Minute', 'sm', () => step(-1)));
    row.appendChild(btn('+ Minute', 'sm', () => step(1)));
    const row2 = el('div', 'btnrow');
    row2.appendChild(btn('− 5 min', 'sm', () => step(-5)));
    row2.appendChild(btn('+ 5 min', 'sm', () => step(5)));
    host.appendChild(wrap); host.appendChild(read); host.appendChild(row); host.appendChild(row2);
    host.appendChild(btn('Set the hands', 'go', () => {
      if (total === ((p.sol[0] % 12) * 60 + p.sol[1]) % 720) api.solve();
      else { Sound.play('bad'); api.fail('Not that. Look again at what the exchange says.'); }
    }));
    draw();
  };

  /* ---------- 4. order ---------- */
  build.order = (p, host) => {
    let items = p.items.map(([id, text]) => ({ id, text }));
    const list = el('ol', 'orderlist');
    const render = () => {
      list.innerHTML = '';
      items.forEach((it, i) => {
        const li = el('li');
        li.appendChild(el('span', 'otext', esc(it.text)));
        const ctl = el('span', 'octl');
        const up = btn('▲', 'mv', () => { if (i > 0) { [items[i - 1], items[i]] = [items[i], items[i - 1]]; Sound.play('paper'); render(); } });
        const dn = btn('▼', 'mv', () => { if (i < items.length - 1) { [items[i + 1], items[i]] = [items[i], items[i + 1]]; Sound.play('paper'); render(); } });
        up.setAttribute('aria-label', 'Move up'); dn.setAttribute('aria-label', 'Move down');
        up.disabled = i === 0; dn.disabled = i === items.length - 1;
        ctl.appendChild(up); ctl.appendChild(dn); li.appendChild(ctl);
        list.appendChild(li);
      });
    };
    render();
    host.appendChild(list);
    host.appendChild(el('p', 'tip', 'Use the arrows to move each line up or down into the right order.'));
    host.appendChild(btn('Check the order', 'go', () => {
      const wrong = items.filter((it, i) => it.id !== p.sol[i]).length;
      if (!wrong) api.solve();
      else { Sound.play('bad'); api.fail(wrong === 2 ? 'Two lines are out of place.' : `${wrong} lines are out of place.`); }
    }));
  };

  /* ---------- 5. match ---------- */
  build.match = (p, host) => {
    const pairs = {}; let sel = null;
    const wrap = el('div', 'matchwrap');
    const colL = el('div', 'mcol'), colR = el('div', 'mcol');
    const paint = () => {
      [...colL.children, ...colR.children].forEach(b => {
        const id = b.dataset.id, isL = b.parentElement === colL;
        const linked = isL ? pairs[id] : Object.keys(pairs).find(k => pairs[k] === id);
        b.classList.toggle('paired', !!linked);
        b.classList.toggle('sel', sel === id && isL);
        const tagIdx = isL ? Object.keys(pairs).indexOf(id) : Object.values(pairs).indexOf(id);
        const n = linked ? (isL ? Object.keys(pairs).sort().indexOf(id) : Object.keys(pairs).sort().indexOf(Object.keys(pairs).find(k => pairs[k] === id))) : -1;
        b.querySelector('.mnum').textContent = n >= 0 ? String(n + 1) : '';
      });
    };
    p.left.forEach(([id, text]) => {
      const b = el('button', 'mitem', `<span class="mnum"></span><span>${esc(text)}</span>`);
      b.type = 'button'; b.dataset.id = id;
      b.addEventListener('click', () => { sel = sel === id ? null : id; Sound.play('click'); paint(); });
      colL.appendChild(b);
    });
    p.right.forEach(([id, text]) => {
      const b = el('button', 'mitem', `<span class="mnum"></span><span>${esc(text)}</span>`);
      b.type = 'button'; b.dataset.id = id;
      b.addEventListener('click', () => {
        const owner = Object.keys(pairs).find(k => pairs[k] === id);
        if (owner) delete pairs[owner];
        if (sel) { pairs[sel] = id; sel = null; Sound.play('lock'); } else Sound.play('click');
        paint();
      });
      colR.appendChild(b);
    });
    wrap.appendChild(colL); wrap.appendChild(colR);
    if (p.hintList) { const ul = el('ul', 'clues'); p.hintList.forEach(c => ul.appendChild(el('li', null, esc(c)))); host.appendChild(ul); }
    host.appendChild(wrap);
    host.appendChild(el('p', 'tip', 'Click something on the left, then what it belongs with on the right. Click a pair again to undo it.'));
    host.appendChild(btn('Check the pairs', 'go', () => {
      if (Object.keys(pairs).length < p.left.length) return api.say('Some are still unpaired.', true);
      const wrong = Object.entries(p.sol).filter(([k, v]) => pairs[k] !== v).length;
      if (!wrong) api.solve();
      else { Sound.play('bad'); api.fail(wrong === 1 ? 'One pair is wrong.' : `${wrong} pairs are wrong.`); }
    }));
    paint();
  };

  /* ---------- 6. code ---------- */
  build.code = (p, host) => {
    const wide = p.answer.length > 6 || p.loose;
    const box = el('div', 'codebox');
    let inputs = [];
    if (wide) {
      const inp = el('input', 'codetext');
      inp.type = 'text'; inp.id = 'code-answer'; inp.autocomplete = 'off';
      inp.setAttribute('aria-label', 'Your answer');
      inp.placeholder = 'Write your answer here';
      box.appendChild(inp); inputs = [inp];
    } else {
      for (let i = 0; i < p.answer.length; i++) {
        const inp = el('input', 'codecell');
        inp.type = 'text'; inp.inputMode = p.digits ? 'numeric' : 'text';
        inp.maxLength = 1; inp.id = 'code-' + i;
        inp.setAttribute('aria-label', `Character ${i + 1}`);
        inp.addEventListener('input', () => {
          inp.value = inp.value.toUpperCase().slice(0, 1);
          Sound.play('turn');
          if (inp.value && inputs[i + 1]) inputs[i + 1].focus();
        });
        inp.addEventListener('keydown', e => {
          if (e.key === 'Backspace' && !inp.value && inputs[i - 1]) inputs[i - 1].focus();
          if (e.key === 'Enter') check();
        });
        box.appendChild(inp); inputs.push(inp);
      }
    }
    const check = () => {
      const got = wide ? norm(inputs[0].value) : norm(inputs.map(i => i.value).join(''));
      if (!got) return api.say('Nothing entered yet.', true);
      if (got === norm(p.answer)) api.solve();
      else { Sound.play('bad'); api.fail('That is not it.'); }
    };
    host.appendChild(box);
    host.appendChild(btn(p.digits ? 'Try these figures' : 'Try this', 'go', check));
  };

  /* ---------- 7. cipher ---------- */
  build.cipher = (p, host) => {
    const atb = !!p.atbash;
    let by = atb ? 0 : 0;
    const cipherLine = el('p', 'ciphertext', esc(p.text));
    const out = el('p', 'plainline', '');
    const decode = () => {
      out.textContent = atb
        ? p.text.replace(/[A-Za-z]/g, c => String.fromCharCode(155 - c.toUpperCase().charCodeAt(0)))
        : p.text.replace(/[A-Za-z]/g, c => shiftLetter(c, -by));
      if (!atb) label.textContent = `Shifted back by ${by}`;
    };
    host.appendChild(el('p', 'tip', atb ? 'This one is written backwards through the alphabet: A for Z, B for Y, and so on.' : 'Turn the wheel until the letters make words.'));
    host.appendChild(cipherLine);
    const label = el('p', 'tip', '');
    if (!atb) {
      const row = el('div', 'btnrow');
      row.appendChild(btn('◀ Turn back', 'sm', () => { by = (by + 25) % 26; decode(); Sound.play('turn'); }));
      row.appendChild(btn('Turn forward ▶', 'sm', () => { by = (by + 1) % 26; decode(); Sound.play('turn'); }));
      host.appendChild(row); host.appendChild(label);
    } else {
      host.appendChild(btn('Read it backwards', 'sm', () => { decode(); Sound.play('turn'); }));
    }
    host.appendChild(out);
    const inp = el('input', 'codetext');
    inp.type = 'text'; inp.id = 'cipher-answer'; inp.autocomplete = 'off';
    inp.placeholder = 'Write out the message';
    inp.setAttribute('aria-label', 'The decoded message');
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
    const go = () => {
      if (norm(inp.value) === norm(p.answer)) api.solve();
      else { Sound.play('bad'); api.fail('Not quite. Keep turning.'); }
    };
    host.appendChild(inp);
    host.appendChild(btn('This is the message', 'go', go));
    decode();
  };

  /* ---------- 8. pour ---------- */
  build.pour = (p, host) => {
    const caps = p.caps.slice();
    let v = caps.map(() => 0);
    const wrap = el('div', 'jugs');
    const render = () => {
      wrap.innerHTML = caps.map((c, i) => {
        const pct = (v[i] / c) * 100;
        return `<div class="jug"><div class="jglass"><div class="jfill" style="height:${pct}%"></div><span class="jnum">${v[i]}</span></div><div class="jcap">${c} gills</div></div>`;
      }).join('');
    };
    const ctl = el('div', 'btnrow');
    caps.forEach((c, i) => {
      ctl.appendChild(btn(`Fill the ${c}`, 'sm', () => { v[i] = c; Sound.play('water'); render(); test(); }));
    });
    const ctl2 = el('div', 'btnrow');
    caps.forEach((c, i) => {
      ctl2.appendChild(btn(`Empty the ${c}`, 'sm', () => { v[i] = 0; Sound.play('water'); render(); test(); }));
    });
    const ctl3 = el('div', 'btnrow');
    ctl3.appendChild(btn(`Pour ${caps[0]} → ${caps[1]}`, 'sm', () => { const room = caps[1] - v[1], mv = Math.min(room, v[0]); v[0] -= mv; v[1] += mv; Sound.play('water'); render(); test(); }));
    ctl3.appendChild(btn(`Pour ${caps[1]} → ${caps[0]}`, 'sm', () => { const room = caps[0] - v[0], mv = Math.min(room, v[1]); v[1] -= mv; v[0] += mv; Sound.play('water'); render(); test(); }));
    const test = () => { if (v.includes(p.target)) api.solve(); };
    host.appendChild(wrap); host.appendChild(ctl); host.appendChild(ctl3); host.appendChild(ctl2);
    host.appendChild(el('p', 'tip', `Get exactly ${p.target} gills into either flask. Fill, empty and pour as often as you like.`));
    render();
  };

  /* ---------- 9. balance ---------- */
  build.balance = (p, host) => {
    let left = [], right = [], used = 0, phase = 'weigh';
    const beam = el('div', 'balance');
    const items = el('div', 'packets');
    const status = el('p', 'tip', `Weighings used: 0 of ${p.weighings}`);
    const paint = () => {
      beam.innerHTML =`<svg viewBox="0 0 420 180" role="img" aria-label="A balance">
        <rect x="200" y="40" width="20" height="120" fill="url(#brass)"/><rect x="150" y="158" width="120" height="12" rx="5" fill="url(#brass)"/>
        <g transform="rotate(${beam.dataset.tilt || 0} 210 44)">
          <rect x="60" y="38" width="300" height="10" rx="5" fill="url(#brass)"/>
          <path d="M70,48 l-28,44 h56Z" fill="#c8954a"/><rect x="26" y="90" width="88" height="8" rx="4" fill="#e8c67d"/>
          <path d="M350,48 l-28,44 h56Z" fill="#c8954a"/><rect x="306" y="90" width="88" height="8" rx="4" fill="#e8c67d"/>
        </g>
        <circle cx="210" cy="44" r="10" fill="#7d5224"/></svg>`;
      items.innerHTML = '';
      for (let i = 0; i < p.n; i++) {
        const where = left.includes(i) ? 'L' : right.includes(i) ? 'R' : '';
        const b = el('button', 'packet' + (where ? ' on' : ''), `<span>${i + 1}</span><em>${where || '—'}</em>`);
        b.type = 'button';
        b.setAttribute('aria-label', `Packet ${i + 1}${where === 'L' ? ', on the left pan' : where === 'R' ? ', on the right pan' : ''}`);
        b.addEventListener('click', () => {
          if (phase === 'pick') {
            if (i === p.odd) api.solve();
            else { Sound.play('bad'); api.fail('That one weighs exactly what its label says.'); }
            return;
          }
          left = left.filter(x => x !== i); right = right.filter(x => x !== i);
          if (where === '') left.push(i); else if (where === 'L') right.push(i);
          Sound.play('scale'); paint();
        });
        items.appendChild(b);
      }
    };
    const weigh = btn('Weigh', 'go', () => {
      if (phase === 'pick') return;
      if (!left.length || !right.length) return api.say('Put packets on both pans first.', true);
      if (left.length !== right.length) return api.say('The pans must hold the same number of packets.', true);
      used++;
      const lHeavy = left.includes(p.odd), rHeavy = right.includes(p.odd);
      beam.dataset.tilt = lHeavy ? -9 : rHeavy ? 9 : 0;
      Sound.play('scale'); paint();
      api.say(lHeavy ? 'The left pan goes down.' : rHeavy ? 'The right pan goes down.' : 'They balance exactly.');
      status.textContent = `Weighings used: ${used} of ${p.weighings}`;
      if (used >= p.weighings) { phase = 'pick'; weigh.disabled = true; api.say('No weighings left. Now click the heavy packet.'); paint(); }
    });
    const give = btn('I know which it is', 'sm', () => { phase = 'pick'; weigh.disabled = true; api.say('Click the packet you believe is heavy.'); paint(); });
    host.appendChild(beam); host.appendChild(items); host.appendChild(status);
    const row = el('div', 'btnrow'); row.appendChild(weigh); row.appendChild(give);
    host.appendChild(row);
    host.appendChild(el('p', 'tip', 'Click a packet to move it: off the balance, onto the left pan, onto the right pan.'));
    paint();
  };

  /* ---------- 10. path ---------- */
  build.path = (p, host) => {
    const g = p.grid.map(r => r.split(''));
    const H = g.length, W = g[0].length;
    let at = null, end = null;
    g.forEach((row, y) => row.forEach((c, x) => { if (c === 'S') at = { x, y }; if (c === 'L') end = { x, y }; }));
    const start = { ...at };
    const trail = [{ ...at }];
    const board = el('div', 'maze');
    board.style.setProperty('--cols', W);
    const paint = () => {
      board.innerHTML = '';
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = g[y][x], here = at.x === x && at.y === y;
        const on = trail.some(t => t.x === x && t.y === y);
        const wall = c === '#';
        const b = el('button', 'mcell' + (wall ? ' wall' : '') + (on ? ' trail' : '') + (here ? ' here' : '') + (c === 'L' ? ' lamp' : ''), here ? '✦' : c === 'L' ? '◉' : '');
        b.type = 'button';
        b.setAttribute('aria-label', wall ? 'Stone' : c === 'L' ? 'The lamp' : `Open, row ${y + 1} column ${x + 1}`);
        b.addEventListener('click', () => move(x, y));
        board.appendChild(b);
      }
    };
    const move = (x, y) => {
      if (g[y][x] === '#') { Sound.play('bad'); return api.fail('Stone.'); }
      if (Math.abs(x - at.x) + Math.abs(y - at.y) !== 1) return api.say('One step at a time, and no diagonals.', true);
      at = { x, y }; trail.push({ x, y }); Sound.play('steps');
      paint();
      if (end && at.x === end.x && at.y === end.y) api.solve();
    };
    host.appendChild(board);
    const row = el('div', 'btnrow');
    row.appendChild(btn('Back to the start', 'sm', () => { at = { ...start }; trail.length = 0; trail.push({ ...start }); Sound.play('door'); paint(); }));
    host.appendChild(row);
    host.appendChild(el('p', 'tip', 'Click a square next to the one you are standing on. Arrow keys work too.'));
    const keys = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    const onKey = e => {
      const d = keys[e.key]; if (!d) return;
      const nx = at.x + d[0], ny = at.y + d[1];
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) return;
      e.preventDefault(); move(nx, ny);
    };
    host.addEventListener('keydown', onKey);
    host.tabIndex = 0;
    paint();
  };

  return {
    render(p, host, hooks) { api = hooks; host.innerHTML = ''; (build[p.type] || build.code)(p, host); },
    types: Object.keys(build),
  };
})();
