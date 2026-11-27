import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Send,
} from 'lucide-react';
import {
  EXAM_DURATION_SECONDS,
  ExamResult,
  QUESTIONS_BY_SUBJECT,
  StudentInfo,
  formatTimeMMSS,
} from '../data/questions';

interface ExamViewProps {
  student: StudentInfo;
  onFinishExam: (result: ExamResult) => void;
  submitRequestToken: number;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ExamView({ student, onFinishExam, submitRequestToken }: ExamViewProps) {
  const questions = QUESTIONS_BY_SUBJECT[student.subject];
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const answersRef = useRef(answers);
  answersRef.current = answers;

  const timeLeftRef = useRef(timeLeft);
  timeLeftRef.current = timeLeft;

  const hasSubmittedRef = useRef(false);

  const finalizeExam = useCallback(
    (submittedByTimeout: boolean) => {
      if (hasSubmittedRef.current) return;
      hasSubmittedRef.current = true;

      const finalAnswers = answersRef.current;
      let correctCount = 0;
      questions.forEach((q, idx) => {
        if (finalAnswers[idx] === q.a) {
          correctCount++;
        }
      });

      const percentage = Math.round((correctCount / questions.length) * 100);
      const timeUsedSeconds = EXAM_DURATION_SECONDS - timeLeftRef.current;

      onFinishExam({
        student,
        questions,
        answers: finalAnswers,
        correctCount,
        percentage,
        passed: percentage >= 50,
        timeUsedSeconds,
        submittedByTimeout,
      });
    },
    [onFinishExam, questions, student]
  );

  // Countdown timer with automatic submission on timeout
  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          finalizeExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [finalizeExam]);

  // Open submit confirmation when header Submit button is clicked
  useEffect(() => {
    if (submitRequestToken > 0) {
      setShowConfirmModal(true);
    }
  }, [submitRequestToken]);

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = questions.length - answeredCount;
  const isLowTime = timeLeft <= 300; // <= 5 minutes

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex,
    }));
  };

  const handleClearAnswer = () => {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[currentIndex];
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-8 lg:py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left Zone: Active Question Stage */}
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-8">
          {/* Unboxed Question Header Metadata */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <span className="font-semibold text-[#1746a2]">{student.subject}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                Question {currentIndex + 1} of {questions.length}
              </span>
            </div>

            {answers[currentIndex] !== undefined && (
              <button
                type="button"
                onClick={handleClearAnswer}
                className="text-xs font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
              >
                Clear selection
              </button>
            )}
          </div>

          {/* Question Prompt */}
          <div className="mt-6">
            <h2 className="text-xl font-semibold leading-snug text-slate-900 sm:text-2xl">
              {currentQuestion.q}
            </h2>
          </div>

          {/* Options List */}
          <fieldset className="mt-6 space-y-3" aria-label={`Options for question ${currentIndex + 1}`}>
            <legend className="sr-only">Choose the best answer</legend>
            {currentQuestion.o.map((optionText, idx) => {
              const isSelected = answers[currentIndex] === idx;
              const letter = OPTION_LETTERS[idx] ?? String(idx + 1);
              return (
                <label
                  key={idx}
                  className={`flex min-h-[54px] cursor-pointer items-center gap-4 rounded-lg border px-4 py-3.5 transition-colors focus-within:ring-2 focus-within:ring-[#1746a2]/25 ${
                    isSelected
                      ? 'border-[#1746a2] bg-[#f0f4ff] text-slate-900'
                      : 'border-slate-200 bg-slate-50/60 text-slate-800 hover:border-slate-300 hover:bg-slate-100/70'
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentIndex}`}
                    value={idx}
                    checked={isSelected}
                    onChange={() => handleSelectOption(idx)}
                    className="sr-only"
                  />
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-semibold transition-colors ${
                      isSelected
                        ? 'border-[#1746a2] bg-[#1746a2] text-white'
                        : 'border-slate-300 bg-white text-slate-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1 text-sm font-medium sm:text-base">{optionText}</span>
                  {isSelected && (
                    <CheckCircle2
                      className="h-4 w-4 shrink-0 text-[#1746a2]"
                      aria-hidden="true"
                    />
                  )}
                </label>
              );
            })}
          </fieldset>

          {/* Question Navigation Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-6">
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
              disabled={currentIndex === 0}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>

            <div className="flex items-center gap-3">
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((prev) => Math.min(questions.length - 1, prev + 1))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#1746a2] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
                >
                  <span>Next Question</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(true)}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#1746a2] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Exam</span>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* Right Zone: Timer, Candidate Metadata & Question Palette */}
        <aside className="space-y-6 lg:col-span-4">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            {/* Timer Block */}
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-5">
              <div>
                <p className="text-xs font-medium text-slate-500">Time Remaining</p>
                <div className="mt-1 flex items-center gap-2">
                  {isLowTime ? (
                    <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden="true" />
                  ) : (
                    <Clock className="h-4 w-4 text-slate-500" aria-hidden="true" />
                  )}
                  <span
                    className={`font-mono text-2xl font-semibold tabular-nums ${
                      isLowTime ? 'text-red-600' : 'text-slate-900'
                    }`}
                  >
                    {formatTimeMMSS(timeLeft)}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-medium text-slate-500">Status</p>
                <p
                  className={`mt-1 text-xs font-semibold ${
                    isLowTime ? 'text-red-600' : 'text-slate-700'
                  }`}
                >
                  {isLowTime ? 'Low Time' : 'In Progress'}
                </p>
              </div>
            </div>

            {/* Candidate Info */}
            <dl className="mt-5 space-y-2.5 border-b border-slate-200 pb-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Student</dt>
                <dd className="truncate font-semibold text-slate-900">{student.name}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Class</dt>
                <dd className="truncate font-medium text-slate-800">{student.className}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate-500">Answered</dt>
                <dd className="font-mono font-semibold text-slate-900 tabular-nums">
                  {answeredCount} / {questions.length}
                </dd>
              </div>
            </dl>

            {/* Question Palette */}
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="font-medium text-slate-700">Question Navigator</span>
                <span>
                  {unansweredCount === 0
                    ? 'All answered'
                    : `${unansweredCount} remaining`}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-5 gap-2">
                {questions.map((_, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = answers[idx] !== undefined;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      aria-label={`Go to question ${idx + 1}${isAnswered ? ' (answered)' : ''}`}
                      aria-current={isCurrent ? 'step' : undefined}
                      className={`flex min-h-[42px] items-center justify-center rounded-lg border font-mono text-sm font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] ${
                        isCurrent
                          ? 'border-[#1746a2] bg-[#1746a2] text-white'
                          : isAnswered
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                <span>Current: Blue</span>
                <span aria-hidden="true">·</span>
                <span>Answered: Green</span>
                <span aria-hidden="true">·</span>
                <span>Unanswered: Neutral</span>
              </div>
            </div>

            {/* Submit Exam Action */}
            <div className="mt-6 border-t border-slate-200 pt-5">
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg border border-[#1746a2] bg-white px-4 py-2.5 text-sm font-semibold text-[#1746a2] transition-colors hover:bg-[#f0f4ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Submit Exam</span>
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* In-app Submit Confirmation Modal */}
      {showConfirmModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-submit-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 px-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 id="confirm-submit-title" className="text-lg font-semibold text-slate-900">
              Submit Examination?
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {unansweredCount > 0
                ? `You have answered ${answeredCount} of ${questions.length} questions (${unansweredCount} unanswered). Are you sure you want to submit your examination now?`
                : `You have answered all ${questions.length} questions. Are you sure you want to submit your examination now?`}
            </p>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="min-h-[42px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
              >
                Return to Exam
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmModal(false);
                  finalizeExam(false);
                }}
                className="min-h-[42px] rounded-lg bg-[#1746a2] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
              >
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
