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
  isPortrait: boolean;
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
  { id: 'dashcam', label: 'Cam', icon: Video },
  { id: 'telemetry', label: 'Data', icon: Activity },
  { id: 'media', label: 'Media', icon: Music },
  { id: 'settings', label: 'Atur', icon: Settings },
];

export function BottomDock({ currentScreen, isPortrait, onNavigate }: BottomDockProps) {
  return (
    <nav
      aria-label="Navigasi Dashboard"
      className={`relative z-30 shrink-0 h-14 px-1.5 sm:px-3 flex items-center ${
        isPortrait ? 'justify-between overflow-x-auto no-scrollbar gap-0.5' : 'justify-around gap-1'
      } border-t border-slate-200/80 dark:border-cyan-400/20 bg-white/90 dark:bg-[#040a14]/92 backdrop-blur-md`}
    >
      {DOCK_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = currentScreen === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center h-11 rounded-xl transition-all cursor-pointer shrink-0 ${
              isPortrait ? 'min-w-[46px] px-1.5' : 'min-w-[68px] px-2.5'
            } ${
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
