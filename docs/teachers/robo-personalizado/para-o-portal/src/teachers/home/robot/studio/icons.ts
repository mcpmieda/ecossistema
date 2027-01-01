/* The icons of the dressing room, in the strokes of the portal's own (24 × 24). */
const PATHS = {
  prontos: '<path d="m12 3 2.6 5.6 6 .7-4.4 4.2 1.2 6-5.4-3-5.4 3 1.2-6L3.4 9.3l6-.7z"/>',
  cores: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.2-.5-1.4.3-2.6 1.8-2.6H18a3 3 0 0 0 3-3C21 7.4 17 3 12 3z"/><circle cx="7.6" cy="11" r="1"/><circle cx="11" cy="7.3" r="1"/><circle cx="15.6" cy="8.6" r="1"/>',
  olhar: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  cabelo: '<path d="M5 20v-8a7 7 0 0 1 14 0v8"/><path d="M8.5 20v-7c3.5 0 5.5-1.2 6.2-3.2.6 1.8.8 2.6.8 4.2v6"/>',
  cabeca: '<path d="M4.5 15v-1.5a7.5 7.5 0 0 1 15 0V15"/><path d="M4.5 15H17c2.7 0 4.5.7 4.5 2H7.5c-2 0-3-.6-3-2z"/><path d="M12 6V4.5"/>',
  roupa: '<path d="M8.5 3.5 3 6.5l1.7 4.3L7 10v10.5h10V10l2.3.8L21 6.5l-5.5-3c-.5 1.7-1.8 2.5-3.5 2.5s-3-.8-3.5-2.5z"/>',
  pes: '<path d="M3 17.5V8.5c1.5 1 3.5 1 5 0l3.5 4.2 6 1.6c2 .5 3.5 1.5 3.5 3.2z"/><path d="M3 20.5h18"/><path d="m10.5 13.5-1.6 1.3M13.3 14.6 12 16"/>',
  extras: '<path d="M8.5 8V6a3.5 3.5 0 0 1 7 0v2"/><path d="M5.5 8h13l1 12.5h-15z"/><path d="M9 12.5c1.5 1.6 4.5 1.6 6 0"/>',
  amigo: '<circle cx="6" cy="11" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14.5" cy="6.5" r="1.8"/><circle cx="18.3" cy="11" r="1.8"/><path d="M12.2 11.5c-2.7 0-5.2 3-5.2 5.5 0 1.8 1.4 2.6 2.8 2.4 1.7-.3 3.2-.3 4.9 0 1.4.2 2.8-.6 2.8-2.4 0-2.5-2.6-5.5-5.3-5.5z"/>',
  cenario: '<rect x="3" y="4.5" width="18" height="15" rx="3"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m3.5 17 5-4.5 3.5 3 4-4.5 4.7 5"/>',
  jeito: '<path d="M4 5.5h16v11h-8.5L7 20v-3.5H4z"/><path d="M8.5 10.2c1.6 2.6 5.4 2.6 7 0"/>',
  sorteio: '<rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="8.8" cy="8.8" r="1.1"/><circle cx="15.2" cy="8.8" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="8.8" cy="15.2" r="1.1"/><circle cx="15.2" cy="15.2" r="1.1"/>',
  voltar: '<path d="M8.5 5 4 9.5 8.5 14"/><path d="M4 9.5h10a5.5 5.5 0 0 1 0 11h-3"/>',
  refazer: '<path d="M15.5 5 20 9.5 15.5 14"/><path d="M20 9.5H10a5.5 5.5 0 0 0 0 11h3"/>',
  mexer: '<path d="M7 4.5v15l12.5-7.5z"/>',
  virar: '<path d="M20.5 12a8.5 8.5 0 1 1-2.6-6.1"/><path d="M21 3v4.5h-4.5"/>',
  aberto: '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 6.7-1.4"/>',
  preso: '<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"/>',
  certo: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  mais: '<path d="M12 5v14M5 12h14"/>',
  tirar: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  todos: '<circle cx="8" cy="9" r="3"/><circle cx="16.5" cy="9.5" r="2.4"/><path d="M2.5 19c0-3.5 2.4-5.5 5.5-5.5s5.5 2 5.5 5.5M15.5 13.7c3-.6 6 1.3 6 4.8"/>',
  feminino: '<circle cx="12" cy="8.5" r="5"/><path d="M12 13.5V21M8.5 17.5h7"/>',
  masculino: '<circle cx="10" cy="14" r="5"/><path d="M13.7 10.3 19.5 4.5M14.5 4.5h5v5"/>',
  nenhum: '<circle cx="12" cy="12" r="8.5"/><path d="m6 18 12-12"/>',
} as const;
export type IconId = keyof typeof PATHS;
export const icon = (id: IconId) =>
  `<svg class="rs-icon" viewBox="0 0 24 24" aria-hidden="true">${PATHS[id]}</svg>`;
