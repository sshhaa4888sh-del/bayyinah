import type { Journey, Procedure, RequirementType } from '../types/database';

export interface ResolvedJourneyStep {
  procedure: Procedure;
  order: number;
  requirementType: RequirementType;
  hiddenByRule: boolean;
  customizedReason?: string;
}

export function resolveJourneySteps(
  journey: Journey,
  procedures: Procedure[],
  answers: Record<string, string>
): ResolvedJourneyStep[] {
  const procMap = new Map(procedures.map((p) => [p.id, p]));
  const sortedSteps = [...journey.steps].sort((a, b) => a.order - b.order);

  const resolved: ResolvedJourneyStep[] = [];

  for (const step of sortedSteps) {
    const proc = procMap.get(step.procedureId);
    if (!proc) continue;

    let requirementType: RequirementType = step.defaultRequirementType ?? proc.requirementType;
    let hiddenByRule = false;
    let customizedReason: string | undefined;

    const matchingRules = journey.conditionalRules.filter((r) => r.procedureId === step.procedureId);
    for (const rule of matchingRules) {
      const userAnswer = answers[rule.questionId];
      if (userAnswer === undefined) continue;

      const conditionMet =
        rule.operator === 'equals'
          ? userAnswer === rule.expectedValue
          : userAnswer !== rule.expectedValue;

      if (!conditionMet) continue;

      if (rule.action === 'hide') {
        hiddenByRule = true;
      } else if (rule.action === 'show') {
        hiddenByRule = false;
      } else if (rule.action === 'mark_required') {
        requirementType = 'required';
        customizedReason = 'مطلوب بناءً على إجاباتك';
      } else if (rule.action === 'mark_optional') {
        requirementType = 'optional';
        customizedReason = 'اختياري أو مستوفى مسبقًا بناءً على إجاباتك';
      }
    }

    if (!hiddenByRule) {
      resolved.push({
        procedure: proc,
        order: step.order,
        requirementType,
        hiddenByRule: false,
        customizedReason,
      });
    }
  }

  return resolved;
}

export function calculateJourneyProgress(
  visibleProcedureIds: string[],
  completedProcedureIds: string[]
): {
  total: number;
  completed: number;
  remaining: number;
  percentage: number;
} {
  const visibleSet = new Set(visibleProcedureIds);
  const completed = completedProcedureIds.filter((id) => visibleSet.has(id)).length;
  const total = visibleProcedureIds.length;
  const remaining = Math.max(0, total - completed);
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return { total, completed, remaining, percentage };
}
