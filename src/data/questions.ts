export type SubjectName =
  | 'Mathematics'
  | 'English Language'
  | 'Basic Science'
  | 'Social Studies'
  | 'Computer Studies';

export interface QuestionItem {
  q: string;
  o: string[];
  a: number;
}

export interface StudentInfo {
  name: string;
  className: string;
  subject: SubjectName;
}

export interface ExamResult {
  student: StudentInfo;
  questions: QuestionItem[];
  answers: Record<number, number>;
  correctCount: number;
  percentage: number;
  passed: boolean;
  timeUsedSeconds: number;
  submittedByTimeout: boolean;
}

export const EXAM_DURATION_SECONDS = 1800; // 30:00

export const SUBJECTS: SubjectName[] = [
  'Mathematics',
  'English Language',
  'Basic Science',
  'Social Studies',
  'Computer Studies',
];

export const QUESTIONS_BY_SUBJECT: Record<SubjectName, QuestionItem[]> = {
  Mathematics: [
    { q: 'What is 5 + 7?', o: ['10', '12', '14', '15'], a: 1 },
    { q: 'What is 9 × 3?', o: ['18', '21', '27', '30'], a: 2 },
    { q: 'What is 100 ÷ 4?', o: ['20', '25', '30', '40'], a: 1 },
  ],
  'English Language': [
    { q: 'What is the opposite of Hot?', o: ['Warm', 'Cold', 'Heat', 'Fire'], a: 1 },
    { q: 'Which is a noun?', o: ['Run', 'Beautiful', 'Teacher', 'Quickly'], a: 2 },
  ],
  'Basic Science': [
    { q: 'Which planet is known as the Red Planet?', o: ['Earth', 'Mars', 'Jupiter', 'Venus'], a: 1 },
    { q: 'Which organ pumps blood?', o: ['Lungs', 'Brain', 'Heart', 'Kidney'], a: 2 },
  ],
  'Social Studies': [
    { q: 'How many days are in a week?', o: ['5', '6', '7', '8'], a: 2 },
  ],
  'Computer Studies': [
    {
      q: 'What does CPU stand for?',
      o: [
        'Central Processing Unit',
        'Computer Personal Unit',
        'Central Program Utility',
        'Control Processing User',
      ],
      a: 0,
    },
  ],
};

export function formatTimeMMSS(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
