import React from 'react';
import { VaporCountdown } from '../ui/countdown-vapor-digits';

export const REGISTRATION_DEADLINE = Date.now() + 60 * 60 * 1000;

export const CountdownTimer: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`flex w-full flex-col items-center gap-4 text-white sm:gap-5 ${className}`}>
    <div className="text-center">
      <h4 className="text-xs font-semibold uppercase tracking-[0.28em] text-white/80 sm:text-sm">
        REGISTRATION DEADLINE
      </h4>
    </div>

    <div className="flex w-full justify-center text-white">
      <VaporCountdown
        targetDate={REGISTRATION_DEADLINE}
        labels={['DAYS', 'HOURS', 'MINUTES', 'SECONDS']}
        className="justify-center text-white"
        color="#ffffff"
        style={{
          color: '#ffffff',
          fontSize: 'clamp(1.75rem, 7vw, 4.5rem)',
          columnGap: '1em',
          rowGap: '0.75rem',
          justifyContent: 'center',
        }}
      />
    </div>
  </div>
);

export default CountdownTimer;
