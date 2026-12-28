import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Volume2, VolumeX } from 'lucide-react';
import { SoundProfile, UiLanguage } from '../types/typing';
import { SOUND_THEMES, playKeySound } from '../utils/sound';

interface SoundThemePickerProps {
  uiLang: UiLanguage;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  onChange: (patch: { soundEnabled?: boolean; soundProfile?: SoundProfile }) => void;
  onAfterSelect?: () => void;
  compact?: boolean;
}

export const SoundThemePicker: React.FC<SoundThemePickerProps> = ({
  uiLang,
  soundEnabled,
  soundProfile,
  onChange,
  onAfterSelect,
  compact = false,
}) => {
  const km = uiLang === 'km';
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const activeTheme =
    SOUND_THEMES.find((t) => t.id === soundProfile) || SOUND_THEMES[0];

  const activeLabel = !soundEnabled
    ? km
      ? 'បិទសំឡេង'
      : 'Muted'
    : km
    ? activeTheme.labelKm
    : activeTheme.labelEn;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-haspopup="listbox"
        aria-expanded={open}
        title={km ? 'ជ្រើសរើសប្រភេទសំឡេងក្តាចុច' : 'Select typing sound theme'}
        className={`font-khmer-ui inline-flex items-center gap-1.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
          compact ? 'h-8.5 px-2.5' : 'h-10 px-3'
        } ${
          soundEnabled
            ? 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-slate-800'
            : 'border-slate-200 bg-white text-slate-400 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500 dark:hover:text-slate-300'
        }`}
      >
        {soundEnabled ? (
          <Volume2 className="h-4 w-4 text-blue-600 dark:text-sky-400 shrink-0" />
        ) : (
          <VolumeX className="h-4 w-4 shrink-0" />
        )}
        <span className={compact ? 'hidden sm:inline' : 'hidden lg:inline'}>
          {activeLabel}
        </span>
        <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
      </button>

      {open && (
        <div
          onClick={(e) => e.stopPropagation()}
          role="listbox"
          aria-label={km ? 'ប្រភេទសំឡេង' : 'Sound themes'}
          className="font-khmer-ui absolute right-0 sm:left-0 sm:right-auto top-full mt-1.5 z-50 w-64 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="px-2.5 py-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
            {km ? 'ជ្រើសរើសសំឡេងក្តាចុច' : 'Keyboard Sound Theme'}
          </div>

          <div className="space-y-0.5">
            {SOUND_THEMES.map((theme) => {
              const selected = soundEnabled && soundProfile === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => {
                    onChange({ soundEnabled: true, soundProfile: theme.id });
                    playKeySound('hit', true, { profile: theme.id });
                    setOpen(false);
                    onAfterSelect?.();
                  }}
                  className={`flex w-full items-start justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                    selected
                      ? 'bg-blue-50 text-blue-800 dark:bg-blue-950/70 dark:text-sky-300'
                      : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <div>
                    <div className="text-xs font-semibold">
                      {km ? theme.labelKm : theme.labelEn}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      {km ? theme.descKm : theme.descEn}
                    </div>
                  </div>
                  {selected && <Check className="mt-0.5 h-3.5 w-3.5 text-blue-600 dark:text-sky-400 shrink-0" />}
                </button>
              );
            })}

            <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />

            <button
              type="button"
              role="option"
              aria-selected={!soundEnabled}
              onClick={() => {
                onChange({ soundEnabled: false });
                setOpen(false);
                onAfterSelect?.();
              }}
              className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                !soundEnabled
                  ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <VolumeX className="h-3.5 w-3.5" />
                <span>{km ? 'បិទសំឡេងទាំងអស់' : 'Mute Sound Effects'}</span>
              </span>
              {!soundEnabled && <Check className="h-3.5 w-3.5 text-slate-700 dark:text-slate-200" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
