import {
  AlertCircle,
  CheckCircle2,
  MinusCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { ExamResult, formatTimeMMSS } from '../data/questions';

interface ResultViewProps {
  result: ExamResult;
  onFinish: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export function ResultView({ result, onFinish }: ResultViewProps) {
  const { student, questions, answers, correctCount, percentage, passed, timeUsedSeconds, submittedByTimeout } =
    result;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10 lg:py-12">
      {/* Primary Result Summary Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
              <span>Examination Result</span>
              <span aria-hidden="true">·</span>
              <span>{student.subject}</span>
              {submittedByTimeout && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-700">Auto-submitted on time limit</span>
                </>
              )}
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {student.name}
            </h1>
            <p className="text-sm text-slate-600">
              Class: <span className="font-medium text-slate-900">{student.className}</span>
            </p>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium text-slate-500">Final Score</p>
            <p className="mt-1 font-mono text-3xl font-bold text-slate-900 tabular-nums">
              {correctCount}/{questions.length}{' '}
              <span className="text-xl font-semibold text-[#1746a2]">({percentage}%)</span>
            </p>
          </div>
        </div>

        {/* Status Banner (Icon + Explicit Text, no hue-only signaling) */}
        <div
          className={`mt-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border px-4 py-3.5 ${
            passed
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
              : 'border-amber-200 bg-amber-50 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-3">
            {passed ? (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
            ) : (
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
            )}
            <div>
              <p className="text-sm font-semibold">
                {passed ? 'Passed — Congratulations! You passed.' : 'Needs Improvement — Keep studying. Better luck next time!'}
              </p>
            </div>
          </div>

          <div className="font-mono text-xs text-slate-600 tabular-nums">
            Time used: {formatTimeMMSS(timeUsedSeconds)}
          </div>
        </div>

        {/* Action Row */}
        <div className="mt-6 flex items-center justify-end">
          <button
            type="button"
            onClick={onFinish}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-lg bg-[#1746a2] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Finish</span>
          </button>
        </div>
      </section>

      {/* Answer Breakdown */}
      <section className="mt-8 space-y-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-lg font-semibold text-slate-900">Answer Review</h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {correctCount} of {questions.length} correct
          </span>
        </div>

        <div className="divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs">
          {questions.map((question, idx) => {
            const chosenIndex = answers[idx];
            const isAnswered = chosenIndex !== undefined;
            const isCorrect = isAnswered && chosenIndex === question.a;

            return (
              <div key={idx} className="p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="font-mono text-xs font-medium text-slate-500 tabular-nums">
                      Question {idx + 1}
                    </p>
                    <h3 className="text-base font-semibold text-slate-900">{question.q}</h3>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0">
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                        <span className="text-emerald-700">Correct</span>
                      </>
                    ) : isAnswered ? (
                      <>
                        <XCircle className="h-4 w-4 text-red-600" aria-hidden="true" />
                        <span className="text-red-700">Incorrect</span>
                      </>
                    ) : (
                      <>
                        <MinusCircle className="h-4 w-4 text-slate-500" aria-hidden="true" />
                        <span className="text-slate-600">Unanswered</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {question.o.map((opt, optIdx) => {
                    const isUserChoice = chosenIndex === optIdx;
                    const isRightAnswer = question.a === optIdx;
                    const letter = OPTION_LETTERS[optIdx] ?? String(optIdx + 1);

                    let style = 'border-slate-200 bg-slate-50/50 text-slate-700';
                    let note: string | null = null;

                    if (isRightAnswer) {
                      style = 'border-emerald-300 bg-emerald-50 text-emerald-900';
                      note = isUserChoice ? 'Your answer · Correct' : 'Correct answer';
                    } else if (isUserChoice) {
                      style = 'border-red-300 bg-red-50 text-red-900';
                      note = 'Your answer';
                    }

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm ${style}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="font-mono text-xs font-semibold">{letter}.</span>
                          <span className="font-medium">{opt}</span>
                        </div>
                        {note && <span className="text-xs font-semibold shrink-0">{note}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
