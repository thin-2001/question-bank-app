export enum Difficulty {
  EASY = 'Dễ',
  MEDIUM = 'Trung bình',
  HARD = 'Khó'
}

export enum QuestionType {
  MULTIPLE_CHOICE = 'Trắc nghiệm',
  ESSAY = 'Tự luận'
}

export interface Choice {
  id: string;
  text: string;
}

export interface Question {
  id: string;
  content: string;
  type: QuestionType;
  difficulty: Difficulty;
  grade: string;
  lesson: string;
  source: string;
  choices: Choice[]; 
  correctAnswer: string; 
  createdAt: number;
}

export interface ExportConfig {
  difficulties: Difficulty[];
  types: QuestionType[];
  shuffleChoices: boolean;
  includeSources: boolean;
  grades: string[];
  numMcqEasy: number;
  numMcqMedium: number;
  numMcqHard: number;
  numEssayEasy: number;
  numEssayMedium: number;
  numEssayHard: number;
  lessonStart: string;
  lessonEnd: string;
  schoolName: string;
  examName: string;
  academicYear: string;
  duration: string;
  customHeader?: string;
  customFooter?: string;
}