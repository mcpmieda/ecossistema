/*
 * The measures of the robot that the page needs too, in metres from its feet: what of it is in the picture, and
 * where its torch ends.
 */
/** Where its waist, its neck and its head turn. */
export const WAIST = 0.392;
export const NECK = 0.408;
export const HEAD = 0.074;
/** The middle of its head over where it turns. */
export const FACE = 0.106;
export const EYE_AT = WAIST + NECK + HEAD + FACE;
/** The hand with the torch, from the waist, and from where a hand begins to the end of what is in it. */
export const TORCH_HAND = [0.25, 0.42, 0.14] as const;
export const TORCH_TIP = 0.228;

/** How much taller the picture is than the robot's place on the page (`.tb-robot canvas`). */
const ROOM = 1.2;
/** How tall the picture is and where it begins: only the head at 0, down to the waist at 1. */
export const seenAt = (near: number) => ({
  tall: (0.4 + 0.46 * near) * ROOM,
  low: EYE_AT - 0.2 - 0.36 * near,
});

type Spot = { x: number; y: number };
/** The hand that holds the torch to a place on the page, and the end of the torch, in the picture the robot is
 * drawn in. */
export function torchTo(place: Spot, picture: DOMRect): { hand: Spot; tip: Spot } {
  const { tall, low } = seenAt(1);
  const metre = picture.height / tall;
  const [right, up] = TORCH_HAND;
  const hand = {
    x: picture.left + picture.width / 2 + right * metre,
    y: picture.bottom - (WAIST + up - low) * metre,
  };
  const [x, y] = [place.x - hand.x, place.y - hand.y];
  const share = (TORCH_TIP * metre) / (Math.hypot(x, y) || 1);
  return { hand, tip: { x: hand.x + x * share, y: hand.y + y * share } };
}
