import {
  Activity,
  BatteryCharging,
  Gauge,
  Home,
  MapPin,
  Music,
  Settings,
  Video,
} from 'lucide-react';
import type { ScreenId } from '../types/moto';

interface BottomDockProps {
  currentScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
}

const DOCK_ITEMS: Array<{
  id: ScreenId;
  label: string;
  icon: typeof Home;
}> = [
  { id: 'home', label: 'Menu', icon: Home },
  { id: 'cockpit', label: 'Cockpit', icon: Gauge },
  { id: 'navigation', label: 'Navigasi', icon: MapPin },
  { id: 'ev', label: 'EV', icon: BatteryCharging },
  { id: 'dashcam', label: 'Dashcam', icon: Video },
  { id: 'telemetry', label: 'Telemetri', icon: Activity },
  { id: 'media', label: 'Media', icon: Music },
  { id: 'settings', label: 'Atur', icon: Settings },
];

export function BottomDock({ currentScreen, onNavigate }: BottomDockProps) {
  return (
    <nav
      aria-label="Navigasi Dashboard"
      className="relative z-30 shrink-0 h-14 px-2 sm:px-4 flex items-center justify-around gap-1 overflow-x-auto no-scrollbar border-t border-slate-200/80 dark:border-cyan-400/20 bg-white/85 dark:bg-[#040a14]/90 backdrop-blur-md"
    >
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = currentScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center min-w-[54px] sm:min-w-[68px] h-11 rounded-xl px-2 transition-all cursor-pointer shrink-0 ${
              active
                ? 'bg-sky-500/15 text-sky-600 dark:text-cyan-300'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-white/5'
            }`}
          >
            <Icon className={`w-4 h-4 ${active ? 'scale-110' : ''} transition-transform`} />
            <span className="text-[10px] font-medium mt-0.5 whitespace-nowrap">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
