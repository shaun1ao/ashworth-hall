/* The thirty-six puzzles, two to five per chapter, rising in difficulty.
   Ten mechanics: spot, grid, clock, order, match, code, cipher, pour, balance, path. */

const PZ_ART = (() => {
  const { R, P, C, E, L, G, T, rep } = Art;
  // eight glasses on a cloth; number 6 has a dull band on the rim
  const glasses = () => R(0, 0, 760, 230, '#f3ebe6') + R(0, 176, 760, 54, '#e2d2d4') + L('M0,176 H760', '#fff', 3)
    + rep(8, i => {
      const x = 52 + i * 92, dull = i === 5;
      return G(`translate(${x} 176)`, E(0, 0, 26, 7, '#d8c6c8')
        + P('M-20,-120 L-16,-54 Q0,-30 16,-54 L20,-120Z', '#eaf6fa')
        + P('M-17.5,-74 L-16,-54 Q0,-30 16,-54 L17.5,-74Z', '#8c1f3b')
        + R(-2, -30, 4, 26, '#eaf6fa') + E(0, -4, 20, 5, '#eaf6fa')
        + (dull ? P('M-20,-120 L-20,-112 L20,-112 L20,-120Z', '#b9aeb0')
          : L('M-20,-120 H20', '#ffffff', 4))
        + L('M-14,-112 l3,54', dull ? '#cfc4c6' : '#ffffff', 3, 'opacity=".9"')
        + T(0, 24, 15, '#6d5a60', i + 1));
    });
  // the conservatory shelf: dish, lifted root, cold tea, seed trays
  const shelf = () => R(0, 0, 760, 260, '#dfeaec') + R(0, 150, 760, 110, '#c6b3a0') + R(0, 142, 760, 12, '#e0cdb8')
    + rep(5, i => R(30 + i * 150, 150, 2, 110, '#a89683'))
    + G('translate(110 142)', E(0, -6, 44, 11, '#c8954a') + E(0, -10, 34, 8, '#e8c67d') + L('M34,-16 l28,-10', '#c8954a', 6) + E(52, -26, 10, 4, '#d9b27a'))
    + G('translate(300 142)', R(-46, -30, 92, 30, '#8a5a3a') + rep(4, i => E(-30 + i * 20, -34, 9, 7, '#4f8f5f')) + E(14, -30, 13, 9, '#2a1a12') + P('M8,-30 q6,-16 12,-2Z', '#6b4b3a'))
    + G('translate(470 142)', E(0, -4, 22, 6, '#fdfaf7') + P('M-16,-8 Q-20,-34 0,-36 Q20,-34 16,-8Z', '#fdfaf7') + E(0, -32, 15, 5, '#9a7f5c') + L('M16,-26 q14,4 2,16', '#fdfaf7', 4))
    + G('translate(630 142)', R(-40, -26, 80, 26, '#8a5a3a') + rep(6, i => L(`M${-30 + i * 12},-26 v-20`, '#4f8f5f', 3)))
    + T(380, 36, 19, '#4a6b72', 'The potting shelf, as she left it at six');
  // the grey skirt
  const skirt = () => R(0, 0, 760, 300, '#e8e2e4') + G('translate(380 20)',
    P('M-70,0 H70 L86,120 Q120,250 130,278 H-130 Q-120,250 -86,120Z', '#8c8a93')
    + P('M70,0 L86,120 Q120,250 130,278 H40 Q50,160 40,0Z', '#73717b')
    + R(-70, -14, 140, 18, '#6e6c76') + rep(5, i => L(`M${-60 + i * 30},10 q${i - 2},140 ${(i - 2) * 4},268`, '#73717b', 3))
    + G('translate(-104 96)', P('M-26,-18 Q0,-28 26,-18 L30,24 Q0,34 -30,24Z', '#8c8a93') + P('M-18,-4 q16,-8 34,2 q-4,14 -18,16 q-14,-4 -16,-18Z', '#cfcbc4'))
    + G('translate(104 96)', P('M-26,-18 Q0,-28 26,-18 L30,24 Q0,34 -30,24Z', '#73717b'))
    + P('M-130,262 Q0,250 130,262 L130,278 H-130Z', '#6b5a48'))
    + T(380, 292, 18, '#5a5560', 'Hanging behind the door of the room at the end');
  return { glasses, shelf, skirt };
})();

const PUZZLES = {
  /* ---------------- CHAPTER 1 ---------------- */
  p1: {
    ch: 1, stars: 1, type: 'spot', name: 'Eight Glasses',
    intro: 'Finch laid eight glasses and every one of them has been tested clean. Hold each in the candlelight and look at the rim, not the wine. Seven of them shine. One does not.',
    hint: 'Count from the left. The sixth rim has a dull grey band where the others catch a white highlight.',
    svg: PZ_ART.glasses, w: 760, h: 230,
    spots: rangeSpots(8, 92, 52, 40, 200),
    ok: [5], wrong: 'That one shines to the rim, as crystal should. Try another.',
    done: 'The sixth glass, and the sixth glass was at the head of the table. A dull band of something dried hard, inside the rim and out.',
    gives: 'rim',
  },
  p2: {
    ch: 1, stars: 1, type: 'grid', name: 'The Seating Plan',
    intro: 'Finch wrote out a card and then dropped it in the fire by accident, which he is very upset about. Put the four of them back in their chairs.',
    hint: 'Start with Crane: Finch says plainly that he was on Sir Edmund’s right. Everything else follows from the two men beside them.',
    rows: [['crane', 'Mr Crane'], ['doc', 'Dr Peveril'], ['rup', 'Rupert'], ['viv', 'Vivienne']],
    cols: [['r1', 'Right of Sir Edmund'], ['l1', 'Left of Sir Edmund'], ['r2', 'Next to Crane'], ['l2', 'Next to the doctor']],
    clues: ['Mr Crane proposed the toast from Sir Edmund’s right hand.', 'Dr Peveril was on the other side of Sir Edmund from Mr Crane.', 'Rupert spent the evening beside Mr Crane, waiting to ask for money.', 'Vivienne sat four feet from her father, on the doctor’s far side.'],
    sol: { crane: 'r1', doc: 'l1', rup: 'r2', viv: 'l2' },
    done: 'Four people within reach of that glass at dinner — and not one of them needed to be. The rim was dry hours before the soup.',
    gives: 'seating',
  },

  /* ---------------- CHAPTER 2 ---------------- */
  p3: {
    ch: 2, stars: 1, type: 'clock', name: 'The Long-Case Clock',
    intro: 'The clock in the hall reads twenty minutes to ten. Kirkby exchange timed the trunk call at twenty past nine, and Dr Peveril’s watch — wound in the market place this morning — agrees with the exchange. Set the hands to the true time.',
    hint: 'The exchange and the doctor’s watch both say the same thing. Set it to 9.20.',
    face: [9, 40], sol: [9, 20],
    done: 'Twenty minutes fast. Thirty-eight years of Mr Finch’s religion, and every hour this household has given you tonight is twenty minutes too late.',
    gives: 'clockfast',
  },
  p4: {
    ch: 2, stars: 2, type: 'code', name: 'The Exchange Slip', digits: true, len: 2,
    intro: 'You were told the call came twenty minutes before the death. That figure came off a lying clock. Sir Edmund died at eight minutes past ten by the hall clock. The call was logged by the exchange at 9.20.\n\nHow many minutes truly separated the call from the death?',
    hint: 'Eight minutes past ten by the clock is 9.48 by the exchange. From 9.20 to 9.48.',
    answer: '28',
    done: 'Twenty-eight minutes, not twenty. The household’s own account of this evening has been wrong by a third of an hour since you walked through the door.',
  },

  /* ---------------- CHAPTER 3 ---------------- */
  p5: {
    ch: 3, stars: 2, type: 'match', name: 'The Bell Board',
    intro: 'Nine bells, and the labels under them were painted over when the board was last cleaned. Nell knows them by the sound; you will have to do it by the wire. Match each bell to its room.',
    hint: 'The heaviest bells are hung for the rooms furthest from the kitchen. The conservatory wire is the only one that leaves the house.',
    left: [['b1', 'Bell 1 — shortest wire, deepest note'], ['b2', 'Bell 2 — runs up the back stair'], ['b3', 'Bell 4 — doubled wire, pulled hard'], ['b4', 'Bell 7 — out through the wall into the cold'], ['b5', 'Bell 9 — thin wire, high note, never rings']],
    right: [['r1', 'The kitchen passage'], ['r2', 'The attic rooms'], ['r3', 'The study'], ['r4', 'The conservatory'], ['r5', 'The cellar']],
    sol: { b1: 'r1', b2: 'r2', b3: 'r3', b4: 'r4', b5: 'r5' },
    done: 'Nine bells and a slate going back four years. Nell chalks every one of them because the cook makes her, and tonight that habit is worth more than every statement in the drawing room.',
  },
  p6: {
    ch: 3, stars: 2, type: 'grid', name: 'Between Six and Eight',
    intro: 'Two hours, five people, and not one bell rung in the whole of it. Put each of them where they were.',
    hint: 'Finch and the port are fixed: he was in the cellar. Work out Nell from the tea she carried, and Lady Constance from her own account of the piano.',
    rows: [['finch', 'Mr Finch'], ['nell', 'Nell'], ['lady', 'Lady Constance'], ['viv', 'Vivienne'], ['doc', 'Dr Peveril']],
    cols: [['c1', 'The cellar'], ['c2', 'The kitchen'], ['c3', 'The drawing room'], ['c4', 'The conservatory'], ['c5', 'Arriving by gig']],
    clues: ['Finch laid the table at half past six and then went down for the port, and was gone twenty minutes.', 'Nell carried a cup of tea out to the glasshouse at six and went back to her peas.', 'Lady Constance dressed and then sat at the piano, as she does every evening.', 'Vivienne had her sleeves up over the brass dish, and did not touch the tea.', 'Dr Peveril came up the drive at a quarter to eight and was let in by Nell.'],
    sol: { finch: 'c1', nell: 'c2', lady: 'c3', viv: 'c4', doc: 'c5' },
    done: 'Everybody accounted for, and a dining room standing empty with eight glasses already on the cloth.',
    gives: 'laid',
  },
  p7: {
    ch: 3, stars: 2, type: 'code', name: 'The Twenty Minutes', digits: true, len: 4,
    intro: 'Finch set the glasses out at half past six — by the hall clock. Give the true time, as the exchange would have written it, in four figures.',
    hint: 'The clock runs twenty minutes fast. Half past six on its face is twenty minutes earlier in fact. Write it as 0000.',
    answer: '0610',
    done: 'Ten minutes past six, and Finch below stairs until half past. Twenty minutes in which that room was empty, unlocked, and already laid.',
  },

  /* ---------------- CHAPTER 4 ---------------- */
  p8: {
    ch: 4, stars: 2, type: 'path', name: 'By Lamplight',
    intro: 'Somebody has left a lamp burning in the vaults and the vaults run under half the house. Find your way from the cellar stair to the light.',
    hint: 'Keep to the wine bins along the north wall. The barrel aisle doubles back on itself.',
    grid: ['#########', '#S#.....#', '#.#####.#', '#.....#.#', '#####.#.#', '#.....#.#', '#.#####.#', '#......L#', '#########'],
    done: 'Joseph Hale, asleep against a barrel since half past eight, with four miles of unpaid wages under his coat and a lamp burnt down to the brass.',
    gives: 'halecellar',
  },
  p9: {
    ch: 4, stars: 2, type: 'pour', name: 'For the Analyst',
    intro: 'Kirkby will want a measured sample of the port and the road opens at noon. You have a five-gill flask and an eight-gill flask and no measure between them. Draw off exactly three gills.',
    hint: 'Fill the eight. Pour it into the five until the five is full. What is left behind in the eight?',
    caps: [5, 8], target: 3,
    done: 'Three gills, sealed and labelled. It will come back from the analyst clean, as everything from that table has come back clean.',
    gives: 'port1887',
  },
  p10: {
    ch: 4, stars: 2, type: 'cipher', name: 'The Chalk on the Bins', shift: 3,
    intro: 'The bins are chalked in the old cellarman’s private hand, which Finch says was a joke that stopped being funny in 1890: every letter moved three along the alphabet. Read the bin that tonight’s port came out of.',
    hint: 'Move each letter three back. E becomes B, L becomes I, Q becomes N.',
    text: 'ELQ IRXUWHHQ', answer: 'BIN FOURTEEN',
    done: 'Bin fourteen, and the dust on the bottles either side of the gap is four months thick and entirely unbroken. Nobody came down here to meddle with the wine.',
  },

  /* ---------------- CHAPTER 5 ---------------- */
  p11: {
    ch: 5, stars: 3, type: 'code', name: 'The Safe', digits: true, len: 4,
    intro: 'A four-figure safe behind the desk, and a man who chose his own number. Sir Edmund kept one thing in the world that he was afraid of, and he kept it in here, and he set the lock to the year he bought it.',
    hint: 'Look at the certificate he has kept in this safe for eight years. The year on it is the number.',
    answer: '1904',
    done: 'Two papers signed on Monday the ninth. One gave the mill away. The other had his daughter’s name on it and wanted only a date of admission.',
    gives: 'committal',
  },
  p12: {
    ch: 5, stars: 3, type: 'match', name: 'A Neat Hand',
    intro: 'Five documents, five signatures, and one of them was written by a man practising. Match each signature to the paper it belongs on — and the odd one will stand out of itself.',
    hint: 'The will and the committal order were signed on the same morning, in the same room, with the same pen. Compare the slope of the E.',
    left: [['s1', 'A firm hand, heavy on the down-stroke'], ['s2', 'The same hand, tired, late in the day'], ['s3', 'The same hand again, steady, with a witness beside it'], ['s4', 'A careful hand, too even, the E leaning the wrong way'], ['s5', 'A small upright hand, nothing like the others']],
    right: [['d1', 'The new will, Monday morning'], ['d2', 'The committal order, Monday afternoon'], ['d3', 'The mill wages book, Thursday'], ['d4', 'A cheque for six hundred pounds'], ['d5', 'The labels in the conservatory']],
    sol: { s1: 'd1', s2: 'd2', s3: 'd3', s4: 'd4', s5: 'd5' },
    done: 'Four thousand and sixty pounds, and a man who had been practising his partner’s name on half a sheet of paper and then burnt it badly.',
    gives: 'ledger',
  },
  p13: {
    ch: 5, stars: 3, type: 'order', name: 'The Grate',
    intro: 'The fire was banked and did its work badly. Six strips of a burnt receipt survive. Put them back in order and read what Sir Edmund bought in 1904.',
    hint: 'Begin with the date and end with the signature, as any receipt does.',
    items: [['f3', '…for professional attendance and for the'], ['f1', '9th November 1904'], ['f6', 'O. Peveril, M.D.'], ['f5', 'with thanks, and with the understanding that'], ['f2', 'Received of Sir Edmund Ashworth the sum of'], ['f4', 'three hundred pounds —'], ['f7', 'no further question shall be raised in the matter.']],
    sol: ['f1', 'f2', 'f4', 'f3', 'f5', 'f7', 'f6'],
    done: 'Three hundred pounds in November 1904, and an annuity of two hundred a year ever since, to a doctor who wrote the words syncope, natural over a boy of fourteen.',
    gives: 'certificate',
  },
  p14: {
    ch: 5, stars: 3, type: 'grid', name: 'Who Knew',
    intro: 'The committal order was signed on Monday afternoon. By Friday, how many people in this house knew that Vivienne Ashworth was to be taken to Harrogate on the sixteenth? Place each of them.',
    hint: 'Crane drew the order up and Peveril certified it. Lady Constance sat in the room. Rupert was told by the weakest person in the house, and Nell was told by nobody at all.',
    rows: [['crane', 'Mr Crane'], ['doc', 'Dr Peveril'], ['lady', 'Lady Constance'], ['rup', 'Rupert'], ['nell', 'Nell']],
    cols: [['k1', 'Drew up the order'], ['k2', 'Certified it as physician'], ['k3', 'Sat in the room while it was signed'], ['k4', 'Was told, and said nothing'], ['k5', 'Knew nothing of it']],
    clues: ['The man of business draws up what he is told to draw up.', 'Only a physician may certify a person of unsound mind.', 'Lady Constance was asked to sit with the papers, and sat.', 'Rupert had nine hundred reasons that week not to be difficult.', 'Nobody below stairs was told anything, which is usual in this house.'],
    sol: { crane: 'k1', doc: 'k2', lady: 'k3', rup: 'k4', nell: 'k5' },
    done: 'Five people knew, and not one of them did anything. The sixth person who knew was the one it was about.',
    gives: 'will',
  },

  /* ---------------- CHAPTER 6 ---------------- */
  p15: {
    ch: 6, stars: 3, type: 'spot', name: 'The Potting Shelf',
    intro: 'Nell took a cup of tea out here at six and Miss Vivienne had her sleeves up. Three things on this shelf are wrong. Find all three.',
    hint: 'A dish that has been washed and put back. A plant that has been out of its bed. And a cup of tea that has never once in four years been allowed to go cold.',
    svg: PZ_ART.shelf, w: 760, h: 260, all: true,
    spots: [{ x: 60, y: 90, w: 110, h: 80 }, { x: 246, y: 80, w: 112, h: 90 }, { x: 430, y: 86, w: 86, h: 84 }, { x: 580, y: 86, w: 100, h: 84 }],
    ok: [0, 1, 2], wrong: 'Seed trays, and nothing else. Look along the shelf.',
    done: 'A dish and a fine brush, washed and still sticky at the joint. A root out of the bed and badly put back. And a cup of Nell’s tea with a skin on it.',
    gives: 'dish',
  },
  p16: {
    ch: 6, stars: 3, type: 'cipher', name: 'The Labels', atbash: true,
    intro: 'Nine beds, nine labels, and the ninth is written backwards through the alphabet — A for Z, B for Y — because Miss Vivienne does not care to advertise what grows at the end of the row. Read it.',
    hint: 'Z is A, X is C, L is O. Work it letter by letter; there are eight letters and you already know what grows there.',
    text: 'ZXLMRGFN', answer: 'ACONITUM',
    done: 'Aconitum. Labelled in a careful upright hand, in a code she took the trouble to invent, at the end of a row she tends herself.',
  },
  p17: {
    ch: 6, stars: 3, type: 'order', name: 'An Hour’s Work',
    intro: 'Nell saw her at six with both sleeves rolled, and the tea went cold at her elbow. Put the hour in order from what the room itself tells you.',
    hint: 'Nell arrives with the tea, and the tea is never drunk — so the tea comes early. The washing-up comes last, because the dish was put back clean.',
    items: [['o4', 'The dish set aside and the window opened'], ['o1', 'Sleeves rolled, and the lamp lit on the shelf'], ['o6', 'The dish and the brush washed and put back among the trays'], ['o2', 'Nell comes out with a cup of tea and goes away again'], ['o5', 'Three leaves cut out of the notebook, close to the stitching'], ['o3', 'An hour at the shelf with both hands busy'], ['o7', 'The lamp put out, and the tea left standing']],
    sol: ['o1', 'o2', 'o3', 'o4', 'o5', 'o6', 'o7'],
    done: 'An hour, with both hands, and then everything cleaned and put back and the pages cut out — and a cup of tea she never once remembered was there.',
    gives: 'notebook',
  },
  p18: {
    ch: 6, stars: 3, type: 'balance', name: 'The Seed Packets',
    intro: 'Nine seed packets on the shelf, all marked the same weight in the same hand. One of them is heavier than it should be. You have a balance and two weighings.',
    hint: 'Three against three first. If they balance, the heavy packet is in the three you left out.',
    n: 9, odd: 6, weighings: 2,
    done: 'The seventh packet, half as heavy again as its label. Whatever was weighed out in this room was weighed carefully, and the surplus went back on the shelf as seed.',
  },

  /* ---------------- CHAPTER 7 ---------------- */
  p19: {
    ch: 7, stars: 3, type: 'cipher', name: 'The Draught', shift: 7,
    intro: 'A scrap of paper pushed into the gap at the end of the shelf, in the old cellarman’s habit of moving letters along — seven this time, not three. The mill men left themselves a note about their own door.',
    hint: 'Move each letter seven back: A becomes T, O becomes H, L becomes E.',
    text: 'AOL LHZA DHSS', answer: 'THE EAST WALL',
    done: 'The east wall. There is a cold current along it that no book can explain, and behind the shelves there is a door.',
  },
  p20: {
    ch: 7, stars: 3, type: 'code', name: 'The Passage Door', len: 4,
    intro: 'The door behind the shelves has a four-letter word-lock, brass, mill-made, and the mill men were not subtle. The note told you where the door is. The lock wants the same word.',
    hint: 'One word, four letters, from the note you have just decoded.',
    answer: 'EAST',
    done: 'A passage running from this library behind the dining-room wall to the back stair. Anybody who knew of it could reach that table from either end of the house without crossing a hall or passing a bell.',
    gives: 'passage',
  },
  p21: {
    ch: 7, stars: 3, type: 'path', name: 'Behind the Wall',
    intro: 'It is two feet wide, unlit, and it does not run straight. Follow it from the library door to the back stair.',
    hint: 'It keeps close to the dining-room wall for the first half and then turns twice. Where it seems to end, it goes down.',
    grid: ['###########', '#S#.......#', '#.#.###.#.#', '#.#.#...#.#', '#.#.#.###.#', '#.#.#...#.#', '#.#.###.#.#', '#.#...#.#.#', '#.#####.#.#', '#.......#L#', '###########'],
    done: 'Out at the foot of the back stair, eleven feet from the dining-room door, and not a soul in the kitchen passage any the wiser.',
    gives: 'bookmark',
  },
  p22: {
    ch: 7, stars: 3, type: 'grid', name: 'Who Knew of the Door',
    intro: 'A passage is only useful to somebody who knows it is there. Place these five by how they came to know of it — or not.',
    hint: 'Hale is a mill man and mill men built the house. Finch has been here thirty-eight years. The children of the house found it as children.',
    rows: [['hale', 'Joseph Hale'], ['finch', 'Mr Finch'], ['viv', 'Vivienne'], ['rup', 'Rupert'], ['crane', 'Mr Crane']],
    cols: [['w1', 'Mill men built it, and he is one'], ['w2', 'Thirty-eight years in the house'], ['w3', 'Found it as a child and used it'], ['w4', 'Found it as a child and forgot it'], ['w5', 'Twenty-two years of dinners, and never once below stairs']],
    clues: ['The men who cut the stone for this house cut that passage with it.', 'There is nothing in this house the butler does not know, and very little he will say.', 'One of the children of the house still goes that way when she does not wish to be seen.', 'The other has not been down a back stair since he was eleven.', 'Mr Crane has dined here for twenty-two years and has never been further than the dining room.'],
    sol: { hale: 'w1', finch: 'w2', viv: 'w3', rup: 'w4', crane: 'w5' },
    done: 'And on the window seat, Pharmacographia, open at page 421, with a pencil note in the margin in a small upright hand.',
  },

  /* ---------------- CHAPTER 8 ---------------- */
  p23: {
    ch: 8, stars: 4, type: 'order', name: 'The Letter in the Grate',
    intro: 'Torn across twice and then burnt, and the burning was hurried. Eight pieces survive. Put the solicitor’s letter back together.',
    hint: 'It opens with the address and the date and it ends, as such letters do, with the man being very sorry.',
    items: [['t5', 'because the fact of your confinement will itself'], ['t1', '14 Park Row, Leeds — Thursday the 12th'], ['t7', 'There is nothing to be done by law.'], ['t3', 'I must be plain with you, as you asked me to be.'], ['t2', 'Dear Miss Ashworth,'], ['t6', 'be the whole of the evidence against your mind.'], ['t8', 'I am very sorry. — H. Garforth'], ['t4', 'Once the order is served there is no court in England that will hear you,']],
    sol: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'],
    done: 'Thursday the twelfth. She had the letter in her hand on Thursday, and she tore it across before she burnt it, which is the only untidy thing she did all week.',
    gives: 'solicitor',
  },
  p24: {
    ch: 8, stars: 4, type: 'spot', name: 'The Grey Skirt',
    intro: 'Hanging behind the door of the room at the end. Conservatory soil at the hem proves nothing at all — she lives in that glasshouse. Find the mark that does prove something.',
    hint: 'Not the hem. Not the pocket. Turn back the right cuff and hold it to the lamp, the way you held the glass.',
    svg: PZ_ART.skirt, w: 760, h: 300,
    spots: [{ x: 250, y: 280, w: 260, h: 40 }, { x: 236, y: 92, w: 72, h: 60 }, { x: 444, y: 92, w: 72, h: 60 }, { x: 330, y: 10, w: 100, h: 40 }],
    ok: [1], wrong: 'Soil, and a great deal of it, and every gardener in England has the same. Look higher.',
    done: 'On the inside of the right cuff, a dull colourless stain that takes the light exactly as the rim of that glass does.',
    gives: 'hem',
  },
  p25: {
    ch: 8, stars: 4, type: 'cipher', name: 'The Index', atbash: true,
    intro: 'The three cut leaves are gone, but Miss Vivienne indexes everything at the back of the book, and the entry for the missing pages is written backwards through the alphabet, as her ninth label was.',
    hint: 'Z is A again. Two words. The second begins with an A.',
    text: 'HVXLMW ZGGVNKG', answer: 'SECOND ATTEMPT',
    done: 'Second attempt. The first is still in the book, dated Wednesday, and was no good. The second was cut out, and the margin of page 421 in the library says what came of it.',
  },
  p26: {
    ch: 8, stars: 4, type: 'match', name: 'Four Stains',
    intro: 'Four marks, four sources, and the analyst will take a week. Match them tonight.',
    hint: 'Two of these are honest and two are not. The cuff and the glass are the pair that matter.',
    left: [['m1', 'Dark loam at the hem of a grey skirt'], ['m2', 'A dull colourless film inside a right cuff'], ['m3', 'A dull colourless band on the rim of a glass'], ['m4', 'A sticky trace where a brush handle joins its bowl']],
    right: [['n1', 'The conservatory beds — nine plants, frozen hard'], ['n2', 'The same substance, from the hand that applied it'], ['n3', 'The head of the dining table'], ['n4', 'The brass dish on the potting shelf']],
    sol: { m1: 'n1', m2: 'n2', m3: 'n3', m4: 'n4' },
    done: 'The dish, the cuff and the rim: one substance in three places, and a straight line drawn between a shelf in the glasshouse and a chair at the head of the table.',
    gives: 'ashcroft',
  },

  /* ---------------- CHAPTER 9 ---------------- */
  p27: {
    ch: 9, stars: 4, type: 'match', name: 'Six Answers',
    intro: 'Six things you have been told tonight in perfectly good faith, and six pieces of paper that break them. Put each statement against the thing that undoes it.',
    hint: 'Only two of these six people are lying. The other four were telling you the truth off the face of a clock that was lying for them.',
    left: [['a1', '"Mr Crane rose at twenty minutes to ten."'], ['a2', '"I was at the piano at nine."'], ['a3', '"I laid the glasses at half past six."'], ['a4', '"I cut those pages out — spoiled work."'], ['a5', '"Nell cannot tell six o’clock from seven."'], ['a6', '"There is a stranger in the snow."']],
    right: [['b1', 'Dr Peveril’s pocket watch, wound in Kirkby this morning'], ['b2', 'The exchange slip: 9.20, three minutes, Harrogate'], ['b3', 'Nell’s own account of the door and the port'], ['b4', 'The index at the back of the notebook'], ['b5', 'Finch’s twenty minutes in the cellar'], ['b6', 'Hale, asleep against a barrel since half past eight']],
    sol: { a1: 'b1', a2: 'b2', a3: 'b5', a4: 'b4', a5: 'b3', a6: 'b6' },
    done: 'Four honest people and a clock. And two answers that were not honest at all, both of them from the same chair.',
  },
  p28: {
    ch: 9, stars: 4, type: 'clock', name: 'The Hour of Death',
    intro: 'Finch says Sir Edmund was dead by eight minutes past ten, and Finch has never knowingly said a false thing in his life. Set the hands to the hour the Coroner will write down.',
    hint: 'Twenty minutes back from eight minutes past ten.',
    face: [10, 8], sol: [9, 48],
    done: 'Nine forty-eight. Twenty-eight minutes after a trunk call to a private asylum in Harrogate, placed from the hall of this house.',
  },
  p29: {
    ch: 9, stars: 4, type: 'grid', name: 'Twenty Past Nine',
    intro: 'The exchange logged three minutes at 9.20 — a quarter to ten by the clock on the wall, give or take. Where was every one of them at that true minute? Six people, six places.',
    hint: 'Finch was in the pantry and heard the hall door shut. Only one person was out of their chair, and Finch himself gave you the four minutes.',
    rows: [['edm', 'Sir Edmund'], ['crane', 'Mr Crane'], ['doc', 'Dr Peveril'], ['lady', 'Lady Constance'], ['finch', 'Mr Finch'], ['viv', 'Vivienne']],
    cols: [['p1', 'At the head of the table, alive'], ['p2', 'On his right, with a speech coming'], ['p3', 'On his left, with the brandy'], ['p4', 'At the foot of the table'], ['p5', 'In the pantry, with the door shut'], ['p6', 'In the hall, at the telephone']],
    clues: ['Sir Edmund had twenty-eight minutes to live and was telling a story about a horse.', 'Mr Crane did not leave his chair all evening and rose from it at ten.', 'The doctor was at Sir Edmund’s left hand from soup to death.', 'Lady Constance sat at the foot of her own table.', 'Finch was in the pantry and heard the hall door shut, and did not see who shut it.', 'One chair at that table was empty for four minutes, and Finch will swear to which.'],
    sol: { edm: 'p1', crane: 'p2', doc: 'p3', lady: 'p4', finch: 'p5', viv: 'p6' },
    done: 'One empty chair, four minutes, and a trunk call to Harrogate that lasted three of them.',
    gives: 'shawl',
  },
  p30: {
    ch: 9, stars: 4, type: 'order', name: 'The True Evening',
    intro: 'Set the whole of it out as the exchange would have written it, in true time, from the laying of the glasses to the last breath.',
    hint: 'Every clock time you were given is twenty minutes late. Ten past six is where it begins and nine forty-eight is where it ends.',
    items: [['e5', '9.20 — a trunk call to Ashcroft House, Harrogate. Three minutes.'],
      ['e1', '6.10 — Finch lays the table and sets out eight glasses'],
      ['e7', '9.48 — Sir Edmund Ashworth is dead'],
      ['e3', '7.40 — dinner is announced'],
      ['e2', '6.10 to 6.30 — Finch in the cellar; the dining room empty'],
      ['e6', '9.40 — Mr Crane rises to propose his partner’s health'],
      ['e4', '9.18 — one chair leaves the table for a shawl']],
    sol: ['e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'],
    done: 'Two windows in the whole evening, and the same person standing in both of them: twenty minutes at six, and four minutes at nine.',
    gives: 'winding',
  },
  p31: {
    ch: 9, stars: 3, type: 'code', name: 'What She Said at the Door', len: 20,
    intro: 'Nell met her coming out of that room with Finch’s port coming up the stair behind her, and she laughed and gave a reason. Three words. Write them as Nell heard them.',
    hint: 'Nell’s own answer: "There’s eight of them and she can count." Three words beginning with C.',
    answer: 'COUNTING THE GLASSES', loose: true,
    done: '"Counting the glasses." There were eight of them, and she needed one, and she had just finished with it.',
  },

  /* ---------------- CHAPTER 10 ---------------- */
  p32: {
    ch: 10, stars: 5, type: 'cipher', name: 'The Telegram', shift: 5,
    intro: 'Pushed into the toe of a boot and crumpled small. The counter clerk at Harrogate sends private matters in the five-letter shift, as the Post Office has told them not to. Read what she was sent on Thursday.',
    hint: 'Move each letter five back: W becomes R, J becomes E, F becomes A.',
    text: 'WTTR JSLFLJI RTSIFD', answer: 'ROOM ENGAGED MONDAY',
    done: 'Room engaged Monday. Four days’ notice, in writing, of the end of her life — and they asked her to kindly advise the hour of her arrival.',
  },
  p33: {
    ch: 10, stars: 5, type: 'code', name: 'The Four Minutes', digits: true, len: 4,
    intro: 'Finch swears she left the table at twenty-two minutes to ten and was gone four minutes, and Finch read that off the clock in the hall. Give the true minute she rose from her chair, in four figures — the minute the Coroner will want.',
    hint: 'Twenty-two minutes to ten on that face is twenty minutes earlier in fact. Write it as 0000.',
    answer: '0918',
    done: '9.18, and the exchange put the call through at 9.20, and she was back in her chair by 9.22. Four minutes, and three of them spent asking a stranger in Harrogate what hour she should like to arrive.',
  },
  p34: {
    ch: 10, stars: 5, type: 'grid', name: 'The Last Elimination',
    intro: 'Eight people and four questions. Only one of them answers all four the wrong way. Place each of them against the single thing that clears them — or does not.',
    hint: 'Seven of these eight can be cleared by one fact apiece. The eighth column has one name in it and you have known whose for some time.',
    rows: [['lady', 'Lady Constance'], ['rup', 'Rupert'], ['crane', 'Mr Crane'], ['doc', 'Dr Peveril'], ['finch', 'Mr Finch'], ['nell', 'Nell'], ['hale', 'Joseph Hale'], ['viv', 'Vivienne']],
    cols: [['q1', 'Was promised thirty days and his word'], ['q2', 'Loses everything by the death'], ['q3', 'Was asleep in the cellar from half past eight'], ['q4', 'Was never told anything at all'], ['q5', 'Signed nothing, and said nothing'], ['q6', 'Was nine hundred pounds in credit that week'], ['q7', 'Wound the clock, and went grey when he learned it was wrong'], ['q8', 'Cleared by nothing whatever']],
    clues: ['A thief with thirty days of grace does not murder the man who granted them.', 'The doctor’s annuity, his trust and his whole hiding place die with Sir Edmund.', 'Hale never got past the kitchen door and the beer did the rest.', 'Nobody below stairs is told anything in this house, which is usual.', 'Lady Constance sat in the room while it was signed and did not sign it.', 'Rupert was, for the first and only week of his life, in credit with his father.', 'Finch set his own watch by a clock somebody else had moved.', 'One person in this house is cleared by nothing whatever.'],
    sol: { crane: 'q1', doc: 'q2', hale: 'q3', nell: 'q4', lady: 'q5', rup: 'q6', finch: 'q7', viv: 'q8' },
    done: 'Seven people cleared by one fact apiece, and an eighth cleared by nothing whatever.',
  },
  p36: {
    ch: 10, stars: 5, type: 'match', name: 'The Week',
    intro: 'Five days, and every one of them is in your notebook somewhere. Set each day against what was done in it.',
    hint: 'Monday is the two signatures. Wednesday is the only honest piece of gardening in the week. Friday is the clock.',
    left: [['d1', 'Monday the 9th'], ['d2', 'Tuesday the 10th'], ['d3', 'Wednesday the 11th'], ['d4', 'Thursday the 12th'], ['d5', 'Friday the 13th']],
    right: [['x1', 'Two papers signed in the study: a will, and an order for a reception'],
      ['x2', 'Told between the soup and the mutton that she would be going to Harrogate for a rest'],
      ['x3', 'One root lifted for the Leeds herbarium, dated, pressed and entered in the notebook'],
      ['x4', 'A solicitor writes that there is nothing to be done by law — and a telegram engages a room'],
      ['x5', 'An hour at the brass dish, a cup of tea left to go cold, and a minute hand carried forward']],
    sol: { d1: 'x1', d2: 'x2', d3: 'x3', d4: 'x4', d5: 'x5' },
    done: 'Four days between the signing and the toast, and she spent every one of them being told, in writing and to her face, that there was nothing whatever she could do.',
  },
  p35: {
    ch: 10, stars: 5, type: 'order', name: 'Her Twenty Minutes',
    intro: 'Six-ten to six-thirty, true time, in the room with the sheet in it. Set out what was done in those twenty minutes, in the order the evidence gives it.',
    hint: 'She has to get in before Finch is down the stair and out before he is back up it. The glass is the fifth thing, not the first.',
    items: [['g6', 'Out at the dining-room door, into Nell and the port'],
      ['g2', 'In from the library end, behind the dining-room wall'],
      ['g4', 'Eight glasses on the cloth, and one of them at the head'],
      ['g1', 'The hall clock opened, and the minute hand carried forward twenty minutes'],
      ['g7', '"Counting the glasses," — and a laugh, and up the stair to dress'],
      ['g3', 'Finch’s step going down to the cellar for the port'],
      ['g5', 'One glass handled, and put back among the other seven']],
    sol: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6', 'g7'],
    done: 'Twenty minutes at six o’clock and four minutes at nine, and the twenty minutes on the clock face that made both of them invisible.',
    gives: 'confess',
  },
};

function rangeSpots(n, step, x0, w, h) {
  return Array.from({ length: n }, (_, i) => ({ x: x0 + i * step - w / 2, y: 30, w, h }));
}

const CH_PUZZLES = (() => {
  const by = {};
  for (const [id, p] of Object.entries(PUZZLES)) (by[p.ch] ||= []).push(id);
  return by;
})();
