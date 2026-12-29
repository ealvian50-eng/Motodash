import { useEffect, useState } from 'react';
import { Power } from 'lucide-react';

interface StandbyScreenProps {
  onWake: () => void;
}

export function StandbyScreen({ onWake }: StandbyScreenProps) {
  const [clock, setClock] = useState('09:41');
  const [dateStr, setDateStr] = useState('');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        }).replace('.', ':')
      );
      setDateStr(
        now.toLocaleDateString('id-ID', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
        })
      );
    };
    tick();
    const id = window.setInterval(tick, 10000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02050b] text-white p-6">
      <p className="font-mono-num text-6xl sm:text-7xl font-semibold tracking-tight text-slate-100">
        {clock}
      </p>
      <p className="mt-2 text-sm text-slate-400 capitalize">{dateStr}</p>

      <button
        type="button"
        onClick={onWake}
        className="mt-12 group flex flex-col items-center gap-3 cursor-pointer focus-visible:outline-none"
      >
        <div className="w-20 h-20 rounded-full border-2 border-cyan-400/60 bg-cyan-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(0,212,255,0.28)] group-hover:scale-105 group-hover:border-cyan-300 group-hover:bg-cyan-500/20 transition-all">
          <Power className="w-8 h-8 text-cyan-300" />
        </div>
        <span className="font-display text-sm tracking-widest uppercase text-cyan-200">
          Nyalakan Moto Dash
        </span>
      </button>
    </div>
  );
}
