/**
 * Until when the password typed at Microsoft serves the next changes, in this tab: only to know
 * whether to ask for it. The server decides, by a cookie no page reads.
 */
const KEY_V1 = 'password-serves-until-v1';
/** Asked for again a little before the server would refuse it. */
const MARGIN_SECONDS_V1 = 30;

export const passwordServesV1 = () =>
  Date.now() < Number(window.sessionStorage.getItem(KEY_V1) ?? 0);
export const keepPasswordV1 = (seconds: number) =>
  window.sessionStorage.setItem(
    KEY_V1,
    String(Date.now() + (seconds - MARGIN_SECONDS_V1) * 1000),
  );
export const forgetPasswordV1 = () => window.sessionStorage.removeItem(KEY_V1);
