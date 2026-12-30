// The small window of the password comes back here from Microsoft (server/platform/lock): it tells the
// Centro how it ended, by the word after the '#', and closes (src/platform/password-window-v1.tsx).
new globalThis.BroadcastChannel('ecossistema-senha').postMessage(globalThis.location.hash.slice(1));
globalThis.setTimeout(() => globalThis.close(), 100);
