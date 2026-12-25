

const fs = require('fs');
const path = require('path');

const AI_DIR = __dirname;
const CSV_PATH = path.join(AI_DIR, 'construction_delay_dataset.csv');
const MODEL_PATH = path.join(AI_DIR, 'trained-random-forest.json');

const FEATURES = [
  'variance',
  'overdue_tasks',
  'low_stock_count',
  'pending_prs',
  'budget_pct',
  'is_delayed_status',
];
const CLASSES = ['LOW', 'MEDIUM', 'HIGH'];

// Reproducible PRNG (Mulberry32)
function createRng(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateDataset(rowCount = 600) {
  const rng = createRng(20260301);
  const cities = ['Islamabad', 'Lahore', 'Karachi', 'Rawalpindi', 'Multan', 'Peshawar', 'Faisalabad'];
  const categories = ['COMMERCIAL', 'RESIDENTIAL', 'INFRASTRUCTURE'];
  const rows = [];

  for (let i = 1; i <= rowCount; i++) {
    const scenarioRoll = rng();
    let variance;
    let overdueTasks;
    let lowStockCount;
    let pendingPrs;
    let budgetPct;
    let isDelayedStatus;

    if (scenarioRoll < 0.34) {
      // Healthy / on-track site profile
      variance = Math.floor(rng() * 5);
      overdueTasks = rng() < 0.8 ? 0 : 1;
      lowStockCount = rng() < 0.85 ? 0 : 1;
      pendingPrs = Math.floor(rng() * 2);
      budgetPct = 20 + Math.floor(rng() * 62);
      isDelayedStatus = 0;
    } else if (scenarioRoll < 0.68) {
      // Moderate bottleneck profile
      variance = 4 + Math.floor(rng() * 11);
      overdueTasks = Math.floor(rng() * 3);
      lowStockCount = Math.floor(rng() * 3);
      pendingPrs = Math.floor(rng() * 4);
      budgetPct = 45 + Math.floor(rng() * 48);
      isDelayedStatus = variance >= 10 && rng() < 0.45 ? 1 : 0;
    } else {
      // High-risk / delayed site profile
      variance = 12 + Math.floor(rng() * 26);
      overdueTasks = 2 + Math.floor(rng() * 6);
      lowStockCount = 1 + Math.floor(rng() * 4);
      pendingPrs = 1 + Math.floor(rng() * 5);
      budgetPct = 68 + Math.floor(rng() * 42);
      isDelayedStatus = rng() < 0.82 ? 1 : 0;
    }

    // Nonlinear construction delay dynamics + supply chain interaction + realistic site noise
    const interactionPenalty = variance >= 10 && lowStockCount >= 2 ? 5.5 : 0;
    const budgetStress = budgetPct >= 90 ? (budgetPct - 85) * 0.45 : 0;
    const statusImpact = isDelayedStatus ? 4.5 : 0;
    const noise = (rng() - 0.5) * 3.2;

    const rawDelay =
      variance * 1.35 +
      overdueTasks * 3.8 +
      lowStockCount * 2.9 +
      pendingPrs * 1.4 +
      interactionPenalty +
      budgetStress +
      statusImpact +
      noise;

    const delayDays = Math.max(0, Math.round(rawDelay));

    let riskLevel = 'LOW';
    if (
      variance >= 15 ||
      overdueTasks >= 3 ||
      delayDays >= 26 ||
      (isDelayedStatus === 1 && (variance >= 8 || overdueTasks >= 2))
    ) {
      riskLevel = 'HIGH';
    } else if (
      variance >= 4 ||
      overdueTasks >= 1 ||
      lowStockCount >= 1 ||
      budgetPct >= 85 ||
      delayDays >= 7 ||
      isDelayedStatus === 1
    ) {
      riskLevel = 'MEDIUM';
    }

    rows.push({
      projectCode: `HIST-${String(i).padStart(4, '0')}`,
      city: cities[Math.floor(rng() * cities.length)],
      category: categories[Math.floor(rng() * categories.length)],
      features: [variance, overdueTasks, lowStockCount, pendingPrs, budgetPct, isDelayedStatus],
      delayDays,
      riskLevel,
    });
  }

  return rows;
}

function writeCsv(rows) {
  const header =
    'project_code,city,category,variance,overdue_tasks,low_stock_count,pending_prs,budget_pct,is_delayed_status,delay_days,risk_level\n';
  const body = rows
    .map((r) =>
      [r.projectCode, r.city, r.category, ...r.features, r.delayDays, r.riskLevel].join(','),
    )
    .join('\n');
  fs.writeFileSync(CSV_PATH, header + body + '\n', 'utf8');
}

function sampleFeatures(totalCount, maxFeatures, rng) {
  const idx = Array.from({ length: totalCount }, (_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return idx.slice(0, maxFeatures);
}

function bootstrapIndices(n, rng) {
  const out = new Array(n);
  for (let i = 0; i < n; i++) {
    out[i] = Math.floor(rng() * n);
  }
  return out;
}

function mean(values) {
  if (values.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < values.length; i++) sum += values[i];
  return sum / values.length;
}

function mse(values) {
  if (values.length === 0) return 0;
  const avg = mean(values);
  let sumSq = 0;
  for (let i = 0; i < values.length; i++) {
    const diff = values[i] - avg;
    sumSq += diff * diff;
  }
  return sumSq / values.length;
}

function majorityClass(labels) {
  const counts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  for (const lbl of labels) counts[lbl] = (counts[lbl] || 0) + 1;
  let best = 'LOW';
  let bestCount = -1;
  for (const cls of ['HIGH', 'MEDIUM', 'LOW']) {
    if (counts[cls] > bestCount) {
      bestCount = counts[cls];
      best = cls;
    }
  }
  return best;
}

function gini(labels) {
  if (labels.length === 0) return 0;
  const counts = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  for (const lbl of labels) counts[lbl] = (counts[lbl] || 0) + 1;
  let sumSq = 0;
  const n = labels.length;
  for (const cls of CLASSES) {
    const p = counts[cls] / n;
    sumSq += p * p;
  }
  return 1 - sumSq;
}

function buildRegressionTree(samples, depth, maxDepth, minSamplesSplit, maxFeatures, rng) {
  const targets = samples.map((s) => s.delayDays);
  if (depth >= maxDepth || samples.length < minSamplesSplit || mse(targets) < 1e-6) {
    return { leaf: true, value: Number(mean(targets).toFixed(4)) };
  }

  const featurePool = sampleFeatures(FEATURES.length, maxFeatures, rng);
  let bestScore = Infinity;
  let bestFeature = -1;
  let bestThreshold = 0;
  let bestLeft = null;
  let bestRight = null;

  for (const fIdx of featurePool) {
    const uniqueVals = Array.from(new Set(samples.map((s) => s.features[fIdx]))).sort((a, b) => a - b);
    if (uniqueVals.length <= 1) continue;

    for (let i = 0; i < uniqueVals.length - 1; i++) {
      const threshold = (uniqueVals[i] + uniqueVals[i + 1]) / 2;
      const left = [];
      const right = [];
      for (const s of samples) {
        if (s.features[fIdx] <= threshold) left.push(s);
        else right.push(s);
      }
      if (left.length < 2 || right.length < 2) continue;

      const weightedMse =
        (left.length / samples.length) * mse(left.map((s) => s.delayDays)) +
        (right.length / samples.length) * mse(right.map((s) => s.delayDays));

      if (weightedMse < bestScore) {
        bestScore = weightedMse;
        bestFeature = fIdx;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestFeature === -1 || !bestLeft || !bestRight) {
    return { leaf: true, value: Number(mean(targets).toFixed(4)) };
  }

  return {
    leaf: false,
    featureIndex: bestFeature,
    threshold: Number(bestThreshold.toFixed(4)),
    left: buildRegressionTree(bestLeft, depth + 1, maxDepth, minSamplesSplit, maxFeatures, rng),
    right: buildRegressionTree(bestRight, depth + 1, maxDepth, minSamplesSplit, maxFeatures, rng),
  };
}

function buildClassificationTree(samples, depth, maxDepth, minSamplesSplit, maxFeatures, rng) {
  const labels = samples.map((s) => s.riskLevel);
  if (depth >= maxDepth || samples.length < minSamplesSplit || gini(labels) < 1e-6) {
    return { leaf: true, prediction: majorityClass(labels) };
  }

  const featurePool = sampleFeatures(FEATURES.length, maxFeatures, rng);
  let bestGini = Infinity;
  let bestFeature = -1;
  let bestThreshold = 0;
  let bestLeft = null;
  let bestRight = null;

  for (const fIdx of featurePool) {
    const uniqueVals = Array.from(new Set(samples.map((s) => s.features[fIdx]))).sort((a, b) => a - b);
    if (uniqueVals.length <= 1) continue;

    for (let i = 0; i < uniqueVals.length - 1; i++) {
      const threshold = (uniqueVals[i] + uniqueVals[i + 1]) / 2;
      const left = [];
      const right = [];
      for (const s of samples) {
        if (s.features[fIdx] <= threshold) left.push(s);
        else right.push(s);
      }
      if (left.length < 2 || right.length < 2) continue;

      const weightedGini =
        (left.length / samples.length) * gini(left.map((s) => s.riskLevel)) +
        (right.length / samples.length) * gini(right.map((s) => s.riskLevel));

      if (weightedGini < bestGini) {
        bestGini = weightedGini;
        bestFeature = fIdx;
        bestThreshold = threshold;
        bestLeft = left;
        bestRight = right;
      }
    }
  }

  if (bestFeature === -1 || !bestLeft || !bestRight) {
    return { leaf: true, prediction: majorityClass(labels) };
  }

  return {
    leaf: false,
    featureIndex: bestFeature,
    threshold: Number(bestThreshold.toFixed(4)),
    left: buildClassificationTree(bestLeft, depth + 1, maxDepth, minSamplesSplit, maxFeatures, rng),
    right: buildClassificationTree(bestRight, depth + 1, maxDepth, minSamplesSplit, maxFeatures, rng),
  };
}

function predictRegTree(node, features) {
  let curr = node;
  while (!curr.leaf) {
    curr = features[curr.featureIndex] <= curr.threshold ? curr.left : curr.right;
  }
  return curr.value;
}

function predictClsTree(node, features) {
  let curr = node;
  while (!curr.leaf) {
    curr = features[curr.featureIndex] <= curr.threshold ? curr.left : curr.right;
  }
  return curr.prediction;
}

function trainAndEvaluate() {
  const rng = createRng(424242);
  const allRows = generateDataset(600);
  writeCsv(allRows);

  // Shuffle deterministically & split 80% train / 20% test
  const shuffled = [...allRows];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const splitIdx = Math.floor(shuffled.length * 0.8);
  const trainSet = shuffled.slice(0, splitIdx);
  const testSet = shuffled.slice(splitIdx);

  const NUM_TREES = 25;
  const MAX_DEPTH = 7;
  const MIN_SAMPLES_SPLIT = 5;
  const MAX_FEATURES = 4;

  const regressionTrees = [];
  const classificationTrees = [];

  for (let t = 0; t < NUM_TREES; t++) {
    const regBoot = bootstrapIndices(trainSet.length, rng).map((i) => trainSet[i]);
    regressionTrees.push(
      buildRegressionTree(regBoot, 0, MAX_DEPTH, MIN_SAMPLES_SPLIT, MAX_FEATURES, rng),
    );

    const clsBoot = bootstrapIndices(trainSet.length, rng).map((i) => trainSet[i]);
    classificationTrees.push(
      buildClassificationTree(clsBoot, 0, MAX_DEPTH, MIN_SAMPLES_SPLIT, MAX_FEATURES, rng),
    );
  }

  // Evaluate on held-out 20% test set
  let correctClass = 0;
  let absErrSum = 0;
  const actualDelays = testSet.map((r) => r.delayDays);
  const actualMean = mean(actualDelays);
  let ssRes = 0;
  let ssTot = 0;

  for (const row of testSet) {
    let regPred = 0;
    for (const tree of regressionTrees) regPred += predictRegTree(tree, row.features);
    regPred /= regressionTrees.length;

    const err = row.delayDays - regPred;
    absErrSum += Math.abs(err);
    ssRes += err * err;
    const totDiff = row.delayDays - actualMean;
    ssTot += totDiff * totDiff;

    const votes = { LOW: 0, MEDIUM: 0, HIGH: 0 };
    for (const tree of classificationTrees) {
      const cls = predictClsTree(tree, row.features);
      votes[cls] += 1;
    }
    const predCls = Object.entries(votes).sort((a, b) => b[1] - a[1])[0][0];
    if (predCls === row.riskLevel) correctClass += 1;
  }

  const classificationAccuracyPct = Number(((correctClass / testSet.length) * 100).toFixed(2));
  const regressionR2 = Number((1 - ssRes / ssTot).toFixed(4));
  const regressionMaeDays = Number((absErrSum / testSet.length).toFixed(2));

  const artifact = {
    modelName: 'BuildTrack Random Forest Delay & Risk Predictor',
    algorithm: 'Random Forest (25 CART Regression Trees + 25 CART Classification Trees)',
    features: FEATURES,
    classes: CLASSES,
    datasetFile: 'backend/ai/construction_delay_dataset.csv',
    datasetRows: allRows.length,
    trainRows: trainSet.length,
    testRows: testSet.length,
    numTrees: NUM_TREES,
    trainedAt: new Date().toISOString(),
    metrics: {
      classificationAccuracyPct,
      regressionR2,
      regressionMaeDays,
    },
    regressionTrees,
    classificationTrees,
  };

  fs.writeFileSync(MODEL_PATH, JSON.stringify(artifact, null, 2), 'utf8');

  console.log(`Generated CSV dataset: ${CSV_PATH} (${allRows.length} rows)`);
  console.log(`Saved trained Random Forest: ${MODEL_PATH}`);
  console.log(`Train/Test split: ${trainSet.length} train / ${testSet.length} test`);
  console.log(
    `Test Evaluation -> Classification Accuracy: ${classificationAccuracyPct}% | Regression R2: ${regressionR2} | MAE: ${regressionMaeDays} days`,
  );
}

trainAndEvaluate();
