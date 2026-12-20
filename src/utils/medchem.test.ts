import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_MASTER_TYPES,
  ALL_STATIC_QUESTIONS,
  CHAPTERS,
  QUESTIONS_BY_TYPE,
  TOTAL_MASTER_TYPES,
  TOTAL_STATIC_MCQS,
} from '../data/index';
import {
  generateDynamicQuiz,
  getSupportedDynamicTypeIds,
  supportsDynamicGenerator,
} from './chemMathGenerator';
import {
  ANTI_REPEAT_BUFFER_SIZE,
  buildAntiRepeatDeck,
  calculateMedicalScore,
  formatTimerState,
  pushToAntiRepeatBuffer,
} from './quizEngine';
import {
  createEmptyProgress,
  recordAnswerInProgress,
  toggleTypeMasteredInProgress,
} from './storage';

function makeSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

test('all 3 chapters and 21 MasterTypes are connected with complete static MCQ banks', () => {
  assert.equal(CHAPTERS.length, 3);
  assert.equal(TOTAL_MASTER_TYPES, 21);
  assert.ok(TOTAL_STATIC_MCQS >= 230, `Expected >=230 static MCQs, got ${TOTAL_STATIC_MCQS}`);

  for (const ch of CHAPTERS) {
    assert.equal(ch.types.length, 7, `Chapter ${ch.id} should have 7 types`);
    for (const t of ch.types) {
      const qs = QUESTIONS_BY_TYPE[t.id] ?? [];
      assert.ok(qs.length >= 8, `Type ${t.id} should have at least 8 static questions, got ${qs.length}`);
      if (t.hasDynamicGenerator) {
        assert.equal(
          supportsDynamicGenerator(t.id),
          true,
          `Type ${t.id} declares hasDynamicGenerator=true but has no generator`
        );
      }
    }
  }
});

test('every static MCQ has 4 unique non-empty options and valid correctIndex', () => {
  const seenIds = new Set<string>();
  for (const q of ALL_STATIC_QUESTIONS) {
    assert.equal(seenIds.has(q.id), false, `Duplicate question id: ${q.id}`);
    seenIds.add(q.id);
    assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
    const unique = new Set(q.options.map((o) => o.trim()));
    assert.equal(unique.size, 4, `Question ${q.id} has duplicate options: ${JSON.stringify(q.options)}`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3, `Invalid correctIndex in ${q.id}`);
    assert.ok(q.explanation.length > 5, `Missing explanation in ${q.id}`);
    assert.ok(q.shortcutTrick.length > 3, `Missing shortcut in ${q.id}`);
  }
});

test('all 11 dynamic generators produce 10 valid calculator-free MCQs with 4 unique options', () => {
  const dynamicTypeIds = getSupportedDynamicTypeIds();
  assert.equal(dynamicTypeIds.length, 11);

  for (const typeId of dynamicTypeIds) {
    const rng = makeSeededRng(42);
    const batch = generateDynamicQuiz(typeId, 10, rng);
    assert.equal(batch.length, 10, `Generator ${typeId} should generate 10 questions`);

    for (const q of batch) {
      assert.equal(q.typeId, typeId);
      assert.equal(q.isDynamic, true);
      assert.equal(q.options.length, 4);
      assert.equal(new Set(q.options).size, 4, `Duplicate options in ${typeId}: ${q.options.join(', ')}`);
      assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
      assert.equal(q.question.includes('NaN'), false, `NaN found in ${typeId} question`);
      assert.equal(q.question.includes('undefined'), false, `undefined found in ${typeId} question`);
      for (const opt of q.options) {
        assert.equal(opt.includes('NaN'), false, `NaN found in ${typeId} option`);
        assert.equal(opt.includes('undefined'), false, `undefined found in ${typeId} option`);
      }
    }
  }
});

test('medical scoring applies +1.00 correct, -0.25 wrong, and accurate net score', () => {
  const summary = calculateMedicalScore(8, 2, 0);
  assert.equal(summary.netScore, 7.5);
  assert.equal(summary.accuracyPercent, 80);

  const negative = calculateMedicalScore(0, 3, 1);
  assert.equal(negative.netScore, -0.75);
  assert.equal(negative.accuracyPercent, 0);
});

test('6-question anti-repeat buffer prioritizes unseen questions first', () => {
  const sample = ALL_STATIC_QUESTIONS.filter((q) => q.typeId === 'ch1-t1');
  const recent = sample.slice(0, ANTI_REPEAT_BUFFER_SIZE).map((q) => q.id);
  const deck = buildAntiRepeatDeck(sample, recent, makeSeededRng(7));

  assert.equal(deck.length, sample.length);
  const firstUnseenCount = sample.length - ANTI_REPEAT_BUFFER_SIZE;
  const recentSet = new Set(recent);
  for (let i = 0; i < firstUnseenCount; i++) {
    assert.equal(recentSet.has(deck[i].id), false, 'Fresh questions must appear before buffered ones');
  }

  const updated = pushToAntiRepeatBuffer(recent, 'new-q-id');
  assert.equal(updated.length, ANTI_REPEAT_BUFFER_SIZE);
  assert.equal(updated[updated.length - 1], 'new-q-id');
});

test('30-second timer switches to overtime without auto-revealing', () => {
  assert.deepEqual(formatTimerState(0), { isOvertime: false, label: '30 সে.', secondsValue: 30 });
  assert.deepEqual(formatTimerState(30), { isOvertime: false, label: '0 সে.', secondsValue: 0 });
  assert.deepEqual(formatTimerState(35), {
    isOvertime: true,
    label: '+5 সে. ওভারটাইম',
    secondsValue: 5,
  });
});

test('progress recording updates net score, mastery, and anti-repeat buffer accurately', () => {
  let state = createEmptyProgress();
  for (let i = 1; i <= 5; i++) {
    state = recordAnswerInProgress(state, 'ch1-t1', `ch1-t1-q${i}`, i <= 4, true);
  }
  assert.equal(state.totalPracticed, 5);
  assert.equal(state.totalCorrect, 4);
  assert.equal(state.totalWrong, 1);
  assert.equal(state.netScore, 3.75);
  assert.equal(state.byType['ch1-t1'].mastered, true);
  assert.equal(state.recentQuestionIds['ch1-t1'].length, 5);

  state = toggleTypeMasteredInProgress(state, 'ch1-t1');
  assert.equal(state.byType['ch1-t1'].mastered, false);
});
