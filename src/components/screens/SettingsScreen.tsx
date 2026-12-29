import { useState } from 'react';
import {
  Map,
  Monitor,
  Settings,
  Trash2,
  Video,
  Volume2,
  Wifi,
} from 'lucide-react';
import type {
  DashboardTheme,
  DashcamResolution,
  GSensorSensitivity,
  MotoSettings,
  SettingsCategory,
} from '../../types/moto';

interface SettingsScreenProps {
  settings: MotoSettings;
  snapshotCount: number;
  onUpdate: <K extends keyof MotoSettings>(key: K, value: MotoSettings[K]) => void;
  onClearSnapshots: () => void;
}

const CATEGORIES: Array<{
  id: SettingsCategory;
  label: string;
  icon: typeof Monitor;
}> = [
  { id: 'tampilan', label: 'Tampilan', icon: Monitor },
  { id: 'suara', label: 'Suara & Audio', icon: Volume2 },
  { id: 'konektivitas', label: 'Konektivitas', icon: Wifi },
  { id: 'peta', label: 'Peta & Navigasi', icon: Map },
  { id: 'perekaman', label: 'Perekaman', icon: Video },
];

const THEMES: Array<{
  id: DashboardTheme;
  label: string;
  arcColor: string;
  glow: string;
}> = [
  { id: 'neon', label: 'Neon', arcColor: '#00d4ff', glow: 'from-sky-500/35 to-blue-950' },
  { id: 'racing', label: 'Racing', arcColor: '#f43f5e', glow: 'from-rose-500/35 via-sky-600/20 to-slate-950' },
  { id: 'minimalis', label: 'Minimalis', arcColor: '#cbd5e1', glow: 'from-slate-500/25 to-slate-950' },
];

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (val: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 ${
        checked ? 'bg-sky-500' : 'bg-slate-400 dark:bg-slate-700'
      }`}
    >
      <span
        className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export function SettingsScreen({
  settings,
  snapshotCount,
  onUpdate,
  onClearSnapshots,
}: SettingsScreenProps) {
  const [category, setCategory] = useState<SettingsCategory>('tampilan');

  return (
    <div className="flex flex-col h-full w-full p-4 sm:p-6 gap-4 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/40 flex items-center justify-center">
          <Settings className="w-5 h-5 text-sky-500 dark:text-cyan-300" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-wider text-slate-900 dark:text-white uppercase">
          Pengaturan
        </h1>
      </div>

      {/* 2-Column Split */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-5 min-h-0">
        {/* Left Sidebar */}
        <nav className="flex md:flex-col gap-1.5 overflow-x-auto no-scrollbar md:border-r md:border-slate-200 dark:md:border-cyan-400/20 md:pr-4">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-sky-500 text-white shadow-[0_0_20px_-4px_rgba(14,165,233,0.65)]'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-cyan-500/10'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Content Pane */}
        <div className="rounded-2xl border border-slate-200 dark:border-cyan-400/25 bg-white/80 dark:bg-[#071529]/75 p-5 sm:p-6 flex flex-col gap-6 overflow-y-auto no-scrollbar">
          {category === 'tampilan' && (
            <>
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-3">
                  Tema Dashboard
                </h2>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                  {THEMES.map((t) => {
                    const selected = settings.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onUpdate('theme', t.id)}
                        className={`group flex flex-col items-center gap-2 p-2 rounded-2xl border-2 transition-all cursor-pointer ${
                          selected
                            ? 'border-sky-400 shadow-[0_0_20px_rgba(56,189,248,0.4)] bg-sky-500/10'
                            : 'border-slate-300 dark:border-slate-700 hover:border-sky-400/50'
                        }`}
                      >
                        <div className={`w-full h-16 sm:h-20 rounded-xl bg-gradient-to-b ${t.glow} flex items-center justify-center border border-white/10`}>
                          <svg viewBox="0 0 80 48" className="w-16 h-10">
                            <path
                              d="M 10 42 A 30 30 0 0 1 70 42"
                              fill="none"
                              stroke={t.arcColor}
                              strokeWidth="4.5"
                              strokeLinecap="round"
                            />
                            <text
                              x="40"
                              y="38"
                              textAnchor="middle"
                              fill="#ffffff"
                              fontSize="15"
                              fontWeight="700"
                              className="font-display italic"
                            >
                              68
                            </text>
                          </svg>
                        </div>
                        <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {t.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    Mode Malam
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Gunakan tampilan gelap kontras tinggi untuk berkendara malam
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.darkMode}
                  onChange={(val) => onUpdate('darkMode', val)}
                  label="Mode Malam"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Satuan Kecepatan
                </p>
                <div className="inline-flex p-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  {(['km/h', 'mph'] as const).map((unit) => (
                    <button
                      key={unit}
                      type="button"
                      onClick={() => onUpdate('speedUnit', unit)}
                      className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                        settings.speedUnit === unit
                          ? 'bg-sky-500 text-white shadow'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {unit}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {category === 'suara' && (
            <>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    Volume Utama
                  </p>
                  <span className="font-mono-num text-sm font-semibold text-sky-600 dark:text-cyan-300">
                    {settings.masterVolume}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={settings.masterVolume}
                  onChange={(e) => onUpdate('masterVolume', Number(e.target.value))}
                  className="moto-slider w-full h-2 rounded-full bg-slate-300 dark:bg-slate-700"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    Suara Mesin Virtual
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Hasilkan suara synth elektrik mengikuti kecepatan motor
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.virtualEngineSound}
                  onChange={(v) => onUpdate('virtualEngineSound', v)}
                  label="Suara Mesin Virtual"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Peringatan Batas Kecepatan
                </p>
                <ToggleSwitch
                  checked={settings.speedWarning}
                  onChange={(v) => onUpdate('speedWarning', v)}
                  label="Peringatan Batas Kecepatan"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Beep Navigasi & Mode
                </p>
                <ToggleSwitch
                  checked={settings.navBeep}
                  onChange={(v) => onUpdate('navBeep', v)}
                  label="Beep Navigasi"
                />
              </div>
            </>
          )}

          {category === 'konektivitas' && (
            <>
              <div className="flex items-center justify-between gap-4 py-2">
                <div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    Bluetooth Intercom & HP
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Status: {settings.bluetooth ? 'Terhubung' : 'Nonaktif'}
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.bluetooth}
                  onChange={(v) => onUpdate('bluetooth', v)}
                  label="Bluetooth"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <div>
                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                    Wi-Fi Hotspot
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Sinkronisasi peta dan cadangan klip dashcam
                  </p>
                </div>
                <ToggleSwitch
                  checked={settings.wifi}
                  onChange={(v) => onUpdate('wifi', v)}
                  label="Wi-Fi"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Notifikasi Panggilan
                </p>
                <ToggleSwitch
                  checked={settings.callNotifications}
                  onChange={(v) => onUpdate('callNotifications', v)}
                  label="Notifikasi Panggilan"
                />
              </div>
            </>
          )}

          {category === 'peta' && (
            <>
              <div className="flex items-center justify-between gap-4 py-2">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Gaya Peta
                </p>
                <div className="inline-flex p-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  {([
                    { id: '3d', label: '3D Perspektif' },
                    { id: '2d', label: 'Atas Datar' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onUpdate('mapStyle', m.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        settings.mapStyle === m.id
                          ? 'bg-sky-500 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Peta Offline
                </p>
                <ToggleSwitch
                  checked={settings.offlineMaps}
                  onChange={(v) => onUpdate('offlineMaps', v)}
                  label="Peta Offline"
                />
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Panduan Suara Belokan
                </p>
                <ToggleSwitch
                  checked={settings.voiceGuidance}
                  onChange={(v) => onUpdate('voiceGuidance', v)}
                  label="Panduan Suara"
                />
              </div>
            </>
          )}

          {category === 'perekaman' && (
            <>
              <div className="flex items-center justify-between gap-4 py-2">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Resolusi Dashcam
                </p>
                <div className="inline-flex p-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  {(['1080P', '4K'] as DashcamResolution[]).map((res) => (
                    <button
                      key={res}
                      type="button"
                      onClick={() => onUpdate('resolution', res)}
                      className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        settings.resolution === res
                          ? 'bg-sky-500 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {res}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Durasi Loop Klip
                </p>
                <div className="inline-flex p-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  {([1, 3, 5] as const).map((min) => (
                    <button
                      key={min}
                      type="button"
                      onClick={() => onUpdate('loopMinutes', min)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        settings.loopMinutes === min
                          ? 'bg-sky-500 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {min} mnt
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white">
                  Sensitivitas G-Sensor
                </p>
                <div className="inline-flex p-1 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700">
                  {(['Rendah', 'Sedang', 'Tinggi'] as GSensorSensitivity[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdate('gSensor', lvl)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        settings.gSensor === lvl
                          ? 'bg-sky-500 text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-t border-slate-200 dark:border-slate-800">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Snapshot tersimpan: <strong className="font-mono-num text-slate-900 dark:text-white">{snapshotCount}</strong>
                </p>
                <button
                  type="button"
                  onClick={onClearSnapshots}
                  disabled={snapshotCount === 0}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-rose-500/15 text-rose-600 dark:text-rose-300 hover:bg-rose-500/25 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Semua</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
