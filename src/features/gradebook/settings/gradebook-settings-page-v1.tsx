import { AssessmentNamesV1 } from './assessment-names-v1';
import { CouncilLimitV1 } from './council-limit-v1';
import { PreviousCouncilRuleV1 } from './previous-council-rule-v1';
import { RegimentLimitV1 } from './regiment-limit-v1';
import { YearPointsCardV1 } from './year-points-v1';

export function GradebookSettingsPageV1({ isActive = true }: { isActive?: boolean } = {}) {
  return (
    <div className="grid gap-4">
      <YearPointsCardV1 isActive={isActive} />
      <AssessmentNamesV1 isActive={isActive} />
      <RegimentLimitV1 isActive={isActive} />
      <CouncilLimitV1 isActive={isActive} />
      <PreviousCouncilRuleV1 isActive={isActive} />
    </div>
  );
}
