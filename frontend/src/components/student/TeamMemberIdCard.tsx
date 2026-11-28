import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

interface TeamMemberIdCardProps {
  index: number;
  memberNumber?: number;
  name: string;
  role: string;
  email: string;
  editable: boolean;
  gender?: string;
  collegeIdNo?: string;
  railMode?: 'individual' | 'shared-sm' | 'shared-lg';
  onChange?: (field: string, value: string) => void;
}

const CARD_TONES = [
  'from-[#2b0d58] via-[#542094] to-[#8b3cf0]',
  'from-[#3c0a57] via-[#7026b9] to-[#a347ee]',
  'from-[#211052] via-[#5930a5] to-[#8548d8]',
];

const BARCODE_PATTERNS = [
  [2, 1, 3, 1, 2, 4, 1, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 3, 1, 4, 1, 2, 3],
  [1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2],
  [3, 1, 2, 4, 1, 3, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 4, 2],
];

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export const LanyardRail: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none absolute left-4 right-4 top-2 z-0 hidden h-[7px] rounded-full shadow-[0_3px_8px_rgba(15,10,30,0.24)] ${className}`}
    style={{
      background:
        'linear-gradient(180deg, #f8fafc 0%, #cbd5e1 24%, #94a3b8 50%, #64748b 72%, #e2e8f0 100%)',
    }}
  >
    <span className="absolute inset-0 rounded-full opacity-50 mix-blend-overlay" style={{ background: 'repeating-linear-gradient(90deg, transparent 0 2px, white 2px 3px, transparent 3px 7px)' }} />
    <span className="absolute -left-1 top-1/2 h-6 w-3 -translate-y-1/2 rounded-[3px] bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500 shadow-sm" />
    <span className="absolute -right-1 top-1/2 h-6 w-3 -translate-y-1/2 rounded-[3px] bg-gradient-to-r from-slate-400 via-slate-300 to-slate-500 shadow-sm" />
  </div>
);

export const TeamMemberIdCard: React.FC<TeamMemberIdCardProps> = ({
  index,
  memberNumber = index + 2,
  name,
  role,
  email,
  editable,
  gender,
  collegeIdNo,
  railMode = 'individual',
  onChange,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const rotation = useMotionValue(0);
  const pull = useMotionValue(0);
  const springRotation = useSpring(rotation, { stiffness: 180, damping: 17 });
  const springPull = useSpring(pull, { stiffness: 220, damping: 19 });
  const dragStart = useRef<{ pointerId: number; x: number; y: number } | null>(null);
  const [isPulled, setIsPulled] = useState(false);
  const idPrefix = `member-${index}`;
  const localRailVisibility =
    railMode === 'shared-sm' ? 'sm:hidden' : railMode === 'shared-lg' ? 'lg:hidden' : '';
  const barcode = BARCODE_PATTERNS[index % BARCODE_PATTERNS.length];
  let barcodeX = 2;
  const barcodeRects = barcode.map((width, barIndex) => {
    const rect = <rect key={barIndex} x={barcodeX} y="1" width={width} height="18" rx="0.35" />;
    barcodeX += width + (barIndex % 3 === 0 ? 2 : 1);
    return rect;
  });

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || event.button !== 0) return;
    dragStart.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsPulled(true);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const start = dragStart.current;
    if (!start || start.pointerId !== event.pointerId) return;
    rotation.set(clamp((event.clientX - start.x) * 0.16, -26, 26));
    pull.set(clamp(event.clientY - start.y, 0, 62));
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (dragStart.current?.pointerId !== event.pointerId) return;
    dragStart.current = null;
    rotation.set(0);
    pull.set(0);
    setIsPulled(false);
  };

  return (
    <div className="flex w-full flex-col items-center">
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
        animate={{
          opacity: 1,
          y: 0,
          rotateZ: prefersReducedMotion ? 0 : [index % 2 === 0 ? -2 : 2, index % 2 === 0 ? 2 : -2, 0],
        }}
        transition={{
          opacity: { duration: 0.35, delay: index * 0.09 },
          y: { type: 'spring', stiffness: 250, damping: 23, delay: index * 0.09 },
          rotateZ: { duration: 3.4 + index * 0.35, ease: 'easeInOut', repeat: Infinity, delay: index * 0.2 },
        }}
        style={{ transformOrigin: '50% 8px' }}
        className="relative flex w-full flex-col items-center"
      >
        <div
          aria-hidden="true"
          className={`absolute left-1/2 top-2 z-0 h-[7px] w-[calc(100%-1rem)] -translate-x-1/2 rounded-full shadow-[0_3px_8px_rgba(15,10,30,0.24)] ${localRailVisibility}`}
          style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #cbd5e1 24%, #94a3b8 50%, #64748b 72%, #e2e8f0 100%)' }}
        />

        <motion.div
          style={{ rotate: springRotation, y: springPull, transformOrigin: '50% 0%' }}
          className="relative z-10 flex flex-col items-center"
        >
          <span
            aria-hidden="true"
            className="relative z-10 block h-[18px] w-[12px] rounded-full border-[2px] border-slate-300 bg-slate-500 shadow-[inset_1px_0_1px_rgba(255,255,255,0.7),1px_2px_3px_rgba(15,10,30,0.28)]"
          />
          <div
            aria-hidden="true"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            className={`relative -mt-1 h-[46px] w-[16px] touch-none cursor-grab active:cursor-grabbing ${isPulled ? 'cursor-grabbing' : ''}`}
          >
            <span
              className="absolute inset-x-[2px] top-0 h-full border-x border-dashed border-white/45 shadow-[2px_2px_3px_rgba(15,10,30,0.28)]"
              style={{
                backgroundImage: `repeating-linear-gradient(135deg, rgba(255,255,255,0.22) 0 1px, transparent 1px 4px), linear-gradient(90deg, #32105e, ${index === 1 ? '#c026d3' : '#8b5cf6'} 48%, #32105e)`,
              }}
            />
            <span className="absolute inset-x-0 top-0 h-2 bg-black/20" />
            <span className="absolute inset-x-0 top-2 border-t border-dashed border-white/50" />
          </div>
          <span aria-hidden="true" className="relative z-10 -mt-1 block h-2 w-6 rounded-[2px] border border-white/20 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 shadow-sm" />
          <span
            aria-hidden="true"
            className="relative z-10 -mt-1 block size-7 rounded-full border border-white/25 shadow-[inset_0_-2px_3px_rgba(0,0,0,0.4),0_2px_4px_rgba(0,0,0,0.28)]"
            style={{ background: 'radial-gradient(circle at 34% 30%, #dbeafe 0%, #64748b 48%, #334155 100%)' }}
          >
            <span className="absolute inset-[18%] rounded-full border border-white/30" />
            <span className="absolute left-1/2 top-1/2 size-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-300" />
          </span>
          <span aria-hidden="true" className="relative z-10 -mt-1 h-[14px] w-[2px] bg-slate-400 shadow-[1px_1px_1px_rgba(0,0,0,0.25)]" />
          <span
            aria-hidden="true"
            className="relative z-10 -mb-1 block h-[14px] w-9 rounded-b-sm border border-white/20 bg-gradient-to-b from-slate-200 via-slate-400 to-slate-600 shadow-sm"
          />

          <motion.article
            whileHover={prefersReducedMotion ? undefined : { y: -5, rotateX: 2, scale: 1.025 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            style={{ transformPerspective: 800, transformOrigin: '50% 0%' }}
            className={`group relative isolate flex aspect-[62/96] w-full max-w-[180px] flex-col overflow-hidden rounded-[14px] border border-white/25 bg-gradient-to-br ${CARD_TONES[index % CARD_TONES.length]} p-3 text-white shadow-[0_18px_28px_rgba(12,5,30,0.38)]`}
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-[42px] border-b border-white/15"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(135deg, rgba(255,255,255,0.1) 0 5px, transparent 5px 8px), linear-gradient(180deg, rgba(255,255,255,0.22), rgba(20,5,45,0.12))',
              }}
            />
            <span className="relative z-10 mt-0.5 text-center text-[10px] font-black uppercase tracking-[0.24em] text-white/85" style={{ fontFamily: '"Anton", sans-serif' }}>
              VYUGAM AI
            </span>
            <span aria-hidden="true" className="absolute left-1/2 top-[33px] z-10 h-[7px] w-[34px] -translate-x-1/2 rounded-full border border-white/25 bg-[#170a2d]/70 shadow-[inset_0_1px_2px_rgba(0,0,0,0.6)]" />

            <div className="relative z-10 mt-8 min-h-0 flex-1">
              {editable ? (
                <>
                  <label htmlFor={`${idPrefix}-name`} className="sr-only">
                    Student Member #{memberNumber} Full Name
                  </label>
                  <textarea
                    id={`${idPrefix}-name`}
                    aria-label={`Student Member #${memberNumber} Full Name`}
                    placeholder="FULL NAME"
                    required
                    rows={2}
                    value={name}
                    onChange={(event) => onChange?.('name', event.target.value.replace(/[\r\n]+/g, ' '))}
                    className="w-full resize-none overflow-hidden border-0 border-b border-white/30 bg-transparent px-0 pb-1 text-center text-[1.25rem] uppercase leading-[1.02] tracking-[0.015em] text-white placeholder:text-white/65 focus:border-white focus:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                    style={{
                      fontFamily: '"Anton", sans-serif',
                      fontWeight: 400,
                      textShadow: '0 1px 1px rgba(255,255,255,0.12)',
                    }}
                  />
                </>
              ) : (
                <div
                  aria-label={`Student Member #${memberNumber} Full Name`}
                  className="line-clamp-2 min-h-[2.55rem] w-full border-b border-white/30 px-0 pb-1 text-center text-[1.25rem] uppercase leading-[1.02] tracking-[0.015em] text-white"
                  style={{
                    fontFamily: '"Anton", sans-serif',
                    fontWeight: 400,
                    textShadow: '0 1px 1px rgba(255,255,255,0.12)',
                  }}
                >
                  {name || 'Team Member'}
                </div>
              )}
              {editable ? (
                <label htmlFor={`${idPrefix}-role`} className="mt-2 block text-center text-[8px] font-bold uppercase tracking-[0.2em] text-purple-200">
                  Role
                </label>
              ) : (
                <p className="mt-2 text-center text-[8px] font-bold uppercase tracking-[0.2em] text-purple-200">Role</p>
              )}
              {editable ? (
                <input
                  id={`${idPrefix}-role`}
                  type="text"
                  aria-label={`Student Member #${memberNumber} Role`}
                  placeholder="e.g. AI Developer"
                  value={role}
                  onChange={(event) => onChange?.('role_in_team', event.target.value)}
                  className="mt-0.5 w-full border-0 bg-transparent px-0 text-center text-[11px] font-semibold text-white placeholder:text-white/60 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                />
              ) : (
                <p aria-label={`Student Member #${memberNumber} Role`} className="mt-0.5 line-clamp-2 w-full text-center text-[11px] font-semibold text-white">
                  {role || 'Team Member'}
                </p>
              )}
            </div>

            <div className="relative z-10 mt-2 border-t border-dashed border-white/35 pt-2">
              {editable ? (
                <label htmlFor={`${idPrefix}-email`} className="block text-center text-[8px] font-bold uppercase tracking-[0.2em] text-purple-200">
                  Email
                </label>
              ) : (
                <p className="text-center text-[8px] font-bold uppercase tracking-[0.2em] text-purple-200">Email</p>
              )}
              {editable ? (
                <input
                  id={`${idPrefix}-email`}
                  type="email"
                  aria-label={`Student Member #${memberNumber} Email`}
                  placeholder="name@sece.ac.in"
                  required
                  value={email}
                  onChange={(event) => onChange?.('email', event.target.value)}
                  className="mt-0.5 w-full border-0 bg-transparent px-0 text-center text-[9px] font-medium text-white placeholder:text-white/60 focus:outline-none focus-visible:ring-1 focus-visible:ring-white/80"
                />
              ) : (
                <p aria-label={`Student Member #${memberNumber} Email`} className="mt-0.5 line-clamp-2 break-all text-center text-[9px] font-medium leading-tight text-white">
                  {email || 'No email available'}
                </p>
              )}
              <svg aria-hidden="true" viewBox="0 0 82 20" className="mt-1.5 h-[18px] w-full text-white/90">
                <g fill="currentColor">{barcodeRects}</g>
              </svg>
            </div>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-0 opacity-30 transition-opacity duration-500 group-hover:opacity-70"
              style={{
                background:
                  'linear-gradient(110deg, transparent 25%, rgba(255,255,255,0.34) 48%, transparent 68%)',
              }}
            />
          </motion.article>
        </motion.div>
      </motion.div>

      {editable ? (
        <div className="mt-3 grid w-full max-w-[220px] gap-2">
          <div>
            <label htmlFor={`${idPrefix}-gender`} className="mb-1 block text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600">
              Gender
            </label>
            <select
              id={`${idPrefix}-gender`}
              aria-label={`Student Member #${memberNumber} Gender`}
              value={gender}
              onChange={(event) => onChange?.('gender', event.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-[#2e1065] focus:outline-none focus:ring-2 focus:ring-purple-200"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor={`${idPrefix}-college-id`} className="mb-1 block text-[9px] font-bold uppercase tracking-[0.16em] text-slate-600">
              College Roll No.
            </label>
            <input
              id={`${idPrefix}-college-id`}
              type="text"
              aria-label={`Student Member #${memberNumber} College Roll Number`}
              placeholder="e.g. 24AD001"
              value={collegeIdNo}
              onChange={(event) => onChange?.('college_id_no', event.target.value.toUpperCase())}
              className="w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2e1065] focus:outline-none focus:ring-2 focus:ring-purple-200"
            />
          </div>
        </div>
      ) : (
        gender && (
          <p className="mt-3 text-center text-[10px] text-slate-600">
            Gender: <span className="font-semibold text-slate-800">{gender}</span>
          </p>
        )
      )}
    </div>
  );
};

export default TeamMemberIdCard;
