import type { ChapterId, QuizQuestion } from '../types/chemistry';

type Rng = () => number;

function pickRandom<T>(arr: readonly T[], rng: Rng): T {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle<T>(arr: readonly T[], rng: Rng): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildUniqueOptions(
  correct: string,
  candidates: string[],
  fallbackPool: string[],
  rng: Rng
): { options: [string, string, string, string]; correctIndex: number } {
  const seen = new Set<string>([correct]);
  const distractors: string[] = [];

  for (const item of [...candidates, ...fallbackPool]) {
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    distractors.push(trimmed);
    if (distractors.length === 3) break;
  }

  let padIdx = 1;
  while (distractors.length < 3) {
    const pad = `${correct} (বিকল্প ${padIdx++})`;
    if (!seen.has(pad)) {
      seen.add(pad);
      distractors.push(pad);
    }
  }

  const mixed = shuffle([correct, ...distractors], rng);
  const correctIndex = mixed.indexOf(correct);
  return {
    options: [mixed[0], mixed[1], mixed[2], mixed[3]],
    correctIndex,
  };
}

function toSup(n: number): string {
  const map: Record<string, string> = {
    '-': '⁻',
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
  };
  return String(n)
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

let dynamicCounter = 0;

function nextId(typeId: string): string {
  dynamicCounter += 1;
  return `dyn-${typeId}-${Date.now().toString(36)}-${dynamicCounter}`;
}

// =========================================================================
// CH1-T1: Boyle, Charles & Combined Gas Law (Calculator-Free)
// =========================================================================
function genCh1T1(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 3);

  if (mode === 0) {
    // Charles's Law with mental-math friendly Kelvin ratios & Celsius trap
    const scenarios = [
      { c1: 27, t1: 300, c2: 7, t2: 280, v1: 300, v2: 280 },
      { c1: 27, t1: 300, c2: 7, t2: 280, v1: 600, v2: 560 },
      { c1: 27, t1: 300, c2: 127, t2: 400, v1: 300, v2: 400 },
      { c1: 27, t1: 300, c2: 127, t2: 400, v1: 600, v2: 800 },
      { c1: 27, t1: 300, c2: 177, t2: 450, v1: 400, v2: 600 },
      { c1: 27, t1: 300, c2: 327, t2: 600, v1: 300, v2: 600 },
      { c1: 7, t1: 280, c2: 77, t2: 350, v1: 400, v2: 500 },
      { c1: 7, t1: 280, c2: 77, t2: 350, v1: 280, v2: 350 },
      { c1: 127, t1: 400, c2: 27, t2: 300, v1: 400, v2: 300 },
      { c1: 177, t1: 450, c2: 27, t2: 300, v1: 600, v2: 400 },
    ];
    const s = pickRandom(scenarios, rng);
    const celsiusTrap = Math.round((s.v1 * s.c2) / s.c1);
    const inverseTrap = Math.round((s.v1 * s.t1) / s.t2);
    const correct = `${s.v2} mL`;

    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [`${celsiusTrap} mL`, `${inverseTrap} mL`, `${s.v2 + 100} mL`, `${Math.max(50, s.v2 - 80)} mL`],
      ['250 mL', '500 mL', '750 mL', '900 mL'],
      rng
    );

    return {
      id: nextId('ch1-t1'),
      typeId: 'ch1-t1',
      chapterId: 'ch1',
      question: `স্থির চাপে ${s.c1}°C তাপমাত্রায় কোনো গ্যাসের আয়তন ${s.v1} mL। তাপমাত্রা পরিবর্তন করে ${s.c2}°C করলে গ্যাসটির নতুন আয়তন কত হবে?`,
      options,
      correctIndex,
      explanation: `কেলভিন রূপান্তর: T₁ = ${s.c1} + 273 = ${s.t1} K এবং T₂ = ${s.c2} + 273 = ${s.t2} K। চার্লসের সূত্র V₂ = V₁ × (T₂/T₁) = ${s.v1} × (${s.t2}/${s.t1}) = ${s.v2} mL।`,
      shortcutTrick: `ফাঁদ এড়াও: °C সরাসরি ভাগ করলে ${celsiusTrap} mL আসত (ভুল)! সর্বদা +273 করে K বানাও।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    // Boyle's Law P1V1 = P2V2
    const pairs = [
      { p1: 2, v1: 300, p2: 3, v2: 200 },
      { p1: 4, v1: 250, p2: 2, v2: 500 },
      { p1: 3, v1: 400, p2: 6, v2: 200 },
      { p1: 1.5, v1: 400, p2: 3, v2: 200 },
      { p1: 2, v1: 600, p2: 4, v2: 300 },
      { p1: 5, v1: 200, p2: 2.5, v2: 400 },
      { p1: 1, v1: 760, p2: 2, v2: 380 },
    ];
    const s = pickRandom(pairs, rng);
    const correct = `${s.v2} mL`;
    const wrongDirect = Math.round((s.v1 * s.p2) / s.p1);
    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [`${wrongDirect} mL`, `${s.v2 * 2} mL`, `${Math.round(s.v2 / 2)} mL`, `${s.v2 + 150} mL`],
      ['150 mL', '350 mL', '450 mL', '600 mL'],
      rng
    );

    return {
      id: nextId('ch1-t1'),
      typeId: 'ch1-t1',
      chapterId: 'ch1',
      question: `স্থির তাপমাত্রায় ${s.p1} atm চাপে একটি গ্যাসের আয়তন ${s.v1} mL। চাপ পরিবর্তন করে ${s.p2} atm করলে আয়তন কত হবে?`,
      options,
      correctIndex,
      explanation: `বয়েলের সূত্র P₁V₁ = P₂V₂ ⇒ V₂ = (${s.p1} × ${s.v1}) / ${s.p2} = ${s.v2} mL।`,
      shortcutTrick: `চাপ ও আয়তন ব্যস্তানুপাতিক: P₁V₁ = P₂V₂।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // Volume doubling / tripling temperature in °C
  const startTemps = [
    { c1: 27, t1: 300, mult: 2, c2: 327, t2: 600 },
    { c1: 7, t1: 280, mult: 2, c2: 287, t2: 560 },
    { c1: 127, t1: 400, mult: 2, c2: 527, t2: 800 },
    { c1: 0, t1: 273, mult: 2, c2: 273, t2: 546 },
    { c1: 27, t1: 300, mult: 3, c2: 627, t2: 900 },
  ];
  const s = pickRandom(startTemps, rng);
  const multWord = s.mult === 2 ? 'দ্বিগুণ' : 'তিনগুণ';
  const correct = `${s.c2}°C`;
  const { options, correctIndex } = buildUniqueOptions(
    correct,
    [`${s.c1 * s.mult}°C`, `${s.t2}°C`, `${s.c2 - 100}°C`, `${s.c2 + 273}°C`],
    ['54°C', '273°C', '400°C', '600°C'],
    rng
  );

  return {
    id: nextId('ch1-t1'),
    typeId: 'ch1-t1',
    chapterId: 'ch1',
    question: `স্থির চাপে ${s.c1}°C তাপমাত্রার একটি গ্যাসকে কত ডিগ্রি সেলসিয়াস তাপমাত্রায় উত্তপ্ত করলে এর আয়তন ${multWord} হবে?`,
    options,
    correctIndex,
    explanation: `T₁ = ${s.c1} + 273 = ${s.t1} K। আয়তন ${multWord} হলে T₂ = ${s.mult} × ${s.t1} = ${s.t2} K = (${s.t2} − 273)°C = ${s.c2}°C।`,
    shortcutTrick: `আগে K-তে নিয়ে ${s.mult} গুণ করো (${s.t2} K), তারপর 273 বিয়োগ করে °C বানাও (${s.c2}°C)।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH1-T2: Graham's Diffusion, Dalton's Partial Pressure & RMS Ratio
// =========================================================================
function genCh1T2(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 3);

  const squarePairs = [
    { g1: 'H₂', m1: 2, g2: 'O₂', m2: 32, root: 4 },
    { g1: 'He', m1: 4, g2: 'CH₄', m2: 16, root: 2 },
    { g1: 'CH₄', m1: 16, g2: 'SO₂', m2: 64, root: 2 },
    { g1: 'He', m1: 4, g2: 'SO₂', m2: 64, root: 4 },
    { g1: 'N₂', m1: 28, g2: 'CO', m2: 28, root: 1 },
    { g1: 'CO₂', m1: 44, g2: 'N₂O', m2: 44, root: 1 },
  ];

  if (mode === 0) {
    const p = pickRandom(squarePairs, rng);
    const reverse = rng() > 0.5 && p.root !== 1;
    const first = reverse ? p.g2 : p.g1;
    const second = reverse ? p.g1 : p.g2;
    const correct = p.root === 1 ? '1 : 1' : reverse ? `1 : ${p.root}` : `${p.root} : 1`;
    const askRms = rng() > 0.5;
    const quantity = askRms ? 'RMS বেগের অনুপাত' : 'ব্যাপন হারের অনুপাত';

    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [
        reverse ? `${p.root} : 1` : `1 : ${p.root}`,
        `${p.root * p.root} : 1`,
        `1 : ${p.root * p.root}`,
        '2 : 1',
        '4 : 1',
        '1 : 2',
      ],
      ['8 : 1', '1 : 8', '3 : 1'],
      rng
    );

    return {
      id: nextId('ch1-t2'),
      typeId: 'ch1-t2',
      chapterId: 'ch1',
      question: `একই তাপমাত্রা ও চাপে ${first} এবং ${second} গ্যাসের ${quantity} কত হবে?`,
      options,
      correctIndex,
      explanation: `M(${p.g1}) = ${p.m1}, M(${p.g2}) = ${p.m2}। অনুপাত = √(M₂/M₁) = √(${reverse ? p.m1 : p.m2}/${reverse ? p.m2 : p.m1}) = ${correct}।`,
      shortcutTrick: `হালকা গ্যাসের ব্যাপন হার ও RMS বেগ বেশি: √(M₂/M₁) = ${correct}।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    // Diffusion time problem (only pairs with root > 1)
    const p = pickRandom(squarePairs.filter((x) => x.root > 1), rng);
    const t1 = pickRandom([4, 5, 6, 8, 10], rng);
    const t2 = t1 * p.root;
    const correct = `${t2} সেকেন্ড`;

    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [
        `${t1 / p.root} সেকেন্ড`,
        `${t1 * p.root * p.root} সেকেন্ড`,
        `${t2 + t1} সেকেন্ড`,
        `${t2 / 2} সেকেন্ড`,
      ],
      ['12 সেকেন্ড', '24 সেকেন্ড', '40 সেকেন্ড'],
      rng
    );

    return {
      id: nextId('ch1-t2'),
      typeId: 'ch1-t2',
      chapterId: 'ch1',
      question: `নির্দিষ্ট ছিদ্র দিয়ে সম-আয়তনের ${p.g1} গ্যাস ব্যাপিত হতে ${t1} সেকেন্ড লাগলে ${p.g2} গ্যাস ব্যাপিত হতে কত সেকেন্ড লাগবে?`,
      options,
      correctIndex,
      explanation: `ব্যাপন সময় t ∝ √M ⇒ t(${p.g2})/t(${p.g1}) = √(${p.m2}/${p.m1}) = ${p.root} ⇒ t(${p.g2}) = ${t1} × ${p.root} = ${t2} সেকেন্ড।`,
      shortcutTrick: `ভারী গ্যাসের সময় বেশি লাগে: t₂ = t₁ × √(M₂/M₁) = ${t1} × ${p.root} = ${t2} s।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // Dalton's Partial Pressure
  const daltonCases = [
    { g1: 'He', n1: 1, g2: 'N₂', n2: 3, pTotal: 8, target: 1 },
    { g1: 'CH₄', n1: 2, g2: 'O₂', n2: 3, pTotal: 10, target: 1 },
    { g1: 'H₂', n1: 1, g2: 'CO₂', n2: 4, pTotal: 15, target: 1 },
    { g1: 'N₂', n1: 3, g2: 'O₂', n2: 1, pTotal: 12, target: 1 },
    { g1: 'He', n1: 2, g2: 'Ar', n2: 2, pTotal: 6, target: 1 },
    { g1: 'CH₄', n1: 1, g2: 'N₂', n2: 2, pTotal: 9, target: 2 },
  ];
  const d = pickRandom(daltonCases, rng);
  const nTotal = d.n1 + d.n2;
  const targetGas = d.target === 1 ? d.g1 : d.g2;
  const targetN = d.target === 1 ? d.n1 : d.n2;
  const pAns = (targetN * d.pTotal) / nTotal;
  const correct = `${pAns} atm`;

  const { options, correctIndex } = buildUniqueOptions(
    correct,
    [`${d.pTotal - pAns} atm`, `${pAns * 2} atm`, `${d.pTotal / 2} atm`, `${pAns + 1} atm`],
    ['1 atm', '2 atm', '5 atm', '7 atm'],
    rng
  );

  return {
    id: nextId('ch1-t2'),
    typeId: 'ch1-t2',
    chapterId: 'ch1',
    question: `একটি আবদ্ধ পাত্রে ${d.n1} mol ${d.g1} এবং ${d.n2} mol ${d.g2} গ্যাসের মিশ্রণের মোট চাপ ${d.pTotal} atm হলে, ${targetGas} গ্যাসের আংশিক চাপ কত?`,
    options,
    correctIndex,
    explanation: `মোট মোল = ${d.n1} + ${d.n2} = ${nTotal} mol। ${targetGas}-এর মোল ভগ্নাংশ X = ${targetN}/${nTotal}। অতএব আংশিক চাপ P = (${targetN}/${nTotal}) × ${d.pTotal} = ${pAns} atm।`,
    shortcutTrick: `Pᵢ = (নিজের মোল / মোট মোল) × মোট চাপ = (${targetN}/${nTotal}) × ${d.pTotal} = ${pAns} atm।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH1-T3: Acid-Base Theories & Conjugate Pairs
// =========================================================================
function genCh1T3(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 3);

  const pairs = [
    { acid: 'H₂SO₄', base: 'HSO₄⁻', trap: 'SO₄²⁻' },
    { acid: 'HSO₄⁻', base: 'SO₄²⁻', trap: 'H₂SO₄' },
    { acid: 'H₂CO₃', base: 'HCO₃⁻', trap: 'CO₃²⁻' },
    { acid: 'HCO₃⁻', base: 'CO₃²⁻', trap: 'H₂CO₃' },
    { acid: 'H₃PO₄', base: 'H₂PO₄⁻', trap: 'PO₄³⁻' },
    { acid: 'H₂PO₄⁻', base: 'HPO₄²⁻', trap: 'H₃PO₄' },
    { acid: 'NH₄⁺', base: 'NH₃', trap: 'NH₂⁻' },
    { acid: 'NH₃', base: 'NH₂⁻', trap: 'NH₄⁺' },
    { acid: 'H₃O⁺', base: 'H₂O', trap: 'OH⁻' },
    { acid: 'H₂O', base: 'OH⁻', trap: 'H₃O⁺' },
    { acid: 'H₂S', base: 'HS⁻', trap: 'S²⁻' },
    { acid: 'CH₃COOH', base: 'CH₃COO⁻', trap: 'CH₃COOH₂⁺' },
  ];

  if (mode === 0) {
    const item = pickRandom(pairs, rng);
    const { options, correctIndex } = buildUniqueOptions(
      item.base,
      [item.trap, item.acid, 'OH⁻', 'H₃O⁺'],
      ['SO₄²⁻', 'CO₃²⁻', 'NH₄⁺', 'Cl⁻'],
      rng
    );
    return {
      id: nextId('ch1-t3'),
      typeId: 'ch1-t3',
      chapterId: 'ch1',
      question: `ব্রনস্টেড-লাউরি মতবাদ অনুসারে ${item.acid}-এর অনুবন্ধী ক্ষার (Conjugate Base) কোনটি?`,
      options,
      correctIndex,
      explanation: `যেকোনো প্রজাতি থেকে ঠিক ১টি প্রোটন (H⁺) অপসারণ করলে তার অনুবন্ধী ক্ষার পাওয়া যায়: ${item.acid} − H⁺ → ${item.base}।`,
      shortcutTrick: `অনুবন্ধী ক্ষার বের করতে (− H⁺) করো: ${item.acid} → ${item.base}।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    const item = pickRandom(pairs, rng);
    const { options, correctIndex } = buildUniqueOptions(
      item.acid,
      [item.trap, item.base, 'H₃O⁺', 'OH⁻'],
      ['H₂SO₄', 'H₂CO₃', 'NH₄⁺', 'HCl'],
      rng
    );
    return {
      id: nextId('ch1-t3'),
      typeId: 'ch1-t3',
      chapterId: 'ch1',
      question: `${item.base}-এর অনুবন্ধী অ্যাসিড (Conjugate Acid) নিচের কোনটি?`,
      options,
      correctIndex,
      explanation: `যেকোনো প্রজাতির সাথে ১টি প্রোটন (H⁺) যোগ করলে তার অনুবন্ধী অ্যাসিড পাওয়া যায়: ${item.base} + H⁺ → ${item.acid}।`,
      shortcutTrick: `অনুবন্ধী অ্যাসিড বের করতে (+ H⁺) করো: ${item.base} → ${item.acid}।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // Lewis acid vs Lewis base
  const lewisAcids = ['BF₃', 'AlCl₃', 'FeCl₃', 'BeCl₂', 'SO₃', 'CO₂', 'Cu²⁺', 'Ag⁺'];
  const lewisBases = ['NH₃', 'H₂O', 'OH⁻', 'CN⁻', 'Cl⁻', 'R-OH', 'CO'];
  const askAcid = rng() > 0.5;

  if (askAcid) {
    const ans = pickRandom(lewisAcids, rng);
    const distractors = shuffle(lewisBases, rng).slice(0, 3);
    const { options, correctIndex } = buildUniqueOptions(ans, distractors, ['NH₃', 'H₂O', 'CN⁻'], rng);
    return {
      id: nextId('ch1-t3'),
      typeId: 'ch1-t3',
      chapterId: 'ch1',
      question: 'নিচের কোনটি লুইস অ্যাসিড (মুক্তজোড় ইলেকট্রন গ্রহীতা)?',
      options,
      correctIndex,
      explanation: `${ans} ইলেকট্রন ঘাটতিসম্পন্ন বা ক্যাটায়ন হওয়ায় মুক্তজোড় ইলেকট্রন গ্রহণ করে লুইস অ্যাসিড হিসেবে কাজ করে। বাকিগুলো মুক্তজোড় দাতা (লুইস ক্ষার)।`,
      shortcutTrick: `অষ্টক অপূর্ণ / ক্যাটায়ন (${ans}) = লুইস অ্যাসিড।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  const ans = pickRandom(lewisBases, rng);
  const distractors = shuffle(lewisAcids, rng).slice(0, 3);
  const { options, correctIndex } = buildUniqueOptions(ans, distractors, ['BF₃', 'AlCl₃', 'FeCl₃'], rng);
  return {
    id: nextId('ch1-t3'),
    typeId: 'ch1-t3',
    chapterId: 'ch1',
    question: 'নিচের কোনটি লুইস ক্ষার (মুক্তজোড় ইলেকট্রন দাতা)?',
    options,
    correctIndex,
    explanation: `${ans}-এর মুক্তজোড় ইলেকট্রন আছে যা দান করে সন্নিবেশ বন্ধন গড়তে পারে, তাই এটি লুইস ক্ষার।`,
    shortcutTrick: `মুক্তজোড় দাতা / অ্যানায়ন (${ans}) = লুইস ক্ষার।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH2-T1: Quantum Numbers, Orbital Count & (n+l) Energy
// =========================================================================
function genCh2T1(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 3);

  if (mode === 0) {
    // Which quantum set is impossible?
    const validSets = [
      'n = 2, l = 1, m = -1, s = +½',
      'n = 3, l = 2, m = -2, s = -½',
      'n = 3, l = 1, m = 0, s = +½',
      'n = 4, l = 3, m = +2, s = -½',
      'n = 4, l = 0, m = 0, s = +½',
      'n = 2, l = 0, m = 0, s = -½',
      'n = 3, l = 2, m = +1, s = +½',
    ];
    const invalidSets = [
      { text: 'n = 2, l = 2, m = 0, s = +½', reason: 'l কখনোই n-এর সমান (l = n = 2) হতে পারে না।' },
      { text: 'n = 3, l = 3, m = -1, s = -½', reason: 'n = 3 হলে l সর্বোচ্চ 2 হতে পারে (3f অসম্ভব)।' },
      { text: 'n = 3, l = 1, m = +2, s = +½', reason: 'l = 1 হলে |m| ≤ 1 হতে হবে, তাই m = +2 অসম্ভব।' },
      { text: 'n = 2, l = 0, m = -1, s = +½', reason: 'l = 0 (s-অরবিটাল) হলে m কেবল 0 হতে পারে।' },
      { text: 'n = 4, l = 2, m = -3, s = -½', reason: 'l = 2 হলে m কেবল -2 থেকে +2 পর্যন্ত হতে পারে।' },
      { text: 'n = 3, l = 2, m = 0, s = +1', reason: 'স্পিন কোয়ান্টাম সংখ্যা s কেবল +½ বা -½ হতে পারে।' },
      { text: 'n = 1, l = 1, m = 0, s = -½', reason: 'n = 1 হলে l কেবল 0 হতে পারে (1p অসম্ভব)।' },
    ];
    const bad = pickRandom(invalidSets, rng);
    const goods = shuffle(validSets, rng).slice(0, 3);
    const { options, correctIndex } = buildUniqueOptions(bad.text, goods, validSets, rng);

    return {
      id: nextId('ch2-t1'),
      typeId: 'ch2-t1',
      chapterId: 'ch2',
      question: 'একটি ইলেকট্রনের জন্য নিচের কোন কোয়ান্টাম সংখ্যার সেটটি অসম্ভব?',
      options,
      correctIndex,
      explanation: `${bad.text} সেটটি অবৈধ, কারণ ${bad.reason}`,
      shortcutTrick: `৩-চেক নিয়ম: (১) l < n, (২) |m| ≤ l, (৩) s = ±½।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    // Orbital / Electron count for n or l
    const nVal = pickRandom([2, 3, 4, 5], rng);
    const askOrbital = rng() > 0.5;
    const ansNum = askOrbital ? nVal * nVal : 2 * nVal * nVal;
    const correct = `${ansNum}টি`;
    const otherNum = askOrbital ? 2 * nVal * nVal : nVal * nVal;

    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [`${otherNum}টি`, `${nVal * 2}টি`, `${ansNum + nVal}টি`, `${Math.max(1, ansNum - 2)}টি`],
      ['4টি', '8টি', '9টি', '16টি', '18টি', '32টি'],
      rng
    );

    return {
      id: nextId('ch2-t1'),
      typeId: 'ch2-t1',
      chapterId: 'ch2',
      question: askOrbital
        ? `প্রধান শক্তিস্তর n = ${nVal}-এ মোট অরবিটাল সংখ্যা কতটি?`
        : `প্রধান শক্তিস্তর n = ${nVal}-এ সর্বোচ্চ কতটি ইলেকট্রন থাকতে পারে?`,
      options,
      correctIndex,
      explanation: askOrbital
        ? `n-তম শক্তিস্তরে মোট অরবিটাল = n² = ${nVal}² = ${ansNum}টি।`
        : `n-তম শক্তিস্তরে সর্বোচ্চ ইলেকট্রন = 2n² = 2 × ${nVal}² = ${ansNum}টি।`,
      shortcutTrick: `অরবিটাল = n² (${nVal * nVal}), ইলেকট্রন = 2n² (${2 * nVal * nVal})।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // (n+l) energy comparison
  const orbitals = [
    { name: '3p', n: 3, l: 1 },
    { name: '4s', n: 4, l: 0 },
    { name: '3d', n: 3, l: 2 },
    { name: '4p', n: 4, l: 1 },
    { name: '5s', n: 5, l: 0 },
    { name: '4d', n: 4, l: 2 },
    { name: '5p', n: 5, l: 1 },
    { name: '6s', n: 6, l: 0 },
    { name: '4f', n: 4, l: 3 },
  ];
  const subset = shuffle(orbitals, rng).slice(0, 4);
  const askHighest = rng() > 0.5;
  const sorted = [...subset].sort((a, b) => (a.n + a.l) - (b.n + b.l) || a.n - b.n);
  const target = askHighest ? sorted[sorted.length - 1] : sorted[0];

  const { options, correctIndex } = buildUniqueOptions(
    target.name,
    subset.filter((o) => o.name !== target.name).map((o) => o.name),
    ['3s', '3p', '4s', '4d'],
    rng
  );

  return {
    id: nextId('ch2-t1'),
    typeId: 'ch2-t1',
    chapterId: 'ch2',
    question: askHighest
      ? 'নিচের কোন অরবিটালটির শক্তি সবচেয়ে বেশি?'
      : 'আউফবাউ নীতি অনুসারে নিচের কোন অরবিটালটিতে ইলেকট্রন সবার আগে প্রবেশ করবে (শক্তি সবচেয়ে কম)?',
    options,
    correctIndex,
    explanation: `অরবিটালগুলোর (n+l) মান: ${subset.map((o) => `${o.name} = ${o.n}+${o.l} = ${o.n + o.l}`).join(', ')}। (n+l) সমান হলে যার n ছোট তার শক্তি কম। তাই উত্তর ${target.name}।`,
    shortcutTrick: `(n+l) কম → শক্তি কম; সমান হলে কম n → কম শক্তি।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH2-T2: Nuclide Particle Count & Isotope / Isobar / Isotone
// =========================================================================
function genCh2T2(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 2);

  if (mode === 0) {
    const nuclides = [
      { sym: '²³₁₁Na⁺', p: 11, n: 12, e: 10 },
      { sym: '²⁴₁₂Mg²⁺', p: 12, n: 12, e: 10 },
      { sym: '²⁷₁₃Al³⁺', p: 13, n: 14, e: 10 },
      { sym: '³⁵₁₇Cl⁻', p: 17, n: 18, e: 18 },
      { sym: '³²₁₆S²⁻', p: 16, n: 16, e: 18 },
      { sym: '³⁹₁₉K⁺', p: 19, n: 20, e: 18 },
      { sym: '⁴⁰₂₀Ca²⁺', p: 20, n: 20, e: 18 },
      { sym: '⁵⁶₂₆Fe³⁺', p: 26, n: 30, e: 23 },
      { sym: '¹⁶₈O²⁻', p: 8, n: 8, e: 10 },
    ];
    const item = pickRandom(nuclides, rng);
    const askWhat = pickRandom(['নিউট্রন', 'ইলেকট্রন'] as const, rng);
    const ans = askWhat === 'নিউট্রন' ? item.n : item.e;
    const correct = `${ans}টি`;

    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [`${item.p}টি`, `${item.p + item.n}টি`, `${ans + 2}টি`, `${Math.max(1, ans - 2)}টি`, `${item.n}টি`, `${item.e}টি`],
      ['10টি', '14টি', '18টি', '20টি'],
      rng
    );

    return {
      id: nextId('ch2-t2'),
      typeId: 'ch2-t2',
      chapterId: 'ch2',
      question: `${item.sym} আয়নটিতে ${askWhat} সংখ্যা কতটি?`,
      options,
      correctIndex,
      explanation: askWhat === 'নিউট্রন'
        ? `নিউট্রন N = ভরসংখ্যা (A) − প্রোটন (Z) = ${item.p + item.n} − ${item.p} = ${item.n}টি।`
        : `প্রোটন Z = ${item.p}। চার্জ হিসাব করে মোট ইলেকট্রন = ${item.e}টি (ক্যাটায়নে বাদ, অ্যানায়নে যোগ)।`,
      shortcutTrick: `N = A − Z; ধনাত্মক চার্জে e⁻ কমে, ঋণাত্মক চার্জে e⁻ বাড়ে।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  const pairBank = [
    { pair: '¹²₆C ও ¹⁴₆C', kind: 'আইসোটোপ', detail: 'উভয়ের প্রোটন সংখ্যা Z = 6 সমান।' },
    { pair: '¹₁H ও ³₁H', kind: 'আইসোটোপ', detail: 'উভয়ের প্রোটন সংখ্যা Z = 1 সমান।' },
    { pair: '³⁵₁₇Cl ও ³⁷₁₇Cl', kind: 'আইসোটোপ', detail: 'উভয়ের প্রোটন সংখ্যা Z = 17 সমান।' },
    { pair: '⁶⁴₂₉Cu ও ⁶⁴₃₀Zn', kind: 'আইসোবার', detail: 'উভয়ের ভরসংখ্যা A = 64 সমান।' },
    { pair: '⁴⁰₁₈Ar ও ⁴⁰₂₀Ca', kind: 'আইসোবার', detail: 'উভয়ের ভরসংখ্যা A = 40 সমান।' },
    { pair: '¹⁴₆C ও ¹⁴₇N', kind: 'আইসোবার', detail: 'উভয়ের ভরসংখ্যা A = 14 সমান।' },
    { pair: '³⁰₁₄Si ও ³¹₁₅P', kind: 'আইসোটোন', detail: 'উভয়ের নিউট্রন সংখ্যা (A − Z) = 16 সমান।' },
    { pair: '³¹₁₅P ও ³²₁₆S', kind: 'আইসোটোন', detail: 'উভয়ের নিউট্রন সংখ্যা (A − Z) = 16 সমান।' },
    { pair: '¹⁴₆C ও ¹⁶₈O', kind: 'আইসোটোন', detail: 'উভয়ের নিউট্রন সংখ্যা (14−6 = 8 এবং 16−8 = 8) সমান।' },
    { pair: 'Na⁺ ও F⁻', kind: 'আইসোইলেকট্রনিক', detail: 'উভয়ের মোট ইলেকট্রন সংখ্যা 10টি সমান।' },
    { pair: 'Mg²⁺ ও Ne', kind: 'আইসোইলেকট্রনিক', detail: 'উভয়ের মোট ইলেকট্রন সংখ্যা 10টি সমান।' },
  ];

  const chosen = pickRandom(pairBank, rng);
  const { options, correctIndex } = buildUniqueOptions(
    chosen.kind,
    ['আইসোটোপ', 'আইসোবার', 'আইসোটোন', 'আইসোইলেকট্রনিক'],
    ['আইসোমার'],
    rng
  );

  return {
    id: nextId('ch2-t2'),
    typeId: 'ch2-t2',
    chapterId: 'ch2',
    question: `${chosen.pair} জোড়াটি পরস্পরের কী?`,
    options,
    correctIndex,
    explanation: `${chosen.detail} তাই এরা পরস্পরের ${chosen.kind}।`,
    shortcutTrick: `টোপ = প্রোটন সমান, বার = ভর সমান, টোন = নিউট্রন সমান, ইলেকট্রনিক = ইলেকট্রন সমান।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH2-T4: Solubility (S) <-> Ksp Calculator-Free Math
// =========================================================================
function genCh2T4(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 2);

  if (mode === 0) {
    // S -> Ksp
    const salts = [
      { formula: 'AgCl', type: 'AB', coef: 1, power: 2 },
      { formula: 'BaSO₄', type: 'AB', coef: 1, power: 2 },
      { formula: 'CaF₂', type: 'AB₂', coef: 4, power: 3 },
      { formula: 'PbCl₂', type: 'AB₂', coef: 4, power: 3 },
      { formula: 'Ag₂CrO₄', type: 'A₂B', coef: 4, power: 3 },
      { formula: 'Al(OH)₃', type: 'AB₃', coef: 27, power: 4 },
      { formula: 'Fe(OH)₃', type: 'AB₃', coef: 27, power: 4 },
      { formula: 'Ca₃(PO₄)₂', type: 'A₃B₂', coef: 108, power: 5 },
    ];
    const salt = pickRandom(salts, rng);
    const exp = pickRandom([3, 4, 5], rng);
    const kExp = exp * salt.power;
    const correct = salt.coef === 1 ? `1 × 10${toSup(-kExp)}` : `${salt.coef} × 10${toSup(-kExp)}`;

    const wrongCoef1 = salt.coef === 4 ? 2 : salt.coef === 27 ? 9 : salt.coef === 108 ? 36 : 4;
    const { options, correctIndex } = buildUniqueOptions(
      correct,
      [
        `1 × 10${toSup(-kExp)}`,
        `${wrongCoef1} × 10${toSup(-kExp)}`,
        `${salt.coef} × 10${toSup(-(kExp - exp))}`,
        `${salt.coef} × 10${toSup(-(kExp + exp))}`,
      ],
      [`4 × 10${toSup(-kExp)}`, `27 × 10${toSup(-kExp)}`, `1 × 10${toSup(-(exp * 2))}`],
      rng
    );

    const formulaText = salt.coef === 1 ? 'S²' : `${salt.coef}S${toSup(salt.power)}`;
    return {
      id: nextId('ch2-t4'),
      typeId: 'ch2-t4',
      chapterId: 'ch2',
      question: `নির্দিষ্ট তাপমাত্রায় ${salt.formula}-এর মোলার দ্রাব্যতা S = 10${toSup(-exp)} mol·L⁻¹ হলে এর দ্রাব্যতা গুণফল (Kₛₚ) কত?`,
      options,
      correctIndex,
      explanation: `${salt.formula} হলো ${salt.type} ধরনের লবণ, তাই Kₛₚ = ${formulaText} = ${salt.coef} × (10${toSup(-exp)})${toSup(salt.power)} = ${correct}।`,
      shortcutTrick: `${salt.type} → ${formulaText}; ঘাতের সাথে ${salt.power} গুণ করো (${exp} × ${salt.power} = ${kExp})।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // Ksp -> S (mental-math exact square/cube roots)
  const reverseCases = [
    { salt: 'AgCl', type: 'AB', kspStr: '4 × 10⁻¹⁰', sStr: '2 × 10⁻⁵ M', formula: 'S = √Kₛₚ' },
    { salt: 'BaSO₄', type: 'AB', kspStr: '9 × 10⁻¹²', sStr: '3 × 10⁻⁶ M', formula: 'S = √Kₛₚ' },
    { salt: 'AgCl', type: 'AB', kspStr: '1.6 × 10⁻⁹', sStr: '4 × 10⁻⁵ M', formula: '1.6×10⁻⁹ = 16×10⁻¹⁰ ⇒ S = √(16×10⁻¹⁰)' },
    { salt: 'CaCO₃', type: 'AB', kspStr: '2.5 × 10⁻⁹', sStr: '5 × 10⁻⁵ M', formula: '2.5×10⁻⁹ = 25×10⁻¹⁰ ⇒ S = √(25×10⁻¹⁰)' },
    { salt: 'CaF₂', type: 'AB₂', kspStr: '4 × 10⁻¹²', sStr: '1 × 10⁻⁴ M', formula: '4S³ = 4×10⁻¹² ⇒ S³ = 10⁻¹²' },
    { salt: 'PbCl₂', type: 'AB₂', kspStr: '3.2 × 10⁻¹¹', sStr: '2 × 10⁻⁴ M', formula: '4S³ = 32×10⁻¹² ⇒ S³ = 8×10⁻¹²' },
    { salt: 'Ag₂CrO₄', type: 'A₂B', kspStr: '3.2 × 10⁻¹⁴', sStr: '2 × 10⁻⁵ M', formula: '4S³ = 32×10⁻¹⁵ ⇒ S³ = 8×10⁻¹⁵' },
  ];
  const rc = pickRandom(reverseCases, rng);
  const { options, correctIndex } = buildUniqueOptions(
    rc.sStr,
    ['1 × 10⁻⁵ M', '2 × 10⁻⁶ M', '4 × 10⁻⁴ M', '3 × 10⁻⁵ M', '5 × 10⁻⁶ M'],
    ['2 × 10⁻⁵ M', '4 × 10⁻⁵ M', '1 × 10⁻⁴ M'],
    rng
  );

  return {
    id: nextId('ch2-t4'),
    typeId: 'ch2-t4',
    chapterId: 'ch2',
    question: `${rc.salt} (${rc.type})-এর দ্রাব্যতা গুণফল Kₛₚ = ${rc.kspStr} হলে এর মোলার দ্রাব্যতা (S) কত?`,
    options,
    correctIndex,
    explanation: `${rc.formula} ⇒ S = ${rc.sStr}।`,
    shortcutTrick: `দশমিক সরিয়ে ঘাতকে জোড় (বর্গমূল) বা ৩-এর গুণিতক (ঘনমূল) বানিয়ে মুখে মুখে বের করো!`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH2-T5: Flame Test & Ion Identification Rapid Drill
// =========================================================================
function genCh2T5(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 2);

  if (mode === 0) {
    const flames = [
      { ion: 'Na⁺', color: 'সোনালি হলুদ' },
      { ion: 'K⁺ (খালি চোখে)', color: 'বেগুনি' },
      { ion: 'K⁺ (নীল কোবাল্ট গ্লাসে)', color: 'গোলাপি-লাল' },
      { ion: 'Ca²⁺', color: 'ইটের মতো লাল' },
      { ion: 'Cu²⁺', color: 'নীলাভ-সবুজ' },
      { ion: 'Ba²⁺', color: 'আপেল সবুজ' },
      { ion: 'Sr²⁺', color: 'টকটকে লাল (ক্রিমসন)' },
      { ion: 'Li⁺', color: 'উজ্জ্বল লাল' },
      { ion: 'Be²⁺ ও Mg²⁺', color: 'কোনো বর্ণ দেয় না' },
    ];
    const item = pickRandom(flames, rng);
    const allColors = flames.map((f) => f.color);
    const { options, correctIndex } = buildUniqueOptions(item.color, shuffle(allColors, rng), allColors, rng);

    return {
      id: nextId('ch2-t5'),
      typeId: 'ch2-t5',
      chapterId: 'ch2',
      question: `শিখা পরীক্ষায় ${item.ion} কোন বর্ণ সৃষ্টি করে?`,
      options,
      correctIndex,
      explanation: `শিখা পরীক্ষায় ${item.ion} → "${item.color}" বৈশিষ্ট্যপূর্ণ বর্ণ (অথবা ব্যতিক্রম) প্রদর্শন করে।`,
      shortcutTrick: `Be ও Mg বর্ণ দেয় না; Na=হলুদ, K=বেগুনি, Ca=ইটের লাল, Cu=নীলাভ-সবুজ, Ba=আপেল সবুজ।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  const reagents = [
    {
      q: 'NH₄⁺ আয়ন শনাক্তকরণে নেসলার বিকারক (K₂[HgI₄] + KOH) যোগ করলে কোন বর্ণের অধঃক্ষেপ পড়ে?',
      ans: 'বাদামি অধঃক্ষেপ',
      wrong: ['সাদা অধঃক্ষেপ', 'গাঢ় নীল অধঃক্ষেপ', 'সবুজ অধঃক্ষেপ'],
      trick: 'নেসলার বিকারক + NH₄⁺ = বাদামি অধঃক্ষেপ।',
    },
    {
      q: 'Cu²⁺ দ্রবণে পটাশিয়াম ফেরোসায়ানাইড K₄[Fe(CN)₆] যোগ করলে কোন বর্ণের অধঃক্ষেপ পাওয়া যায়?',
      ans: 'লালচে-বাদামি (চকলেট) অধঃক্ষেপ',
      wrong: ['গাঢ় নীল অধঃক্ষেপ', 'হালকা নীল অধঃক্ষেপ', 'সাদা অধঃক্ষেপ'],
      trick: 'Cu²⁺ + ফেরোসায়ানাইড = লালচে-বাদামি।',
    },
    {
      q: 'Fe³⁺ দ্রবণে পটাশিয়াম ফেরোসায়ানাইড যোগ করলে কোন বর্ণের অধঃক্ষেপ (প্রুশিয়ান ব্লু) পাওয়া যায়?',
      ans: 'গাঢ় নীল অধঃক্ষেপ',
      wrong: ['হালকা নীল অধঃক্ষেপ', 'লালচে-বাদামি অধঃক্ষেপ', 'সাদা অধঃক্ষেপ'],
      trick: 'Fe²⁺ = হালকা নীল, Fe³⁺ = গাঢ় নীল (প্রুশিয়ান ব্লু)।',
    },
    {
      q: 'Ca²⁺ শনাক্তকরণে অ্যামোনিয়াম অক্সালেট যোগ করলে কোন বর্ণের অধঃক্ষেপ পড়ে?',
      ans: 'সাদা অধঃক্ষেপ',
      wrong: ['বাদামি অধঃক্ষেপ', 'হলুদ অধঃক্ষেপ', 'নীল অধঃক্ষেপ'],
      trick: 'Ca²⁺ + অ্যামোনিয়াম অক্সালেট → CaC₂O₄ সাদা অধঃক্ষেপ।',
    },
    {
      q: 'SO₄²⁻ আয়ন শনাক্তকরণের নিশ্চিতকরণ বিকারক কোনটি?',
      ans: 'BaCl₂ দ্রবণ',
      wrong: ['AgNO₃ দ্রবণ', 'নেসলার বিকারক', 'অ্যামোনিয়াম অক্সালেট'],
      trick: 'SO₄²⁻ + BaCl₂ → BaSO₄ (HCl-এ অদ্রবণীয় সাদা অধঃক্ষেপ)।',
    },
    {
      q: 'Cl⁻ আয়ন শনাক্তকরণে AgNO₃ যোগ করলে যে সাদা অধঃক্ষেপ পড়ে তা কোন দ্রবণে দ্রবণীয়?',
      ans: 'NH₄OH দ্রবণে',
      wrong: ['লঘু HNO₃ দ্রবণে', 'বিশুদ্ধ পানিতে', 'গাঢ় H₂SO₄-এ'],
      trick: 'AgCl সাদা অধঃক্ষেপ NH₄OH-এ দ্রবণীয়।',
    },
  ];

  const r = pickRandom(reagents, rng);
  const { options, correctIndex } = buildUniqueOptions(r.ans, r.wrong, ['লাল অধঃক্ষেপ', 'কালো অধঃক্ষেপ'], rng);
  return {
    id: nextId('ch2-t5'),
    typeId: 'ch2-t5',
    chapterId: 'ch2',
    question: r.q,
    options,
    correctIndex,
    explanation: `${r.trick}`,
    shortcutTrick: r.trick,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH3-T1: Calculator-Free pH, pOH & Weak Acid Math
// =========================================================================
function genCh3T1(rng: Rng): QuizQuestion {
  const cases = [
    // Monoprotic strong acids
    {
      q: '0.01 M HCl দ্রবণের pH কত?',
      ans: '2.00',
      traps: ['1.00', '3.00', '12.00'],
      exp: '[H⁺] = 0.01 = 10⁻² M ⇒ pH = 2.00।',
      trick: '10⁻ⁿ এর pH সরাসরি n (এখানে 2)।',
    },
    {
      q: '0.001 M HNO₃ দ্রবণের pH কত?',
      ans: '3.00',
      traps: ['2.00', '11.00', '4.00'],
      exp: '[H⁺] = 10⁻³ M ⇒ pH = 3.00।',
      trick: 'দশমিকের পর ৩ ঘর → 10⁻³ → pH = 3।',
    },
    {
      q: '0.002 M HCl দ্রবণের pH কত? (log 2 = 0.30)',
      ans: '2.70',
      traps: ['2.30', '3.30', '2.00'],
      exp: '[H⁺] = 2 × 10⁻³ M ⇒ pH = 3 − log 2 = 3 − 0.30 = 2.70।',
      trick: 'a × 10⁻ⁿ ⇒ pH = n − log a = 3 − 0.30 = 2.70।',
    },
    {
      q: '0.004 M HNO₃ দ্রবণের pH কত? (log 4 = 0.60)',
      ans: '2.40',
      traps: ['2.60', '3.60', '1.40'],
      exp: '[H⁺] = 4 × 10⁻³ M ⇒ pH = 3 − log 4 = 3 − 0.60 = 2.40।',
      trick: '3 − log 4 = 3 − 0.60 = 2.40।',
    },
    {
      q: '0.005 M HCl দ্রবণের pH কত? (log 5 = 0.70)',
      ans: '2.30',
      traps: ['2.00', '2.70', '3.30'],
      exp: 'HCl একক্ষারীয় অ্যাসিড, তাই [H⁺] = 5 × 10⁻³ M ⇒ pH = 3 − log 5 = 3 − 0.70 = 2.30।',
      trick: 'HCl-এ ২ দিয়ে গুণ হবে না! 3 − 0.70 = 2.30।',
    },
    {
      q: '0.003 M HCl দ্রবণের pH কত? (log 3 = 0.48)',
      ans: '2.52',
      traps: ['2.48', '3.48', '2.30'],
      exp: '[H⁺] = 3 × 10⁻³ M ⇒ pH = 3 − log 3 = 3 − 0.48 = 2.52।',
      trick: '3 − 0.48 = 2.52।',
    },
    // Diprotic strong acids (H2SO4 medical trap)
    {
      q: '0.005 M H₂SO₄ দ্রবণের pH কত?',
      ans: '2.00',
      traps: ['2.30', '3.00', '12.00'],
      exp: 'H₂SO₄ দ্বিক্ষারীয় অ্যাসিড: [H⁺] = 2 × 0.005 = 0.01 = 10⁻² M ⇒ pH = 2.00।',
      trick: 'ফাঁদ: H₂SO₄-এ [H⁺] = 2 × C = 0.01 → pH = 2.00!',
    },
    {
      q: '0.05 M H₂SO₄ দ্রবণের pH কত?',
      ans: '1.00',
      traps: ['1.30', '2.00', '13.00'],
      exp: '[H⁺] = 2 × 0.05 = 0.1 = 10⁻¹ M ⇒ pH = 1.00।',
      trick: '2 × 0.05 = 0.1 = 10⁻¹ → pH = 1।',
    },
    {
      q: '0.0005 M H₂SO₄ দ্রবণের pH কত?',
      ans: '3.00',
      traps: ['3.30', '4.00', '11.00'],
      exp: '[H⁺] = 2 × 0.0005 = 0.001 = 10⁻³ M ⇒ pH = 3.00।',
      trick: '2 × 0.0005 = 10⁻³ → pH = 3।',
    },
    {
      q: '0.001 M H₂SO₄ দ্রবণের pH কত? (log 2 = 0.30)',
      ans: '2.70',
      traps: ['3.00', '3.30', '2.30'],
      exp: '[H⁺] = 2 × 0.001 = 2 × 10⁻³ M ⇒ pH = 3 − log 2 = 3 − 0.30 = 2.70।',
      trick: 'আগে ২ দিয়ে গুণ → 2 × 10⁻³ → 3 − 0.30 = 2.70।',
    },
    // Strong bases (NaOH, KOH, Ca(OH)2)
    {
      q: '0.001 M NaOH দ্রবণের pH কত?',
      ans: '11.00',
      traps: ['3.00', '10.00', '12.00'],
      exp: '[OH⁻] = 10⁻³ M ⇒ pOH = 3 ⇒ pH = 14 − 3 = 11.00।',
      trick: 'ক্ষার হলেই pH = 14 − pOH = 14 − 3 = 11।',
    },
    {
      q: '0.01 M KOH দ্রবণের pH কত?',
      ans: '12.00',
      traps: ['2.00', '11.00', '13.00'],
      exp: '[OH⁻] = 10⁻² M ⇒ pOH = 2 ⇒ pH = 14 − 2 = 12.00।',
      trick: 'pOH = 2 → pH = 14 − 2 = 12।',
    },
    {
      q: '0.0005 M Ca(OH)₂ দ্রবণের pH কত?',
      ans: '11.00',
      traps: ['10.70', '3.00', '12.00'],
      exp: 'Ca(OH)₂ দ্বি-অম্লীয় ক্ষার: [OH⁻] = 2 × 0.0005 = 10⁻³ M ⇒ pOH = 3 ⇒ pH = 14 − 3 = 11.00।',
      trick: 'Ca(OH)₂-এ ২ দিয়ে গুণ: 2 × 0.0005 = 10⁻³ → pH = 11।',
    },
    {
      q: '0.005 M Ca(OH)₂ দ্রবণের pH কত?',
      ans: '12.00',
      traps: ['2.00', '11.70', '11.00'],
      exp: '[OH⁻] = 2 × 0.005 = 0.01 = 10⁻² M ⇒ pOH = 2 ⇒ pH = 14 − 2 = 12.00।',
      trick: '2 × 0.005 = 10⁻² → pOH = 2 → pH = 12।',
    },
    {
      q: '0.002 M NaOH দ্রবণের pH কত? (log 2 = 0.30)',
      ans: '11.30',
      traps: ['2.70', '11.70', '10.70'],
      exp: '[OH⁻] = 2 × 10⁻³ ⇒ pOH = 3 − 0.30 = 2.70 ⇒ pH = 14 − 2.70 = 11.30।',
      trick: 'pOH = 2.70 → pH = 14 − 2.70 = 11.30।',
    },
    // Weak acids sqrt(Ka * C)
    {
      q: '0.1 M দুর্বল মনোপ্রোটিক অ্যাসিডের Kₐ = 10⁻⁵ হলে এর pH কত?',
      ans: '3.00',
      traps: ['1.00', '5.00', '6.00'],
      exp: '[H⁺] = √(Kₐ · C) = √(10⁻⁵ × 10⁻¹) = √(10⁻⁶) = 10⁻³ M ⇒ pH = 3.00।',
      trick: 'ঘাত যোগ করে অর্ধেক করো: (−5 + −1) ÷ 2 = −3 → pH = 3।',
    },
    {
      q: '0.01 M দুর্বল অ্যাসিডের Kₐ = 10⁻⁶ হলে দ্রবণটির pH কত?',
      ans: '4.00',
      traps: ['2.00', '6.00', '8.00'],
      exp: '[H⁺] = √(10⁻⁶ × 10⁻²) = √(10⁻⁸) = 10⁻⁴ M ⇒ pH = 4.00।',
      trick: '(−6 + −2) ÷ 2 = −4 → pH = 4।',
    },
    {
      q: '0.1 M দুর্বল অ্যাসিডের Kₐ = 10⁻⁷ হলে এর pH কত?',
      ans: '4.00',
      traps: ['3.50', '7.00', '8.00'],
      exp: '[H⁺] = √(10⁻⁷ × 10⁻¹) = √(10⁻⁸) = 10⁻⁴ M ⇒ pH = 4.00।',
      trick: '√(10⁻⁸) = 10⁻⁴ → pH = 4।',
    },
  ];

  const c = pickRandom(cases, rng);
  const { options, correctIndex } = buildUniqueOptions(c.ans, c.traps, ['7.00', '5.00', '9.00'], rng);
  return {
    id: nextId('ch3-t1'),
    typeId: 'ch3-t1',
    chapterId: 'ch3',
    question: c.q,
    options,
    correctIndex,
    explanation: c.exp,
    shortcutTrick: c.trick,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH3-T2: Delta n, Kp vs Kc Relation & Units
// =========================================================================
function genCh3T2(rng: Rng): QuizQuestion {
  const reactions = [
    { eq: 'H₂(g) + I₂(g) ⇌ 2HI(g)', dn: 0, rel: 'Kₚ = K_c', kpUnit: 'এককবিহীন', kcUnit: 'এককবিহীন' },
    { eq: 'N₂(g) + O₂(g) ⇌ 2NO(g)', dn: 0, rel: 'Kₚ = K_c', kpUnit: 'এককবিহীন', kcUnit: 'এককবিহীন' },
    { eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dn: 1, rel: 'Kₚ > K_c', kpUnit: 'atm', kcUnit: 'mol·L⁻¹' },
    { eq: 'N₂O₄(g) ⇌ 2NO₂(g)', dn: 1, rel: 'Kₚ > K_c', kpUnit: 'atm', kcUnit: 'mol·L⁻¹' },
    { eq: 'CaCO₃(s) ⇌ CaO(s) + CO₂(g)', dn: 1, rel: 'Kₚ > K_c', kpUnit: 'atm', kcUnit: 'mol·L⁻¹' },
    { eq: '2NH₃(g) ⇌ N₂(g) + 3H₂(g)', dn: 2, rel: 'Kₚ > K_c', kpUnit: 'atm²', kcUnit: 'mol²·L⁻²' },
    { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dn: -2, rel: 'Kₚ < K_c', kpUnit: 'atm⁻²', kcUnit: 'L²·mol⁻²' },
    { eq: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dn: -1, rel: 'Kₚ < K_c', kpUnit: 'atm⁻¹', kcUnit: 'L·mol⁻¹' },
    { eq: 'CO(g) + 2H₂(g) ⇌ CH₃OH(g)', dn: -2, rel: 'Kₚ < K_c', kpUnit: 'atm⁻²', kcUnit: 'L²·mol⁻²' },
    { eq: 'C(s) + CO₂(g) ⇌ 2CO(g)', dn: 1, rel: 'Kₚ > K_c', kpUnit: 'atm', kcUnit: 'mol·L⁻¹' },
  ];

  const r = pickRandom(reactions, rng);
  const mode = Math.floor(rng() * 3);

  if (mode === 0) {
    const correct = r.dn > 0 ? `+${r.dn}` : `${r.dn}`;
    const { options, correctIndex } = buildUniqueOptions(correct, ['0', '+1', '-1', '+2', '-2'], ['+3', '-3'], rng);
    return {
      id: nextId('ch3-t2'),
      typeId: 'ch3-t2',
      chapterId: 'ch3',
      question: `${r.eq} সাম্য বিক্রিয়ায় Δn-এর মান কত?`,
      options,
      correctIndex,
      explanation: `Δn = (উৎপাদের গ্যাসীয় মোল) − (বিক্রিয়কের গ্যাসীয় মোল) = ${correct} (কঠিন পদার্থ গণনায় বাদ যাবে)।`,
      shortcutTrick: `শুধু (g) গ্যাসীয় অণু গুনে উৎপাদ − বিক্রিয়ক = ${correct}।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    const { options, correctIndex } = buildUniqueOptions(
      r.rel,
      ['Kₚ = K_c', 'Kₚ > K_c', 'Kₚ < K_c', 'Kₚ = 0'],
      ['Kₚ + K_c = 1'],
      rng
    );
    return {
      id: nextId('ch3-t2'),
      typeId: 'ch3-t2',
      chapterId: 'ch3',
      question: `${r.eq} বিক্রিয়ায় Kₚ ও K_c-এর সঠিক সম্পর্ক কোনটি?`,
      options,
      correctIndex,
      explanation: `এখানে Δn = ${r.dn}। Kₚ = K_c(RT)^Δn সূত্রানুসারে Δn = ${r.dn} হওয়ায় ${r.rel}।`,
      shortcutTrick: `Δn = 0 → সমান; Δn > 0 → Kₚ > K_c; Δn < 0 → Kₚ < K_c।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  const askKp = rng() > 0.4;
  const correct = askKp ? r.kpUnit : r.kcUnit;
  const pool = askKp
    ? ['এককবিহীন', 'atm', 'atm⁻¹', 'atm²', 'atm⁻²']
    : ['এককবিহীন', 'mol·L⁻¹', 'L·mol⁻¹', 'mol²·L⁻²', 'L²·mol⁻²'];
  const { options, correctIndex } = buildUniqueOptions(correct, pool, pool, rng);

  return {
    id: nextId('ch3-t2'),
    typeId: 'ch3-t2',
    chapterId: 'ch3',
    question: `${r.eq} বিক্রিয়ায় ${askKp ? 'Kₚ' : 'K_c'}-এর একক কোনটি?`,
    options,
    correctIndex,
    explanation: `Δn = ${r.dn}। ${askKp ? 'Kₚ-এর একক = (atm)^Δn' : 'K_c-এর একক = (mol·L⁻¹)^Δn'} ⇒ ${correct}।`,
    shortcutTrick: `Δn = ${r.dn} → সরাসরি ঘাতে বসিয়ে দাও (${correct})।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH3-T3: Le Chatelier's Principle Equilibrium Shift
// =========================================================================
function genCh3T3(rng: Rng): QuizQuestion {
  const reactions = [
    { eq: 'N₂(g) + 3H₂(g) ⇌ 2NH₃(g)', dh: -92, dn: -2 },
    { eq: '2SO₂(g) + O₂(g) ⇌ 2SO₃(g)', dh: -197, dn: -1 },
    { eq: 'PCl₅(g) ⇌ PCl₃(g) + Cl₂(g)', dh: 88, dn: 1 },
    { eq: 'N₂(g) + O₂(g) ⇌ 2NO(g)', dh: 180, dn: 0 },
    { eq: 'H₂(g) + I₂(g) ⇌ 2HI(g)', dh: -10, dn: 0 },
    { eq: 'N₂O₄(g) ⇌ 2NO₂(g)', dh: 58, dn: 1 },
  ];

  const r = pickRandom(reactions, rng);
  const stressType = pickRandom(['tempUp', 'tempDown', 'pressUp', 'pressDown', 'catalyst'] as const, rng);

  let stressText = '';
  let ans = '';
  let reason = '';

  if (stressType === 'tempUp') {
    stressText = 'তাপমাত্রা বৃদ্ধি করলে';
    if (r.dh < 0) {
      ans = 'বাম দিকে (বিক্রিয়কের দিকে)';
      reason = 'বিক্রিয়াটি তাপোৎপাদী (ΔH < 0), তাই তাপমাত্রা বাড়ালে সাম্য বামে সরে যায়।';
    } else {
      ans = 'ডান দিকে (উৎপাদের দিকে)';
      reason = 'বিক্রিয়াটি তাপহারী (ΔH > 0), তাই তাপমাত্রা বাড়ালে সাম্য ডানে সরে যায়।';
    }
  } else if (stressType === 'tempDown') {
    stressText = 'তাপমাত্রা হ্রাস করলে';
    if (r.dh < 0) {
      ans = 'ডান দিকে (উৎপাদের দিকে)';
      reason = 'বিক্রিয়াটি তাপোৎপাদী (ΔH < 0), তাই তাপমাত্রা কমালে সাম্য ডানে (উৎপাদের দিকে) যায়।';
    } else {
      ans = 'বাম দিকে (বিক্রিয়কের দিকে)';
      reason = 'বিক্রিয়াটি তাপহারী (ΔH > 0), তাই তাপমাত্রা কমালে সাম্য বামে সরে যায়।';
    }
  } else if (stressType === 'pressUp') {
    stressText = 'চাপ বৃদ্ধি করলে';
    if (r.dn < 0) {
      ans = 'ডান দিকে (উৎপাদের দিকে)';
      reason = 'চাপ বাড়ালে সাম্য কম গ্যাসীয় মোলের দিকে যায়; এখানে উৎপাদে মোল কম (Δn < 0), তাই ডানে যাবে।';
    } else if (r.dn > 0) {
      ans = 'বাম দিকে (বিক্রিয়কের দিকে)';
      reason = 'চাপ বাড়ালে কম গ্যাসীয় মোলের দিকে যায়; এখানে বিক্রিয়কে মোল কম (Δn > 0), তাই বামে যাবে।';
    } else {
      ans = 'সাম্যাবস্থার কোনো পরিবর্তন হবে না';
      reason = 'উভয় পাশে গ্যাসীয় মোল সমান (Δn = 0), তাই চাপ পরিবর্তনের কোনো প্রভাব নেই।';
    }
  } else if (stressType === 'pressDown') {
    stressText = 'চাপ হ্রাস করলে';
    if (r.dn < 0) {
      ans = 'বাম দিকে (বিক্রিয়কের দিকে)';
      reason = 'চাপ কমালে বেশি গ্যাসীয় মোলের দিকে যায়; এখানে বিক্রিয়কে মোল বেশি, তাই বামে যাবে।';
    } else if (r.dn > 0) {
      ans = 'ডান দিকে (উৎপাদের দিকে)';
      reason = 'চাপ কমালে বেশি গ্যাসীয় মোলের দিকে যায়; এখানে উৎপাদে মোল বেশি, তাই ডানে যাবে।';
    } else {
      ans = 'সাম্যাবস্থার কোনো পরিবর্তন হবে না';
      reason = 'Δn = 0 হওয়ায় চাপ পরিবর্তনের কোনো প্রভাব নেই।';
    }
  } else {
    stressText = 'উপযুক্ত প্রভাবক (Catalyst) যোগ করলে';
    ans = 'সাম্যাবস্থার কোনো পরিবর্তন হবে না';
    reason = 'প্রভাবক সম্মুখ ও পশ্চাৎ উভয় বিক্রিয়ার বেগ সমানভাবে বাড়ায়; সাম্যাবস্থার অবস্থান বদলায় না।';
  }

  const dhLabel = r.dh > 0 ? `+${r.dh} kJ` : `${r.dh} kJ`;
  const { options, correctIndex } = buildUniqueOptions(
    ans,
    [
      'ডান দিকে (উৎপাদের দিকে)',
      'বাম দিকে (বিক্রিয়কের দিকে)',
      'সাম্যাবস্থার কোনো পরিবর্তন হবে না',
      'বিক্রিয়াটি সম্পূর্ণ বন্ধ হয়ে যাবে',
    ],
    ['শুধু ΔH শূন্য হয়ে যাবে'],
    rng
  );

  return {
    id: nextId('ch3-t3'),
    typeId: 'ch3-t3',
    chapterId: 'ch3',
    question: `${r.eq}; ΔH = ${dhLabel} — এই সাম্যাবস্থায় ${stressText} সাম্য কোন দিকে অগ্রসর হবে?`,
    options,
    correctIndex,
    explanation: reason,
    shortcutTrick: `তাপোৎপাদী (−ΔH) → তাপ ↓ ডানে; চাপ ↑ → কম মোলের দিকে; Δn = 0 বা প্রভাবক → অপরিবর্তিত।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

// =========================================================================
// CH3-T5: Reaction Order Units & First-Order Half-Life
// =========================================================================
function genCh3T5(rng: Rng): QuizQuestion {
  const mode = Math.floor(rng() * 3);

  if (mode === 0) {
    const orders = [
      { label: 'শূন্য ক্রম (n = 0)', unit: 'mol·L⁻¹·s⁻¹' },
      { label: '১ম ক্রম (n = 1)', unit: 's⁻¹' },
      { label: '২য় ক্রম (n = 2)', unit: 'L·mol⁻¹·s⁻¹' },
      { label: '৩য় ক্রম (n = 3)', unit: 'L²·mol⁻²·s⁻¹' },
    ];
    const item = pickRandom(orders, rng);
    const askOrder = rng() > 0.5;

    if (askOrder) {
      const { options, correctIndex } = buildUniqueOptions(
        item.label,
        orders.map((o) => o.label),
        orders.map((o) => o.label),
        rng
      );
      return {
        id: nextId('ch3-t5'),
        typeId: 'ch3-t5',
        chapterId: 'ch3',
        question: `একটি রাসায়নিক বিক্রিয়ার হার ধ্রুবক (k)-এর একক "${item.unit}" হলে বিক্রিয়াটির ক্রম কত?`,
        options,
        correctIndex,
        explanation: `n-তম ক্রমের একক mol^(1−n)·L^(n−1)·s⁻¹। "${item.unit}" এককটি ${item.label} বিক্রিয়ার জন্য প্রযোজ্য।`,
        shortcutTrick: `০ ক্রম = mol·L⁻¹·s⁻¹, ১ম = s⁻¹, ২য় = L·mol⁻¹·s⁻¹।`,
        sourceTag: 'ইনফিনিট প্র্যাকটিস',
        isDynamic: true,
      };
    }

    const { options, correctIndex } = buildUniqueOptions(
      item.unit,
      orders.map((o) => o.unit),
      orders.map((o) => o.unit),
      rng
    );
    return {
      id: nextId('ch3-t5'),
      typeId: 'ch3-t5',
      chapterId: 'ch3',
      question: `${item.label} বিক্রিয়ার হার ধ্রুবক (k)-এর একক কোনটি?`,
      options,
      correctIndex,
      explanation: `mol^(1−n)·L^(n−1)·s⁻¹ সূত্রে n বসালে পাওয়া যায় ${item.unit}।`,
      shortcutTrick: `সূত্র: mol^(1−n)·L^(n−1)·s⁻¹।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  if (mode === 1) {
    // First-order half life t1/2 = 0.693 / k
    const kCases = [
      { kStr: '0.693 × 10⁻² s⁻¹', tAns: '100 s', traps: ['10 s', '69.3 s', '1000 s'] },
      { kStr: '0.693 × 10⁻³ s⁻¹', tAns: '1000 s', traps: ['100 s', '693 s', '10 s'] },
      { kStr: '6.93 × 10⁻² s⁻¹', tAns: '10 s', traps: ['100 s', '1 s', '69.3 s'] },
      { kStr: '6.93 × 10⁻³ s⁻¹', tAns: '100 s', traps: ['10 s', '1000 s', '6.93 s'] },
      { kStr: '0.0693 min⁻¹', tAns: '10 min', traps: ['100 min', '1 min', '6.93 min'] },
      { kStr: '0.00693 min⁻¹', tAns: '100 min', traps: ['10 min', '1000 min', '69.3 min'] },
    ];
    const c = pickRandom(kCases, rng);
    const { options, correctIndex } = buildUniqueOptions(c.tAns, c.traps, ['50 s', '200 s', '500 s'], rng);

    return {
      id: nextId('ch3-t5'),
      typeId: 'ch3-t5',
      chapterId: 'ch3',
      question: `একটি ১ম ক্রম বিক্রিয়ার হার ধ্রুবক k = ${c.kStr} হলে এর অর্ধায়ু (t₁/₂) কত?`,
      options,
      correctIndex,
      explanation: `১ম ক্রম বিক্রিয়ার অর্ধায়ু t₁/₂ = 0.693 / k = 0.693 / (${c.kStr}) = ${c.tAns}।`,
      shortcutTrick: `0.693 সরাসরি কাটাকাটি করে শুধু ১০-এর ঘাত হিসাব করো → ${c.tAns}।`,
      sourceTag: 'ইনফিনিট প্র্যাকটিস',
      isDynamic: true,
    };
  }

  // Multi-half-life decay
  const tHalf = pickRandom([10, 15, 20, 25, 30], rng);
  const steps = pickRandom([
    { n: 2, frac: '২৫% (এক-চতুর্থাংশ)', done: '৭৫%' },
    { n: 3, frac: '১২.৫% (এক-অষ্টমাংশ)', done: '৮৭.৫%' },
    { n: 4, frac: '৬.২৫% (১/১৬ অংশ)', done: '৯৩.৭৫%' },
  ], rng);
  const ansTime = tHalf * steps.n;
  const correct = `${ansTime} মিনিট`;

  const { options, correctIndex } = buildUniqueOptions(
    correct,
    [`${tHalf} মিনিট`, `${tHalf * (steps.n - 1)} মিনিট`, `${tHalf * (steps.n + 1)} মিনিট`, `${ansTime + 5} মিনিট`],
    ['20 মিনিট', '40 মিনিট', '60 মিনিট', '90 মিনিট'],
    rng
  );

  return {
    id: nextId('ch3-t5'),
    typeId: 'ch3-t5',
    chapterId: 'ch3',
    question: `একটি ১ম ক্রম বিক্রিয়ার অর্ধায়ু ${tHalf} মিনিট। বিক্রিয়াটির ${steps.done} সম্পন্ন হতে (অর্থাৎ ${steps.frac} অবশিষ্ট থাকতে) কত মিনিট সময় লাগবে?`,
    options,
    correctIndex,
    explanation: `প্রতি অর্ধায়ুতে ঘনমাত্রা অর্ধেক হয় (100% → 50% → 25% → 12.5% → 6.25%)। ${steps.frac} অবশিষ্ট থাকতে ${steps.n}টি অর্ধায়ু লাগে ⇒ মোট সময় = ${steps.n} × ${tHalf} = ${ansTime} মিনিট।`,
    shortcutTrick: `১ম ক্রমে প্রতিটি অর্ধায়ু সমান: ${steps.n} × ${tHalf} = ${ansTime} মিনিট।`,
    sourceTag: 'ইনফিনিট প্র্যাকটিস',
    isDynamic: true,
  };
}

const GENERATORS: Record<string, (rng: Rng) => QuizQuestion> = {
  'ch1-t1': genCh1T1,
  'ch1-t2': genCh1T2,
  'ch1-t3': genCh1T3,
  'ch2-t1': genCh2T1,
  'ch2-t2': genCh2T2,
  'ch2-t4': genCh2T4,
  'ch2-t5': genCh2T5,
  'ch3-t1': genCh3T1,
  'ch3-t2': genCh3T2,
  'ch3-t3': genCh3T3,
  'ch3-t5': genCh3T5,
};

export function supportsDynamicGenerator(typeId: string): boolean {
  return typeId in GENERATORS;
}

export function getSupportedDynamicTypeIds(): string[] {
  return Object.keys(GENERATORS);
}

/**
 * Generates `count` (default 10) calculator-free dynamic MCQs for a given MasterType.
 * Deduplicates question stems within a batch whenever possible.
 */
export function generateDynamicQuiz(
  typeId: string,
  count = 10,
  rng: Rng = Math.random
): QuizQuestion[] {
  const fn = GENERATORS[typeId];
  if (!fn) {
    return [];
  }

  const results: QuizQuestion[] = [];
  const seenStems = new Set<string>();
  let attempts = 0;
  const maxAttempts = count * 12;

  while (results.length < count && attempts < maxAttempts) {
    attempts += 1;
    const q = fn(rng);
    if (!seenStems.has(q.question) || attempts > count * 8) {
      seenStems.add(q.question);
      results.push(q);
    }
  }

  return results;
}

export function getChapterIdFromTypeId(typeId: string): ChapterId {
  if (typeId.startsWith('ch2')) return 'ch2';
  if (typeId.startsWith('ch3')) return 'ch3';
  return 'ch1';
}
