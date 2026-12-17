import './school-coin-v1.css';

/** The school's crest in colour, round. */
export const SCHOOL_CREST_V1 = new URL('./school-crest.png', import.meta.url).href;
const BACK_V1 = new URL('./school-crest-back.webp', import.meta.url).href;

/** The school's crest turning as a coin, in colour on one side and in white on blue on the other:
 * something is loading or waiting. As big as `className` says; the words beside it say what for. */
export function SchoolCoinV1({
  front = SCHOOL_CREST_V1,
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
