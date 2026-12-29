/** Whoever asked the device for less movement. */
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A finger cannot rest over something to hold it: what the teacher chooses with one stays. */
export const FINGER = matchMedia('(hover: none)');
