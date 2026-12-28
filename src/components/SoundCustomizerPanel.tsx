import React from 'react';
import { Volume2, VolumeX, Play } from 'lucide-react';
import { SoundProfile, UiLanguage } from '../types/typing';
import { SOUND_THEMES, playKeySound } from '../utils/sound';

interface SoundCustomizerPanelProps {
  uiLang: UiLanguage;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  soundVolume: number;
  errorSoundEnabled: boolean;
  onChange: (patch: {
    soundEnabled?: boolean;
    soundProfile?: SoundProfile;
    soundVolume?: number;
    errorSoundEnabled?: boolean;
  }) => void;
}

export const SoundCustomizerPanel: React.FC<SoundCustomizerPanelProps> = ({
  uiLang,
  soundEnabled,
  soundProfile,
  soundVolume,
  errorSoundEnabled,
  onChange,
}) => {
  const km = uiLang === 'km';
  const volumePct = Math.round(soundVolume * 100);

  return (
    <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 dark:border-slate-700 dark:bg-slate-800/70">
      {/* Header + Master Toggle */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-800 dark:text-slate-100">
          {soundEnabled ? (
            <Volume2 className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          ) : (
            <VolumeX className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
          )}
          <span>{km ? 'ការកំណត់សំឡេងក្តាចុច' : 'Sound Customizer'}</span>
        </div>
        <button
          type="button"
          onClick={() => onChange({ soundEnabled: !soundEnabled })}
          aria-pressed={soundEnabled}
          className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
            soundEnabled
              ? 'bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400'
              : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-300 dark:hover:bg-slate-600'
          }`}
        >
          {soundEnabled ? (km ? 'បើក' : 'On') : km ? 'បិទ' : 'Muted'}
        </button>
      </div>

      {/* Sound Theme List with Preview Buttons */}
      <div className="space-y-1">
        {SOUND_THEMES.map((theme) => {
          const isSelected = soundEnabled && soundProfile === theme.id;
          return (
            <div
              key={theme.id}
              className={`flex items-center justify-between gap-2 rounded-lg border px-2 py-1.5 transition-colors ${
                isSelected
                  ? 'border-blue-300 bg-white text-blue-900 shadow-xs dark:border-blue-500/70 dark:bg-slate-900 dark:text-blue-200'
                  : 'border-transparent bg-white/60 text-slate-700 hover:border-slate-200 hover:bg-white dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:bg-slate-900'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  onChange({ soundEnabled: true, soundProfile: theme.id });
                  playKeySound('hit', true, {
                    profile: theme.id,
                    volume: soundVolume,
                  });
                }}
                aria-pressed={isSelected}
                className="min-w-0 flex-1 text-left"
              >
                <div className="truncate text-[11px] font-semibold">
                  {km ? theme.labelKm : theme.labelEn}
                </div>
                <div className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                  {km ? theme.descKm : theme.descEn}
                </div>
              </button>
              <button
                type="button"
                onClick={() =>
                  playKeySound('hit', true, {
                    profile: theme.id,
                    volume: soundVolume,
                  })
                }
                aria-label={
                  km
                    ? `សាកល្បងសំឡេង ${theme.labelKm}`
                    : `Preview ${theme.labelEn} sound`
                }
                title={km ? 'សាកល្បង' : 'Preview'}
                className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-blue-500 dark:hover:bg-slate-700 dark:hover:text-blue-300"
              >
                <Play className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Volume Slider */}
      <div className="space-y-1 pt-0.5">
        <div className="flex items-center justify-between text-[10.5px]">
          <label htmlFor="sound-volume-slider" className="font-medium text-slate-600 dark:text-slate-300">
            {km ? 'កម្រិតសំឡេង' : 'Volume'}
          </label>
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200 tabular-nums">
            {soundEnabled ? `${volumePct}%` : '0%'}
          </span>
        </div>
        <input
          id="sound-volume-slider"
          type="range"
          min={10}
          max={100}
          step={5}
          value={volumePct}
          disabled={!soundEnabled}
          onChange={(e) => {
            const nextVol = Math.max(0.1, Math.min(1, Number(e.target.value) / 100));
            onChange({ soundVolume: nextVol });
          }}
          className="h-1.5 w-full cursor-pointer accent-blue-600 disabled:opacity-40"
        />
      </div>

      {/* Error Sound Toggle */}
      <label className="flex cursor-pointer items-center justify-between text-[10.5px] text-slate-600 dark:text-slate-300">
        <span>{km ? 'សំឡេងដាស់តឿនពេលវាយខុស' : 'Error feedback tone'}</span>
        <input
          type="checkbox"
          checked={errorSoundEnabled}
          disabled={!soundEnabled}
          onChange={() => onChange({ errorSoundEnabled: !errorSoundEnabled })}
          className="h-3.5 w-3.5 rounded border-slate-300 text-blue-600 focus:ring-blue-500 disabled:opacity-40 dark:border-slate-600 dark:bg-slate-800"
        />
      </label>
    </div>
  );
};
