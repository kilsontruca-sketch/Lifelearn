export enum AppMode {
  DASHBOARD = 'DASHBOARD',
  DOCUMENT_CREATOR = 'DOCUMENT_CREATOR',
  COURSES = 'COURSES',
  AI_CHAT = 'AI_CHAT',
  LIVE_TUTOR = 'LIVE_TUTOR',
}

export enum EducationType {
  ACADEMIC = 'ACADEMIC',
  HOME_LIFE = 'HOME_LIFE',
  PROFESSIONAL = 'PROFESSIONAL' // Added for doctors/professionals
}

export enum DocumentType {
  // Academic
  ESSAY = 'ESSAY',
  LESSON_PLAN = 'LESSON_PLAN',
  MATH_WORKSHEET = 'MATH_WORKSHEET',
  STUDY_GUIDE = 'STUDY_GUIDE',
  SCIENCE_LAB_REPORT = 'SCIENCE_LAB_REPORT',
  RESEARCH_PROPOSAL = 'RESEARCH_PROPOSAL',
  QUIZ_GENERATION = 'QUIZ_GENERATION',
  FLASHCARDS = 'FLASHCARDS',

  // Professional / Medical
  MEDICAL_PROTOCOL = 'MEDICAL_PROTOCOL',
  TECHNICAL_TUTORIAL = 'TECHNICAL_TUTORIAL',
  RESUME_CV = 'RESUME_CV',
  COVER_LETTER = 'COVER_LETTER',
  PROJECT_PROPOSAL = 'PROJECT_PROPOSAL',
  MEETING_AGENDA = 'MEETING_AGENDA',
  PRESENTATION_OUTLINE = 'PRESENTATION_OUTLINE',

  // Home
  CHORE_AGREEMENT = 'CHORE_AGREEMENT',
  CONFLICT_RESOLUTION = 'CONFLICT_RESOLUTION',
  MEAL_PLAN_BUDGET = 'MEAL_PLAN_BUDGET',
  BEDTIME_STORY = 'BEDTIME_STORY',
  TRAVEL_ITINERARY = 'TRAVEL_ITINERARY',
  WORKOUT_PLAN = 'WORKOUT_PLAN',
  RECIPE_GENERATOR = 'RECIPE_GENERATOR',
  EVENT_PLANNER = 'EVENT_PLANNER',
}

export enum ToneStyle {
  SOCRATIC = 'SOCRATIC', 
  FORMAL = 'FORMAL', 
  GENTLE = 'GENTLE', 
  STRICT = 'STRICT', 
  HUMOROUS = 'HUMOROUS',
  INSTRUCTIONAL = 'INSTRUCTIONAL' // Good for tutorials/voice instructions
}

export enum Language {
  PORTUGUESE = 'Portuguese',
  ENGLISH = 'English',
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  CHINESE = 'Chinese',
  JAPANESE = 'Japanese',
  HINDI = 'Hindi',
  ARABIC = 'Arabic'
}

export interface GeneratedContent {
  text: string;
  imageUrl?: string;
  timestamp: Date;
  type: DocumentType | string; // Allow string for courses
}

export interface CourseModule {
  title: string;
  description: string;
  duration: string;
}

export interface LiveSessionState {
  isConnected: boolean;
  isSpeaking: boolean;
  volume: number;
}