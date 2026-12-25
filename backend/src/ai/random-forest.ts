import * as fs from 'fs';
import * as path from 'path';

export type RiskClass = 'LOW' | 'MEDIUM' | 'HIGH';

export interface RiskFeatureVector {
  variance: number;
  overdueTasks: number;
  lowStockCount: number;
  pendingPrs: number;
  budgetPct: number;
  isDelayedStatus: number;
}

export interface RegressionNode {
  leaf: boolean;
  value?: number;
  featureIndex?: number;
  threshold?: number;
  left?: RegressionNode;
  right?: RegressionNode;
}

export interface ClassificationNode {
  leaf: boolean;
  prediction?: RiskClass;
  featureIndex?: number;
  threshold?: number;
  left?: ClassificationNode;
  right?: ClassificationNode;
}

export interface TrainedRandomForestModel {
  modelName: string;
  algorithm: string;
  features: string[];
  classes: RiskClass[];
  datasetFile: string;
  datasetRows: number;
  trainRows: number;
  testRows: number;
  numTrees: number;
  trainedAt: string;
  metrics: {
    classificationAccuracyPct: number;
    regressionR2: number;
    regressionMaeDays: number;
  };
  regressionTrees: RegressionNode[];
  classificationTrees: ClassificationNode[];
}

export interface ForestPrediction {
  delayDaysEstimate: number;
  riskLevel: RiskClass;
  confidencePct: number;
}

function toFeatureArray(input: RiskFeatureVector): number[] {
  return [
    Number(input.variance || 0),
    Number(input.overdueTasks || 0),
    Number(input.lowStockCount || 0),
    Number(input.pendingPrs || 0),
    Number(input.budgetPct || 0),
    Number(input.isDelayedStatus || 0),
  ];
}

function predictRegressionTree(node: RegressionNode, x: number[]): number {
  let curr = node;
  while (!curr.leaf) {
    const val = x[curr.featureIndex ?? 0] ?? 0;
    curr = val <= (curr.threshold ?? 0) ? curr.left! : curr.right!;
  }
  return curr.value ?? 0;
}

function predictClassificationTree(node: ClassificationNode, x: number[]): RiskClass {
  let curr = node;
  while (!curr.leaf) {
    const val = x[curr.featureIndex ?? 0] ?? 0;
    curr = val <= (curr.threshold ?? 0) ? curr.left! : curr.right!;
  }
  return curr.prediction ?? 'LOW';
}

/**
 * Resolves the trained Random Forest JSON artifact across dev (src/) and compiled (dist/) paths.
 */
export function resolveTrainedModelPath(): string | null {
  const candidates = [
    path.resolve(__dirname, '../../ai/trained-random-forest.json'),
    path.resolve(process.cwd(), 'ai/trained-random-forest.json'),
    path.resolve(process.cwd(), 'backend/ai/trained-random-forest.json'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

export function loadTrainedRandomForest(): TrainedRandomForestModel | null {
  const modelPath = resolveTrainedModelPath();
  if (!modelPath) return null;
  try {
    const raw = fs.readFileSync(modelPath, 'utf8');
    const parsed = JSON.parse(raw) as TrainedRandomForestModel;
    if (
      !Array.isArray(parsed.regressionTrees) ||
      parsed.regressionTrees.length === 0 ||
      !Array.isArray(parsed.classificationTrees) ||
      parsed.classificationTrees.length === 0
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Runs both Random Forest Regressor (delay days) and Random Forest Classifier (LOW/MEDIUM/HIGH).
 */
export function predictWithRandomForest(
  model: TrainedRandomForestModel,
  input: RiskFeatureVector,
): ForestPrediction {
  const x = toFeatureArray(input);

  let delaySum = 0;
  for (const tree of model.regressionTrees) {
    delaySum += predictRegressionTree(tree, x);
  }
  const delayDaysEstimate = Math.max(0, Math.round(delaySum / model.regressionTrees.length));

  const votes: Record<RiskClass, number> = { LOW: 0, MEDIUM: 0, HIGH: 0 };
  for (const tree of model.classificationTrees) {
    const cls = predictClassificationTree(tree, x);
    votes[cls] = (votes[cls] || 0) + 1;
  }

  const ordered: RiskClass[] = ['HIGH', 'MEDIUM', 'LOW'];
  let bestClass: RiskClass = 'LOW';
  let bestVotes = -1;
  for (const cls of ordered) {
    if (votes[cls] > bestVotes) {
      bestVotes = votes[cls];
      bestClass = cls;
    }
  }

  const confidencePct = Math.round((bestVotes / model.classificationTrees.length) * 100);
  return {
    delayDaysEstimate,
    riskLevel: bestClass,
    confidencePct,
  };
}
