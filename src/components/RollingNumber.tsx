import { motion, useReducedMotion } from 'framer-motion';

const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

/**
 * Odometer-style number. Each digit is a vertical strip that springs to its value.
 * Columns are keyed from the right so they stay stable as the number grows.
 */
export function RollingNumber({ value, className = '' }: { value: string; className?: string }) {
  const reduce = useReducedMotion();
  const chars = value.split('');
  return (
    <span className={`num inline-flex leading-none ${className}`} aria-label={value} role="text">
      {chars.map((ch, i) => {
        const key = chars.length - i;
        if (!/\d/.test(ch)) {
          return (
            <span key={`s${key}`} aria-hidden="true">
              {ch}
            </span>
          );
        }
        const d = Number(ch);
        return (
          <span key={`d${key}`} aria-hidden="true" className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={false}
              animate={{ y: `${-d * 10}%` }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 28, mass: 0.6 }}
            >
              {DIGITS.map((n) => (
                <span key={n} className="block h-[1em] leading-none">
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
}
