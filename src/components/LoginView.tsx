import React, { useState } from 'react';
import { AlertCircle, ArrowRight, BookOpen, CheckSquare, Clock } from 'lucide-react';
import {
  EXAM_DURATION_SECONDS,
  QUESTIONS_BY_SUBJECT,
  SUBJECTS,
  SubjectName,
  StudentInfo,
  formatTimeMMSS,
} from '../data/questions';

interface LoginViewProps {
  onStartExam: (student: StudentInfo) => void;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}

export function LoginView({ onStartExam, nameInputRef }: LoginViewProps) {
  const [name, setName] = useState('');
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState<SubjectName | ''>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedClass = className.trim();

    if (!trimmedName || !trimmedClass || !subject) {
      setErrorMessage('Please enter your student name, class, and select a subject to begin.');
      return;
    }

    setErrorMessage(null);
    onStartExam({
      name: trimmedName,
      className: trimmedClass,
      subject,
    });
  };

  const selectedQuestionCount = subject ? QUESTIONS_BY_SUBJECT[subject].length : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10 lg:py-14">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        {/* Left column: Portal overview & subject directory */}
        <section
          id="guidelines"
          className="flex flex-col justify-between space-y-8 lg:col-span-7"
        >
          <div className="space-y-4">
            <p className="text-xs font-medium tracking-wide text-slate-500">
              Computer-Based Test Portal
            </p>
            <h1 className="max-w-xl text-3xl font-bold tracking-tight text-slate-900 text-balance sm:text-4xl">
              Welcome to the Smart School Examination Center
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600">
              Complete your candidate check-in details to launch a timed assessment. Select any
              subject from the list below or choose directly from the check-in panel.
            </p>
          </div>

          {/* Examination guidelines */}
          <div className="border-t border-slate-200 pt-6">
            <h2 className="text-sm font-semibold text-slate-900">Examination Guidelines</h2>
            <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="space-y-1">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <Clock className="h-4 w-4 text-[#1746a2]" aria-hidden="true" />
                  <span>Time Allocation</span>
                </dt>
                <dd className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  {formatTimeMMSS(EXAM_DURATION_SECONDS)}
                </dd>
                <dd className="text-xs text-slate-500">Auto-submits when time expires</dd>
              </div>

              <div className="space-y-1">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <CheckSquare className="h-4 w-4 text-[#1746a2]" aria-hidden="true" />
                  <span>Pass Threshold</span>
                </dt>
                <dd className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                  50%
                </dd>
                <dd className="text-xs text-slate-500">Instant grading upon submission</dd>
              </div>

              <div className="space-y-1">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <BookOpen className="h-4 w-4 text-[#1746a2]" aria-hidden="true" />
                  <span>Navigation</span>
                </dt>
                <dd className="text-lg font-semibold text-slate-900">Flexible</dd>
                <dd className="text-xs text-slate-500">Review and revise before submitting</dd>
              </div>
            </dl>
          </div>

          {/* Interactive subject directory */}
          <div id="subjects" className="border-t border-slate-200 pt-6">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-sm font-semibold text-slate-900">Available Subjects</h2>
              <span className="text-xs text-slate-500">Click a subject to select it</span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SUBJECTS.map((subj) => {
                const count = QUESTIONS_BY_SUBJECT[subj].length;
                const isSelected = subject === subj;
                return (
                  <button
                    key={subj}
                    type="button"
                    onClick={() => {
                      setSubject(subj);
                      setErrorMessage(null);
                    }}
                    className={`flex min-h-[52px] items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] ${
                      isSelected
                        ? 'border-[#1746a2] bg-[#f0f4ff] text-[#1746a2]'
                        : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-sm font-semibold">{subj}</span>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-[#1746a2]' : 'text-slate-500'
                      }`}
                    >
                      {count} {count === 1 ? 'question' : 'questions'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right column: Candidate Check-In Form */}
        <section id="check-in" className="lg:col-span-5">
          <div className="flex h-full flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-slate-900">
                Candidate Check-In
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                All fields are required to start your examination.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-sm text-red-800"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="student" className="block text-sm font-medium text-slate-700">
                    Student Name
                  </label>
                  <input
                    ref={nameInputRef}
                    id="student"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Enter Student Name"
                    autoComplete="name"
                    className="min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1746a2] focus:outline-none focus:ring-2 focus:ring-[#1746a2]/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="className" className="block text-sm font-medium text-slate-700">
                    Class
                  </label>
                  <input
                    id="className"
                    type="text"
                    value={className}
                    onChange={(e) => {
                      setClassName(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder="Enter Class (e.g. Grade 8B)"
                    className="min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-[#1746a2] focus:outline-none focus:ring-2 focus:ring-[#1746a2]/20"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="subject" className="block text-sm font-medium text-slate-700">
                    Subject
                  </label>
                  <select
                    id="subject"
                    value={subject}
                    onChange={(e) => {
                      setSubject(e.target.value as SubjectName | '');
                      if (errorMessage) setErrorMessage(null);
                    }}
                    className="min-h-[46px] w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-[#1746a2] focus:outline-none focus:ring-2 focus:ring-[#1746a2]/20"
                  >
                    <option value="">Select Subject</option>
                    {SUBJECTS.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="border-t border-slate-100 pt-4">
                  <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
                    <span>Session summary</span>
                    <span className="font-mono tabular-nums">
                      {selectedQuestionCount !== null
                        ? `${selectedQuestionCount} ${selectedQuestionCount === 1 ? 'question' : 'questions'} · 30:00`
                        : 'Select subject · 30:00'}
                    </span>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#1746a2] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#092c70] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1746a2] whitespace-nowrap shrink-0"
                  >
                    <span>Start Examination</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
