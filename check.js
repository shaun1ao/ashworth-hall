const fs=require('fs'),vm=require('vm');
const ctx={document:{createElement:()=>({}),addEventListener(){},createElementNS:()=>({setAttribute(){},addEventListener(){},appendChild(){}})},window:{},console};
ctx.self=ctx; vm.createContext(ctx);
let src='';
for(const f of ['art.js','audio.js','story.js','puzzles.js']) src+=fs.readFileSync(f,'utf8')+'\n';
src+='\n;({CLUES,TOPICS,CHAPTERS,PUZZLES,PEOPLE,FINALE,ROOMS});';
const G=vm.runInContext(src,ctx,{filename:'all.js'});
const {CLUES,TOPICS,CHAPTERS,PUZZLES,PEOPLE,FINALE}=G; ctx.ROOMS=G.ROOMS;
let bad=0; const err=m=>{bad++;console.log('  ✗',m)};

// 1. every `need`/`by`/`gives` names a real clue
for(const [p,list] of Object.entries(TOPICS)){
  if(!PEOPLE[p]) err(`topic person ${p} unknown`);
  for(const t of list){
    for(const k of ['need','by','gives'])
      if(t[k] && !CLUES[t[k]]) err(`${p} topic "${t.q.slice(0,34)}" ${k}=${t[k]} not a clue`);
    if(t.need && CLUES[t.need] && CLUES[t.need].ch > t.ch)
      err(`${p} "${t.q.slice(0,30)}" is ch${t.ch} but needs ${t.need} from ch${CLUES[t.need].ch}`);
  }
}
for(const [id,p] of Object.entries(PUZZLES))
  if(p.gives && !CLUES[p.gives]) err(`puzzle ${id} gives unknown clue ${p.gives}`);

// 2. each clue is reachable: searchable, or granted by a puzzle/topic
const grantP={},grantT={};
for(const [id,p] of Object.entries(PUZZLES)) if(p.gives) (grantP[p.gives]??=[]).push(id);
for(const [p,l] of Object.entries(TOPICS)) for(const t of l) if(t.gives) (grantT[t.gives]??=[]).push(p+' ch'+t.ch);
for(const id of Object.keys(CLUES)){
  const g=[...(grantP[id]||[]),...(grantT[id]||[])];
  // searchable clues are fine; granted ones must be grantable no later than their chapter
  if(g.length){
    const ok=g.some(s=>{
      const m=/ch(\d+)$/.exec(s);
      if(m) return +m[1]<=CLUES[id].ch;
      return PUZZLES[s].ch<=CLUES[id].ch;
    });
    if(!ok) err(`clue ${id} (ch${CLUES[id].ch}) only granted later: ${g.join(', ')}`);
  }
}

// 3. every chapter is completable: all its clues obtainable in or before it
for(const c of CHAPTERS){
  const cl=Object.entries(CLUES).filter(([,k])=>k.ch===c.n).map(([i])=>i);
  if(!cl.length) err(`chapter ${c.n} has no clues`);
  const pz=Object.entries(PUZZLES).filter(([,p])=>p.ch===c.n);
  if(pz.length<2||pz.length>5) err(`chapter ${c.n} has ${pz.length} puzzles`);
  if(!ctx.ROOMS[c.room]) err(`chapter ${c.n} room ${c.room} unknown`);
  for(const p of c.people) if(!TOPICS[p]) err(`ch${c.n} lists ${p} with no topics`);
  // a granted clue needs a reachable source whose own `need` is satisfiable
  for(const id of cl){
    const viaP=(grantP[id]||[]).filter(s=>PUZZLES[s].ch<=c.n);
    const viaT=[];
    for(const [per,l] of Object.entries(TOPICS)) for(const t of l)
      if(t.gives===id && t.ch<=c.n) viaT.push(per);
    const searchable=!grantP[id]&&!grantT[id];
    if(!searchable&&!viaP.length&&!viaT.length) err(`ch${c.n}: clue ${id} unobtainable by this chapter`);
    // and whoever gives it must appear in some chapter <= c.n
    if(!searchable&&!viaP.length&&viaT.length){
      const seen=viaT.some(per=>CHAPTERS.some(x=>x.n<=c.n&&x.people.includes(per)));
      if(!seen) err(`ch${c.n}: ${id} only from ${viaT.join('/')}, never present that early`);
    }
  }
}

// 4. puzzle self-consistency
const N=s=>String(s).toUpperCase().replace(/[^A-Z0-9]/g,'');
for(const [id,p] of Object.entries(PUZZLES)){
  if(p.type==='grid'){
    const rows=p.rows.map(r=>r[0]),cols=p.cols.map(c=>c[0]);
    for(const r of rows) if(!cols.includes(p.sol[r])) err(`${id}: sol row ${r} -> unknown col`);
    if(Object.keys(p.sol).length!==rows.length) err(`${id}: sol covers ${Object.keys(p.sol).length}/${rows.length} rows`);
    if(new Set(Object.values(p.sol)).size!==rows.length) err(`${id}: two rows share a column`);
    if(p.clues && p.clues.length<rows.length) err(`${id}: ${p.clues.length} clues for ${rows.length} rows`);
  }
  if(p.type==='match'){
    const L=p.left.map(x=>x[0]),R=p.right.map(x=>x[0]);
    if(L.length!==R.length) err(`${id}: ${L.length} left vs ${R.length} right`);
    for(const k of L) if(!R.includes(p.sol[k])) err(`${id}: sol ${k} -> unknown right`);
    if(new Set(Object.values(p.sol)).size!==L.length) err(`${id}: duplicate right in sol`);
  }
  if(p.type==='order'){
    const ids=p.items.map(x=>x[0]);
    if(ids.length!==p.sol.length) err(`${id}: ${ids.length} items vs ${p.sol.length} in sol`);
    for(const s of p.sol) if(!ids.includes(s)) err(`${id}: sol has unknown ${s}`);
    if(ids.every((x,i)=>x===p.sol[i])) err(`${id}: items start already solved`);
  }
  if(p.type==='cipher'){
    const dec=p.atbash
      ? p.text.replace(/[A-Z]/gi,c=>String.fromCharCode(155-c.toUpperCase().charCodeAt(0)))
      : p.text.replace(/[A-Z]/gi,c=>String.fromCharCode((c.toUpperCase().charCodeAt(0)-65-p.shift+26)%26+65));
    if(N(dec)!==N(p.answer)) err(`${id}: decodes to "${dec}" not "${p.answer}"`);
  }
  if(p.type==='spot'){
    if(!p.ok.every(i=>p.spots[i])) err(`${id}: ok index out of range`);
    if(p.all && p.ok.length<2) err(`${id}: all-mode with one target`);
  }
  if(p.type==='pour'){
    const [a,b]=p.caps; const g=(x,y)=>y?g(y,x%y):x;
    if(p.target%g(a,b)) err(`${id}: target ${p.target} unreachable from ${a},${b}`);
  }
  if(p.type==='balance' && (p.odd<0||p.odd>=p.n)) err(`${id}: odd ${p.odd} outside 0..${p.n-1}`);
  if(p.type==='path'){
    const G=p.grid, h=G.length, w=G[0].length;
    if(G.some(r=>r.length!==w)) err(`${id}: ragged grid`);
    let s=null,l=null;
    G.forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='S')s=[x,y];if(c==='L')l=[x,y]}));
    if(!s||!l) err(`${id}: missing S or L`);
    else{ // breadth-first
      const seen=new Set([s.join()]),q=[s];
      while(q.length){const [x,y]=q.shift();
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const nx=x+dx,ny=y+dy;
          if(nx<0||ny<0||nx>=w||ny>=h)continue;
          if(G[ny][nx]==='#')continue;
          if(seen.has(nx+','+ny))continue;
          seen.add(nx+','+ny);q.push([nx,ny]);}}
      if(!seen.has(l.join())) err(`${id}: no route from S to L`);
    }
  }
  if(p.type==='code'&&p.digits&&!/^\d+$/.test(p.answer)) err(`${id}: digits but answer ${p.answer}`);
}

// 5. finale
if(FINALE.methods.filter(m=>m.ok).length!==1) err('methods: need exactly one correct');
if(FINALE.motives.filter(m=>m.ok).length!==1) err('motives: need exactly one correct');
for(const s of FINALE.suspects) if(!PEOPLE[s]) err(`suspect ${s} unknown`);
for(const s of FINALE.suspects) if(s!=='viv'&&!FINALE.wrong[s]) err(`no wrong-answer text for ${s}`);

const nP=Object.keys(PUZZLES).length;
console.log(`\n${nP} puzzles, ${Object.keys(CLUES).length} clues, ${CHAPTERS.length} chapters`);
console.log('per chapter:',CHAPTERS.map(c=>Object.values(PUZZLES).filter(p=>p.ch===c.n).length).join(','));
console.log(bad?`\n${bad} problems`:'\nAll checks passed');
