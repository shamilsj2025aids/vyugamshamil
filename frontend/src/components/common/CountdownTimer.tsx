import React from 'react';
import { VaporCountdown } from '../ui/countdown-vapor-digits';

const REGISTRATION_DEADLINE = Date.now() + 60 * 60 * 1000;

export const CountdownTimer: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex w-full flex-col items-center gap-4 text-white sm:gap-5 ${className}`}>
    <div className="text-center">
      <h4 className="text-xs font-semibold uppercase tracking-[0.28em] text-white/80 sm:text-sm">
        REGISTRATION DEADLINE
      </h4>
      <p className="mt-1 text-[10px] font-medium text-white/55 sm:text-xs">
        Grand Finale Stage
      </p>
    </div>

    <div className="w-full text-white">
      <VaporCountdown
        targetDate={REGISTRATION_DEADLINE}
        labels={['DAYS', 'HOURS', 'MINUTES', 'SECONDS']}
        className="w-full justify-center text-white"
        color="#ffffff"
        style={{
          color: '#ffffff',
          fontSize: 'clamp(1.75rem, 7vw, 4.5rem)',
          columnGap: '0.32em',
          rowGap: '0.75rem',
          justifyContent: 'center',
        }}
      />
    </div>
  </div>
);

export default CountdownTimer;
