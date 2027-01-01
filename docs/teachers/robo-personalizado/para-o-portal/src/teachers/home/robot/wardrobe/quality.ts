/* How much detail there is in what is made: less where it could not be seen, or would be felt. */

let light = false;
/** A phone, or a computer with little to spare: said once, before anything is made. */
export const beLight = (isLight: boolean) => {
  light = isLight;
};
export const isLight = () => light;
/** How many times longer each step over a soft surface is. */
export const stride = () => (light ? 1.5 : 1.25);
/** Sides of what is round. */
export const sides = (many: number) => (light ? Math.max(Math.min(many, 8), Math.round(many * 0.62)) : many);
