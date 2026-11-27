export type RequirementType = 'required' | 'optional' | 'conditional';

export type VerificationStatus = 'verified' | 'illustrative' | 'needs_review' | 'draft';

export interface UserProfile {
  id: string;
  name: string;
  city?: string;
  createdAt: string;
}

export interface OfficialSource {
  id: string;
  name: string;
  shortName: string;
  description: string;
  officialUrl: string;
  isUrlVerified: boolean;
  category: string;
}

export interface Category {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  iconName: string;
  order: number;
  isSensitive?: boolean;
  sensitiveNotice?: string;
  searchKeywords: string[];
}

export interface LifeEvent {
  id: string;
  categoryId: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  journeyId: string;
  isPopular?: boolean;
  searchKeywords: string[];
}

export interface QuestionOption {
  value: string;
  label: string;
  description?: string;
}

export interface JourneyQuestion {
  id: string;
  journeyId: string;
  question: string;
  helperText?: string;
  type: 'single_choice' | 'boolean';
  options: QuestionOption[];
  order: number;
}

export interface ConditionalRule {
  id: string;
  journeyId: string;
  procedureId: string;
  questionId: string;
  operator: 'equals' | 'not_equals';
  expectedValue: string;
  action: 'show' | 'hide' | 'mark_required' | 'mark_optional';
}

export interface ProcedureRequirement {
  id: string;
  procedureId: string;
  text: string;
}

export interface RequiredDocument {
  id: string;
  procedureId: string;
  title: string;
  notes?: string;
  isRequired: boolean;
}

export interface Procedure {
  id: string;
  title: string;
  summary: string;
  explanation: string;
  importance: string;
  targetAudience: string;
  requirementType: RequirementType;
  requirements: ProcedureRequirement[];
  documents: RequiredDocument[];
  feesText: string;
  feesVerified: boolean;
  estimatedDuration: string;
  durationVerified: boolean;
  deadlineText?: string;
  deadlineVerified?: boolean;
  responsibleAuthority: string;
  officialSourceId: string;
  officialServiceUrl?: string;
  officialServiceUrlVerified: boolean;
  executionSteps: string[];
  commonMistakes: string[];
  importantAlerts: string[];
  sourceName: string;
  lastReviewedAt: string;
  verificationStatus: VerificationStatus;
  searchKeywords: string[];
}

export interface JourneyStep {
  procedureId: string;
  order: number;
  defaultRequirementType?: RequirementType;
}

export interface Journey {
  id: string;
  lifeEventId: string;
  categoryId: string;
  title: string;
  subtitle: string;
  description: string;
  iconName: string;
  isIllustrative: boolean;
  verificationStatus: VerificationStatus;
  lastReviewedAt: string;
  questions: JourneyQuestion[];
  conditionalRules: ConditionalRule[];
  steps: JourneyStep[];
}

export interface UserJourneyRecord {
  id: string;
  journeyId: string;
  lifeEventId: string;
  categoryId: string;
  answers: Record<string, string>;
  completedProcedureIds: string[];
  startedAt: string;
  lastActivityAt: string;
  isArchived: boolean;
  hasCompletedQuestionnaire: boolean;
}

export interface FavoriteItem {
  id: string;
  type: 'procedure' | 'life_event' | 'journey';
  targetId: string;
  savedAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'reminder' | 'deadline' | 'procedure_update' | 'requirement_change';
  relatedRoute?: string;
  createdAt: string;
  isRead: boolean;
  isVerifiedUpdate?: boolean;
}

export interface ContentReport {
  id: string;
  procedureId?: string;
  procedureTitle?: string;
  journeyId?: string;
  reason: string;
  details: string;
  createdAt: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
}

export interface NotificationSettings {
  taskReminders: boolean;
  deadlineAlerts: boolean;
  savedProcedureUpdates: boolean;
  verifiedChangesOnly: boolean;
}
