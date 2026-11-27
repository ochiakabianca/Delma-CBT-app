/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useRef, useState } from 'react';
import { ExamResult, StudentInfo } from './data/questions';
import { LoginView } from './components/LoginView';
import { ExamView } from './components/ExamView';
import { ResultView } from './components/ResultView';

type PortalStage = 'login' | 'exam' | 'result';

export default function App() {
  const [stage, setStage] = useState<PortalStage>('login');
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [submitRequestToken, setSubmitRequestToken] = useState(0);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  const handleStartExam = (info: StudentInfo) => {
    setStudent(info);
    setExamResult(null);
    setSubmitRequestToken(0);
    setStage('exam');
  };

  const handleFinishExam = (result: ExamResult) => {
    setExamResult(result);
    setStage('result');
  };

  const handleResetPortal = () => {
    setStudent(null);
    setExamResult(null);
    setSubmitRequestToken(0);
    setStage('login');
  };

  const handleTopAction = () => {
    if (stage === 'login') {
      nameInputRef.current?.focus();
      nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } else if (stage === 'exam') {
      setSubmitRequestToken((n) => n + 1);
    } else {
      handleResetPortal();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              if (stage !== 'exam') handleResetPortal();
            }}
            className="text-lg font-bold tracking-tight text-[#1746a2] whitespace-nowrap shrink-0"
          >
            Smart School CBT
          </a>

          {/* Zone 2: Single-line contextual navigation */}
          <nav
            aria-label="Portal Navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            {stage === 'login' ? (
              <>
                <a
                  href="#guidelines"
                  className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Guidelines
                </a>
                <a
                  href="#subjects"
                  className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Subjects
                </a>
                <a
                  href="#check-in"
                  className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Check-In
                </a>
              </>
            ) : (
              <>
                <span
                  className={`whitespace-nowrap shrink-0 ${
                    stage === 'exam' ? 'font-semibold text-slate-900' : 'text-slate-500'
                  }`}
                >
                  Examination
                </span>
                <span
                  className={`whitespace-nowrap shrink-0 ${
                    stage === 'result' ? 'font-semibold text-slate-900' : 'text-slate-500'
                  }`}
                >
                  Results
                </span>
              </>
            )}
          </nav>

          {/* Zone 3: Single contextual primary action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleTopAction}
              className="min-h-[40px] rounded-lg bg-[#1746a2] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
            >
              {stage === 'login'
                ? 'Candidate Check-In'
                : stage === 'exam'
                  ? 'Submit Exam'
                  : 'New Examination'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {stage === 'login' && (
          <LoginView onStartExam={handleStartExam} nameInputRef={nameInputRef} />
        )}
        {stage === 'exam' && student && (
          <ExamView
            student={student}
            onFinishExam={handleFinishExam}
            submitRequestToken={submitRequestToken}
          />
        )}
        {stage === 'result' && examResult && (
          <ResultView result={examResult} onFinish={handleResetPortal} />
        )}
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 text-xs text-slate-500">
          <span>Smart School CBT Portal</span>
          <span>Timed Computer-Based Assessment</span>
        </div>
      </footer>
    </div>
  );
}
