import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Phone,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { LearnerGender, UiLanguage } from '../types/typing';
import { validatePhoneNumber } from '../utils/adminUserMetrics';

interface UserRegistrationModalProps {
  uiLang: UiLanguage;
  learnerId: string | null;
  initialStudentName: string;
  initialGender: LearnerGender;
  initialPhoneNumber: string;
  initialSchoolName: string;
  bestWpm: number;
  totalSessions: number;
  arcadeHighScore: number;
  onRegisterDirect: (
    studentName: string,
    gender: LearnerGender,
    phoneNumber: string,
    schoolName: string,
    uiLanguage: UiLanguage,
    asNewUser: boolean
  ) => Promise<void>;
  onClose: () => void;
}

export const UserRegistrationModal: React.FC<UserRegistrationModalProps> = ({
  uiLang,
  learnerId,
  initialStudentName,
  initialGender,
  initialPhoneNumber,
  initialSchoolName,
  bestWpm,
  totalSessions,
  arcadeHighScore,
  onRegisterDirect,
  onClose,
}) => {
  const km = uiLang === 'km';
  const isRegistered = Boolean(learnerId);

  const [studentName, setStudentName] = useState<string>(initialStudentName || '');
  const [gender, setGender] = useState<LearnerGender>(initialGender || '');
  const [phoneNumber, setPhoneNumber] = useState<string>(initialPhoneNumber || '');
  const [schoolName, setSchoolName] = useState<string>(initialSchoolName || '');
  const [selectedLang, setSelectedLang] = useState<UiLanguage>(uiLang);
  const [switchingToNewUser, setSwitchingToNewUser] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!switchingToNewUser) {
      setStudentName(initialStudentName || '');
      setGender(initialGender || '');
      setPhoneNumber(initialPhoneNumber || '');
      setSchoolName(initialSchoolName || '');
    }
  }, [initialStudentName, initialGender, initialPhoneNumber, initialSchoolName, switchingToNewUser]);

  useEffect(() => {
    setSelectedLang(uiLang);
  }, [uiLang]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = studentName.trim();
    if (!trimmedName) {
      setValidationError(
        km
          ? 'សូមបញ្ចូលឈ្មោះពេញរបស់អ្នកប្រើប្រាស់ជាមុនសិន។'
          : 'Please enter a full name before registering.'
      );
      return;
    }

    if (gender !== 'male' && gender !== 'female') {
      setValidationError(
        km
          ? 'សូមជ្រើសរើសភេទ (ប្រុស ឬ ស្រី)។'
          : 'Please select a gender (Male or Female).'
      );
      return;
    }

    const phoneCheck = validatePhoneNumber(phoneNumber);
    if (!phoneCheck.valid) {
      setValidationError(
        km
          ? 'សូមបញ្ចូលលេខទូរស័ព្ទឱ្យបានត្រឹមត្រូវ (ឧ. 012 345 678)។'
          : 'Please enter a valid phone number (e.g. 012 345 678).'
      );
      return;
    }

    setValidationError(null);
    setSubmitError(null);
    setSavedNotice(null);
    setSubmitting(true);

    const createFreshUser = !isRegistered || switchingToNewUser;
    try {
      await onRegisterDirect(
        trimmedName,
        gender,
        phoneCheck.normalized,
        schoolName.trim(),
        selectedLang,
        createFreshUser
      );
      setPhoneNumber(phoneCheck.normalized);
      setSwitchingToNewUser(false);
      setSavedNotice(
        createFreshUser
          ? km
            ? `បានចុះឈ្មោះ «${trimmedName}» ដោយជោគជ័យ!`
            : `Registered "${trimmedName}" successfully!`
          : km
          ? 'បានរក្សាទុកការកែប្រែព័ត៌មានរួចរាល់!'
          : 'Profile updated successfully!'
      );
    } catch (err) {
      const raw = err instanceof Error ? err.message : String(err);
      let detail = raw;
      try {
        const parsed = JSON.parse(raw) as { error?: string };
        if (typeof parsed?.error === 'string' && parsed.error.trim()) {
          detail = parsed.error;
        }
      } catch {
        // plain error string
      }
      const lower = detail.toLowerCase();
      if (lower.includes('quota exceeded')) {
        setSubmitError(
          km
            ? 'ប្រព័ន្ធផ្ទុកទិន្នន័យពេញកូតាប្រចាំថ្ងៃហើយ។ សូមព្យាយាមម្តងទៀតនៅថ្ងៃស្អែក។'
            : 'Daily database quota exceeded. Please try again tomorrow.'
        );
      } else if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
        setSubmitError(
          km
            ? 'មិនអាចភ្ជាប់អ៊ីនធឺណិតបានទេ។ សូមពិនិត្យការតភ្ជាប់ រួចព្យាយាមម្តងទៀត។'
            : 'Unable to reach the server. Please check your connection and try again.'
        );
      } else if (lower.includes('permission')) {
        setSubmitError(
          km
            ? 'សូមពិនិត្យព័ត៌មានឈ្មោះ ភេទ និងលេខទូរស័ព្ទម្តងទៀត (មិនមានសិទ្ធិរក្សាទុក)។'
            : 'Permission denied while saving. Please double-check your name, gender, and phone number.'
        );
      } else {
        setSubmitError(
          km
            ? `មិនអាចរក្សាទុកការចុះឈ្មោះបានទេ (${detail.slice(0, 100)})`
            : `Could not complete registration (${detail.slice(0, 100)})`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartAnotherUser = () => {
    setSwitchingToNewUser(true);
    setStudentName('');
    setGender('');
    setPhoneNumber('');
    setSchoolName('');
    setValidationError(null);
    setSubmitError(null);
    setSavedNotice(null);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="registration-modal-title"
      className="font-khmer-ui fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        data-testid="user-registration-modal"
        onClick={(e) => e.stopPropagation()}
        className="my-auto max-h-[calc(100vh-2rem)] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 text-blue-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-400">
              {isRegistered && !switchingToNewUser ? (
                <UserCheck className="h-5 w-5" />
              ) : (
                <UserPlus className="h-5 w-5" />
              )}
            </div>
            <div>
              <h2
                id="registration-modal-title"
                className="text-base font-bold text-slate-900 dark:text-slate-100"
              >
                {switchingToNewUser
                  ? km
                    ? 'ចុះឈ្មោះអ្នកប្រើប្រាស់ថ្មីម្នាក់ទៀត'
                    : 'Register Another Learner'
                  : isRegistered
                  ? km
                    ? 'ព័ត៌មានអ្នកប្រើប្រាស់ដែលបានចុះឈ្មោះ'
                    : 'Registered Learner Profile'
                  : km
                  ? 'ចុះឈ្មោះអ្នកប្រើប្រាស់'
                  : 'Register Learner Account'}
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {km
                  ? 'បំពេញឈ្មោះ ភេទ និងលេខទូរស័ព្ទ ដោយមិនចាំបាច់ប្រើ Gmail ឡើយ'
                  : 'Enter your name, gender, and phone number — no Gmail required'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={km ? 'បិទផ្ទាំងចុះឈ្មោះ' : 'Close registration dialog'}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {isRegistered && !switchingToNewUser && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 text-xs dark:border-slate-800">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span className="font-medium">
                {km ? 'បានចុះឈ្មោះក្នុងប្រព័ន្ធរួចរាល់' : 'Registered in System'}
              </span>
            </div>
            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              <span>{bestWpm} WPM</span>
              <span aria-hidden="true">·</span>
              <span>
                {totalSessions} {km ? 'វគ្គ' : 'sessions'}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {arcadeHighScore} {km ? 'ពិន្ទុ' : 'pts'}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="reg-student-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {km ? 'ឈ្មោះអ្នកប្រើប្រាស់' : 'Full Name'}{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              id="reg-student-name"
              data-testid="reg-student-name"
              type="text"
              maxLength={100}
              value={studentName}
              onChange={(e) => {
                setStudentName(e.target.value);
                setValidationError(null);
                setSavedNotice(null);
              }}
              placeholder={km ? 'ឧ. សុខ ដារ៉ា ឬ Sok Dara' : 'e.g. Sok Dara'}
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {km ? 'ភេទ' : 'Gender'} <span className="text-rose-600">*</span>
              </span>
              <div
                role="group"
                aria-label={km ? 'ភេទ' : 'Gender'}
                className="mt-1.5 grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  data-testid="reg-gender-male"
                  aria-pressed={gender === 'male'}
                  onClick={() => {
                    setGender('male');
                    setValidationError(null);
                    setSavedNotice(null);
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    gender === 'male'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {km ? 'ប្រុស' : 'Male'}
                </button>
                <button
                  type="button"
                  data-testid="reg-gender-female"
                  aria-pressed={gender === 'female'}
                  onClick={() => {
                    setGender('female');
                    setValidationError(null);
                    setSavedNotice(null);
                  }}
                  className={`rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    gender === 'female'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 dark:border-sky-400 dark:bg-sky-950/60 dark:text-sky-300'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-white dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {km ? 'ស្រី' : 'Female'}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="reg-phone-number"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                {km ? 'លេខទូរស័ព្ទ' : 'Phone Number'}{' '}
                <span className="text-rose-600">*</span>
              </label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="reg-phone-number"
                  data-testid="reg-phone-number"
                  type="tel"
                  inputMode="tel"
                  maxLength={25}
                  value={phoneNumber}
                  onChange={(e) => {
                    setPhoneNumber(e.target.value);
                    setValidationError(null);
                    setSavedNotice(null);
                  }}
                  placeholder={km ? '012 345 678' : '012 345 678'}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 font-mono text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
                />
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-school-name"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              {km
                ? 'សាលារៀន / ថ្នាក់ / អង្គភាព (ស្រេចចិត្ត)'
                : 'School / Class / Organization (Optional)'}
            </label>
            <input
              id="reg-school-name"
              data-testid="reg-school-name"
              type="text"
              maxLength={120}
              value={schoolName}
              onChange={(e) => {
                setSchoolName(e.target.value);
                setSavedNotice(null);
              }}
              placeholder={
                km
                  ? 'ឧ. មជ្ឈមណ្ឌលបណ្តុះបណ្តាល អ អិល ស៊ី'
                  : 'e.g. RLC Training Center'
              }
              className="mt-1.5 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {km ? 'ភាសាប្រើប្រាស់' : 'Interface Language'}
            </span>
            <div className="mt-1.5 inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setSelectedLang('km')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedLang === 'km'
                    ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-800 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                ភាសាខ្មែរ
              </button>
              <button
                type="button"
                onClick={() => setSelectedLang('en')}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  selectedLang === 'en'
                    ? 'bg-white text-blue-700 shadow-2xs dark:bg-slate-800 dark:text-sky-400'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                English
              </button>
            </div>
          </div>

          {(validationError || submitError) && (
            <div
              role="alert"
              data-testid="reg-error-alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{validationError || submitError}</span>
            </div>
          )}

          {savedNotice && (
            <div
              role="status"
              data-testid="reg-success-notice"
              className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="submit"
                disabled={submitting}
                data-testid="reg-direct-submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <UserPlus className="h-4 w-4" />
                <span>
                  {submitting
                    ? km
                      ? 'កំពុងរក្សាទុក...'
                      : 'Saving...'
                    : !isRegistered || switchingToNewUser
                    ? km
                      ? 'ចុះឈ្មោះអ្នកប្រើប្រាស់'
                      : 'Register User'
                    : km
                    ? 'រក្សាទុកការកែប្រែ'
                    : 'Save Profile'}
                </span>
              </button>

              {isRegistered && !switchingToNewUser && (
                <button
                  type="button"
                  onClick={handleStartAnotherUser}
                  data-testid="reg-switch-new-user"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>{km ? 'ចុះឈ្មោះអ្នកប្រើថ្មី' : 'New Student'}</span>
                </button>
              )}

              {switchingToNewUser && (
                <button
                  type="button"
                  onClick={() => setSwitchingToNewUser(false)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {km ? 'បោះបង់' : 'Cancel'}
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {km ? 'បិទ' : 'Close'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

