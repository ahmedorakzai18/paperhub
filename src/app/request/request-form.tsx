"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageActions } from "@/components/message-actions";
import {
  DEPARTMENTS,
  SAMPLE_COURSES,
  getDepartmentBySlug,
  getSemesterByValue,
} from "@/lib/catalog";

const DEFAULT_INSTITUTE = "IMSciences Peshawar";
const OTHER_INSTITUTE_OPTION = "Other institute";
const OTHER_DEPARTMENT_OPTION = "Other";
const NOT_SURE_OPTION = "Not sure";

const EXAM_TYPES = ["Midterm", "Final", "Quiz", "Assignment", "Other"] as const;

const YEARS = [
  "2026",
  "2025",
  "2024",
  "2023",
  "2022",
  "2021",
  "2020",
  "2019",
  "2018",
  NOT_SURE_OPTION,
];

const SEMESTERS = [
  "Semester I",
  "Semester II",
  "Semester III",
  "Semester IV",
  "Semester V",
  "Semester VI",
  "Semester VII",
  "Semester VIII",
  NOT_SURE_OPTION,
];

const STEPS = [
  { number: 1 as const, label: "Paper kahan ka hai" },
  { number: 2 as const, label: "Konsa paper" },
  { number: 3 as const, label: "Review & send" },
];

type StepNumber = 1 | 2 | 3;

type Errors = {
  department?: string;
  otherDepartment?: string;
  course?: string;
  examType?: string;
  replyEmail?: string;
};

export default function RequestForm() {
  const searchParams = useSearchParams();
  const initialDeptParam = searchParams.get("dept") ?? "";
  const initialDeptSlug = initialDeptParam
    ? getDepartmentBySlug(initialDeptParam)?.slug ?? ""
    : "";
  const initialCourse = searchParams.get("course") ?? "";
  const initialExamParam = searchParams.get("exam") ?? "";
  const initialExam = EXAM_TYPES.find(
    (option) => option.toLowerCase() === initialExamParam.toLowerCase(),
  ) ?? "";
  const initialYearParam = searchParams.get("year") ?? "";
  const initialYear = YEARS.includes(initialYearParam) ? initialYearParam : "";
  const initialSemesterParam = searchParams.get("semester") ?? "";
  const matchedSemester = initialSemesterParam
    ? getSemesterByValue(initialSemesterParam)?.label ?? ""
    : "";
  const initialSemester = SEMESTERS.includes(matchedSemester)
    ? matchedSemester
    : "";

  const [step, setStep] = useState<StepNumber>(1);
  const [stepTransitionCount, setStepTransitionCount] = useState(0);

  // Step 1
  const [instituteOption, setInstituteOption] = useState(DEFAULT_INSTITUTE);
  const [otherInstitute, setOtherInstitute] = useState("");
  const [departmentOption, setDepartmentOption] = useState(initialDeptSlug);
  const [otherDepartment, setOtherDepartment] = useState("");
  const [course, setCourse] = useState(initialCourse);

  // Step 2
  const [examType, setExamType] = useState(initialExam);
  const [year, setYear] = useState(initialYear);
  const [semester, setSemester] = useState(initialSemester);

  // Step 3 optional details
  const [moreDetailsOpen, setMoreDetailsOpen] = useState(false);
  const [teacher, setTeacher] = useState("");
  const [notes, setNotes] = useState("");
  const [replyEmail, setReplyEmail] = useState("");

  const [errors, setErrors] = useState<Errors>({});

  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const departmentRef = useRef<HTMLSelectElement | null>(null);
  const otherDepartmentRef = useRef<HTMLInputElement | null>(null);
  const courseRef = useRef<HTMLInputElement | null>(null);
  const firstExamTypeRef = useRef<HTMLInputElement | null>(null);
  const replyEmailRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (stepTransitionCount > 0) {
      stepHeadingRef.current?.focus();
    }
  }, [stepTransitionCount]);

  function goToStep(nextStep: StepNumber) {
    setStep(nextStep);
    setStepTransitionCount((count) => count + 1);
  }

  function clearError(key: keyof Errors) {
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function getResolvedInstitute(): string {
    if (instituteOption === OTHER_INSTITUTE_OPTION) {
      return otherInstitute.trim();
    }
    return instituteOption.trim();
  }

  function getResolvedDepartment(): string {
    if (departmentOption === OTHER_DEPARTMENT_OPTION) {
      return otherDepartment.trim();
    }
    const match = DEPARTMENTS.find(
      (department) => department.slug === departmentOption,
    );
    return match ? match.name : departmentOption.trim();
  }

  const resolvedInstitute = getResolvedInstitute();
  const resolvedDepartment = getResolvedDepartment();
  const trimmedCourse = course.trim();
  const realYear = year && year !== NOT_SURE_OPTION ? year : "";
  const realSemester = semester && semester !== NOT_SURE_OPTION ? semester : "";
  const trimmedTeacher = teacher.trim();
  const trimmedNotes = notes.trim();
  const trimmedEmail = replyEmail.trim();

  const subjectParts = [trimmedCourse, examType].filter(Boolean);
  const subject =
    subjectParts.length > 0
      ? `[Request] ${subjectParts.join(" — ")}${realYear ? ` (${realYear})` : ""}`
      : "[Request]";

  const bodyLines = ["Paper request for Purana Parcha", ""];
  if (resolvedInstitute) {
    bodyLines.push(`Institute: ${resolvedInstitute}`);
  }
  if (resolvedDepartment) {
    bodyLines.push(`Department: ${resolvedDepartment}`);
  }
  if (trimmedCourse) {
    bodyLines.push(`Course / subject: ${trimmedCourse}`);
  }
  if (examType) {
    bodyLines.push(`Exam type: ${examType}`);
  }
  if (realYear) {
    bodyLines.push(`Year: ${realYear}`);
  }
  if (realSemester) {
    bodyLines.push(`Semester: ${realSemester}`);
  }
  if (trimmedTeacher) {
    bodyLines.push(`Teacher: ${trimmedTeacher}`);
  }
  if (trimmedEmail) {
    bodyLines.push(`Reply email: ${trimmedEmail}`);
  }
  if (trimmedNotes) {
    bodyLines.push("", "Notes:", trimmedNotes);
  }
  const body = bodyLines.join("\n");

  function validateStep1(): boolean {
    const nextErrors: Errors = {};

    if (!departmentOption) {
      nextErrors.department = "Please select a department.";
    } else if (
      departmentOption === OTHER_DEPARTMENT_OPTION &&
      !otherDepartment.trim()
    ) {
      nextErrors.otherDepartment = "Please enter the department name.";
    }

    if (!course.trim()) {
      nextErrors.course = "Please enter the course or subject.";
    }

    setErrors((prev) => ({
      ...prev,
      department: nextErrors.department,
      otherDepartment: nextErrors.otherDepartment,
      course: nextErrors.course,
    }));

    if (nextErrors.department) {
      departmentRef.current?.focus();
      return false;
    }
    if (nextErrors.otherDepartment) {
      otherDepartmentRef.current?.focus();
      return false;
    }
    if (nextErrors.course) {
      courseRef.current?.focus();
      return false;
    }
    return true;
  }

  function validateStep2(): boolean {
    const nextErrors: Errors = {};

    if (!examType) {
      nextErrors.examType = "Please choose an exam type.";
    }

    setErrors((prev) => ({
      ...prev,
      examType: nextErrors.examType,
    }));

    if (nextErrors.examType) {
      firstExamTypeRef.current?.focus();
      return false;
    }
    return true;
  }

  function validateBeforeAction(): boolean {
    if (!departmentOption || (departmentOption === OTHER_DEPARTMENT_OPTION && !otherDepartment.trim()) || !course.trim()) {
      goToStep(1);
      window.setTimeout(() => {
        validateStep1();
      }, 0);
      return false;
    }

    if (!examType) {
      goToStep(2);
      window.setTimeout(() => {
        validateStep2();
      }, 0);
      return false;
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setMoreDetailsOpen(true);
      setErrors((prev) => ({
        ...prev,
        replyEmail: "Enter a valid email address or leave this blank.",
      }));
      window.setTimeout(() => {
        replyEmailRef.current?.focus();
      }, 0);
      return false;
    }

    clearError("replyEmail");
    return true;
  }

  function handleContinueFromStep1() {
    if (validateStep1()) {
      goToStep(2);
    }
  }

  function handleContinueFromStep2() {
    if (validateStep2()) {
      goToStep(3);
    }
  }

  const summaryRows: Array<{ label: string; value: string }> = [
    ...(resolvedInstitute
      ? [{ label: "Institute", value: resolvedInstitute }]
      : []),
    { label: "Department", value: resolvedDepartment || "Not selected" },
    { label: "Course / subject", value: trimmedCourse || "Not entered" },
    { label: "Exam type", value: examType || "Not selected" },
    ...(realYear ? [{ label: "Year", value: realYear }] : []),
    ...(realSemester ? [{ label: "Semester", value: realSemester }] : []),
    ...(trimmedTeacher ? [{ label: "Teacher", value: trimmedTeacher }] : []),
    ...(trimmedEmail ? [{ label: "Reply email", value: trimmedEmail }] : []),
    ...(trimmedNotes ? [{ label: "Notes", value: trimmedNotes }] : []),
  ];

  const currentStepInfo = STEPS[step - 1];

  return (
    <form
      noValidate
      onSubmit={(event) => event.preventDefault()}
      className="flex flex-col gap-5 border border-rule bg-surface p-4 sm:p-6"
    >
      {/* Progress */}
      <div className="flex flex-col gap-3 border-b border-rule pb-4">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-highlight-text">
            Step {step} of {STEPS.length}
          </p>
          <p className="text-xs text-ink-muted">{currentStepInfo.label}</p>
        </div>

        <ol
          aria-label="Request form progress"
          className="grid grid-cols-3 gap-2"
        >
          {STEPS.map((item) => {
            const isCurrent = item.number === step;
            const isDone = item.number < step;
            return (
              <li
                key={item.number}
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col gap-1.5"
              >
                <span
                  aria-hidden="true"
                  className={
                    isCurrent || isDone
                      ? "h-1.5 w-full rounded-full bg-highlight"
                      : "h-1.5 w-full rounded-full bg-rule"
                  }
                />
                <span
                  className={
                    isCurrent
                      ? "text-xs font-semibold text-ink"
                      : isDone
                        ? "text-xs font-medium text-ink-secondary"
                        : "text-xs text-ink-muted"
                  }
                >
                  {item.number}. {item.label}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Step Heading */}
      <h2
        ref={stepHeadingRef}
        tabIndex={-1}
        className="text-lg font-semibold tracking-tight text-ink focus:outline-none sm:text-xl"
      >
        {currentStepInfo.label}
      </h2>

      {/* Step 1: Paper kahan ka hai */}
      {step === 1 && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="request-institute"
              className="text-sm font-medium text-ink"
            >
              Institute{" "}
              <span className="font-normal text-ink-muted">(optional)</span>
            </label>
            <select
              id="request-institute"
              value={instituteOption}
              onChange={(event) => setInstituteOption(event.target.value)}
              className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
            >
              <option value={DEFAULT_INSTITUTE}>{DEFAULT_INSTITUTE}</option>
              <option value={OTHER_INSTITUTE_OPTION}>
                {OTHER_INSTITUTE_OPTION}
              </option>
            </select>
          </div>

          {instituteOption === OTHER_INSTITUTE_OPTION && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="request-other-institute"
                className="text-sm font-medium text-ink"
              >
                Institute name{" "}
                <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <input
                id="request-other-institute"
                type="text"
                value={otherInstitute}
                onChange={(event) => setOtherInstitute(event.target.value)}
                placeholder="Type your university or college name"
                className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="request-department"
              className="text-sm font-medium text-ink"
            >
              Department <span className="text-highlight-text">*</span>
            </label>
            <select
              ref={departmentRef}
              id="request-department"
              required
              aria-required="true"
              value={departmentOption}
              onChange={(event) => {
                setDepartmentOption(event.target.value);
                clearError("department");
                clearError("otherDepartment");
              }}
              aria-invalid={Boolean(errors.department)}
              aria-describedby={
                errors.department ? "request-department-error" : undefined
              }
              className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
            >
              <option value="">Select department</option>
              {DEPARTMENTS.map((department) => (
                <option key={department.slug} value={department.slug}>
                  {department.name}
                </option>
              ))}
              <option value={OTHER_DEPARTMENT_OPTION}>
                {OTHER_DEPARTMENT_OPTION}
              </option>
            </select>
            {errors.department && (
              <p
                id="request-department-error"
                role="alert"
                className="text-xs font-medium text-highlight-text"
              >
                {errors.department}
              </p>
            )}
          </div>

          {departmentOption === OTHER_DEPARTMENT_OPTION && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="request-other-department"
                className="text-sm font-medium text-ink"
              >
                Department name <span className="text-highlight-text">*</span>
              </label>
              <input
                ref={otherDepartmentRef}
                id="request-other-department"
                type="text"
                required
                aria-required="true"
                value={otherDepartment}
                onChange={(event) => {
                  setOtherDepartment(event.target.value);
                  clearError("otherDepartment");
                }}
                aria-invalid={Boolean(errors.otherDepartment)}
                aria-describedby={
                  errors.otherDepartment
                    ? "request-other-department-error"
                    : undefined
                }
                placeholder="Type the department name"
                className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
              />
              {errors.otherDepartment && (
                <p
                  id="request-other-department-error"
                  role="alert"
                  className="text-xs font-medium text-highlight-text"
                >
                  {errors.otherDepartment}
                </p>
              )}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="request-course"
              className="text-sm font-medium text-ink"
            >
              Course / subject <span className="text-highlight-text">*</span>
            </label>
            <input
              ref={courseRef}
              id="request-course"
              type="text"
              list="request-course-suggestions"
              required
              aria-required="true"
              value={course}
              onChange={(event) => {
                setCourse(event.target.value);
                clearError("course");
              }}
              aria-invalid={Boolean(errors.course)}
              aria-describedby={
                errors.course
                  ? "request-course-hint request-course-error"
                  : "request-course-hint"
              }
              placeholder="e.g. Data Structures"
              className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
            />
            <datalist id="request-course-suggestions">
              {SAMPLE_COURSES.map((courseName) => (
                <option key={courseName} value={courseName} />
              ))}
            </datalist>
            <p id="request-course-hint" className="text-xs text-ink-muted">
              Start typing to pick from sample catalog courses, or enter any
              course name.
            </p>
            {errors.course && (
              <p
                id="request-course-error"
                role="alert"
                className="text-xs font-medium text-highlight-text"
              >
                {errors.course}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2.5 border-t border-rule pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleContinueFromStep1}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-5 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Konsa paper */}
      {step === 2 && (
        <div className="flex flex-col gap-5">
          <fieldset
            aria-invalid={Boolean(errors.examType)}
            aria-describedby={
              errors.examType ? "request-exam-type-error" : undefined
            }
            className="flex flex-col gap-2"
          >
            <legend className="text-sm font-medium text-ink">
              Exam type <span className="text-highlight-text">*</span>
            </legend>

            <div className="grid grid-cols-2 gap-2.5 pt-1 sm:grid-cols-3">
              {EXAM_TYPES.map((option, index) => {
                const selected = examType === option;
                const optionId = `request-exam-${option.toLowerCase()}`;
                return (
                  <label
                    key={option}
                    htmlFor={optionId}
                    className={
                      selected
                        ? "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border-2 border-highlight bg-highlight-soft px-3 py-2.5 text-sm font-semibold text-ink transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring"
                        : "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-control border border-rule-strong bg-background px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus-ring"
                    }
                  >
                    <input
                      ref={index === 0 ? firstExamTypeRef : undefined}
                      id={optionId}
                      type="radio"
                      name="examType"
                      value={option}
                      checked={selected}
                      onChange={() => {
                        setExamType(option);
                        clearError("examType");
                      }}
                      className="sr-only"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>

            {errors.examType && (
              <p
                id="request-exam-type-error"
                role="alert"
                className="text-xs font-medium text-highlight-text"
              >
                {errors.examType}
              </p>
            )}
          </fieldset>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="request-year"
                className="text-sm font-medium text-ink"
              >
                Year{" "}
                <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <select
                id="request-year"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
              >
                <option value="">Select year (optional)</option>
                {YEARS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="request-semester"
                className="text-sm font-medium text-ink"
              >
                Semester{" "}
                <span className="font-normal text-ink-muted">(optional)</span>
              </label>
              <select
                id="request-semester"
                value={semester}
                onChange={(event) => setSemester(event.target.value)}
                className="min-h-11 rounded-control border border-rule-strong bg-background px-3 py-2 text-sm text-ink"
              >
                <option value="">Select semester (optional)</option>
                {SEMESTERS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-rule pt-4 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handleContinueFromStep2}
              className="inline-flex min-h-11 items-center justify-center rounded-control bg-highlight px-5 py-2 text-sm font-semibold text-highlight-ink transition-colors hover:bg-highlight-hover"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Optional details + summary + actions */}
      {step === 3 && (
        <div className="flex flex-col gap-5">
          {/* Collapsed optional details */}
          <div className="border border-rule bg-background">
            <button
              type="button"
              aria-expanded={moreDetailsOpen}
              aria-controls="request-more-details"
              onClick={() => setMoreDetailsOpen((open) => !open)}
              className="flex min-h-12 w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-surface-subtle"
            >
              <span>Add more details (optional)</span>
              <span aria-hidden="true" className="text-xs text-ink-secondary">
                {moreDetailsOpen ? "Hide" : "Show"}
              </span>
            </button>

            {moreDetailsOpen && (
              <div
                id="request-more-details"
                className="flex flex-col gap-4 border-t border-rule p-4"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="request-teacher"
                      className="text-sm font-medium text-ink"
                    >
                      Teacher{" "}
                      <span className="font-normal text-ink-muted">
                        (optional)
                      </span>
                    </label>
                    <input
                      id="request-teacher"
                      type="text"
                      value={teacher}
                      onChange={(event) => setTeacher(event.target.value)}
                      placeholder="Instructor name if known"
                      className="min-h-11 rounded-control border border-rule-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="request-email"
                      className="text-sm font-medium text-ink"
                    >
                      Reply email{" "}
                      <span className="font-normal text-ink-muted">
                        (optional)
                      </span>
                    </label>
                    <input
                      ref={replyEmailRef}
                      id="request-email"
                      type="email"
                      autoComplete="email"
                      value={replyEmail}
                      onChange={(event) => {
                        setReplyEmail(event.target.value);
                        clearError("replyEmail");
                      }}
                      aria-invalid={Boolean(errors.replyEmail)}
                      aria-describedby={
                        errors.replyEmail ? "request-email-error" : undefined
                      }
                      placeholder="you@example.com"
                      className="min-h-11 rounded-control border border-rule-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
                    />
                    {errors.replyEmail && (
                      <p
                        id="request-email-error"
                        role="alert"
                        className="text-xs font-medium text-highlight-text"
                      >
                        {errors.replyEmail}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="request-notes"
                    className="text-sm font-medium text-ink"
                  >
                    Notes{" "}
                    <span className="font-normal text-ink-muted">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    id="request-notes"
                    rows={3}
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Section, session (Fall/Spring), or any other helpful detail."
                    className="min-h-24 rounded-control border border-rule-strong bg-surface px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-ink-muted"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <section
            aria-labelledby="request-summary-heading"
            className="flex flex-col gap-3 border border-rule bg-surface-subtle p-4"
          >
            <div className="flex items-baseline justify-between gap-2">
              <h3
                id="request-summary-heading"
                className="text-sm font-semibold text-ink"
              >
                Request summary
              </h3>
              <button
                type="button"
                onClick={() => goToStep(1)}
                className="inline-flex min-h-11 items-center text-xs font-medium text-highlight-text underline underline-offset-2 sm:min-h-0"
              >
                Edit details
              </button>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-2">
              {summaryRows.map((row) => (
                <div key={row.label} className="min-w-0">
                  <dt className="text-xs text-ink-muted">{row.label}</dt>
                  <dd className="font-medium text-ink break-words whitespace-pre-line">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <MessageActions
            subject={subject}
            body={body}
            onBeforeAction={validateBeforeAction}
            showPreview
          />

          <div className="flex flex-col gap-2.5 sm:flex-row sm:justify-start">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex min-h-11 items-center justify-center rounded-control border border-rule-strong bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-surface-subtle"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
