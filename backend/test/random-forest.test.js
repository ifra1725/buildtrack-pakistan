const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  loadTrainedRandomForest,
  predictWithRandomForest,
} = require('../dist/ai/random-forest');

describe('BuildTrack Random Forest Delay & Risk Model', () => {
  it('loads the trained Random Forest model artifact and evaluation metrics', () => {
    const model = loadTrainedRandomForest();
    assert.ok(model, 'Expected trained-random-forest.json to load');
    assert.equal(model.datasetRows, 600);
    assert.equal(model.numTrees, 25);
    assert.ok(model.metrics.classificationAccuracyPct >= 85);
    assert.ok(model.metrics.regressionR2 >= 0.85);
  });

  it('predicts LOW risk and low delay for an on-track project', () => {
    const model = loadTrainedRandomForest();
    const res = predictWithRandomForest(model, {
      variance: 1,
      overdueTasks: 0,
      lowStockCount: 0,
      pendingPrs: 0,
      budgetPct: 45,
      isDelayedStatus: 0,
    });
    assert.equal(res.riskLevel, 'LOW');
    assert.ok(res.delayDaysEstimate <= 4);
    assert.ok(res.confidencePct >= 60);
  });

  it('predicts HIGH risk and significant delay for a lagging project with overdue tasks and low stock', () => {
    const model = loadTrainedRandomForest();
    const res = predictWithRandomForest(model, {
      variance: 22,
      overdueTasks: 4,
      lowStockCount: 2,
      pendingPrs: 3,
      budgetPct: 92,
      isDelayedStatus: 1,
    });
    assert.equal(res.riskLevel, 'HIGH');
    assert.ok(res.delayDaysEstimate >= 30);
    assert.ok(res.confidencePct >= 60);
  });
});
