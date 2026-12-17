import './phone-coin-v1.css';
import { CREST_V1 } from './phone-room-v1';

const BACK_V1 = new URL('./council-crest-back.webp', import.meta.url).href;

/** The school's crest turning as a coin, in colour on one side and in white on blue on the other:
 * the Conselho is loading or waiting. As big as `className` says; the words beside it say what for. */
export function CoinV1({
  front = CREST_V1,
  className,
}: {
  readonly front?: string;
  readonly className: string;
}) {
  return (
    <span className={`crest-coin ${className}`} aria-hidden="true">
      <span>
        <img src={front} alt="" />
        <img src={BACK_V1} alt="" />
      </span>
    </span>
  );
}
