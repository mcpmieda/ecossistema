/*
 * How the robot of the teachers' portal sounds, as the school chose it in the Painel dos Professores (BN-DEC-207).
 */
/** The voices Google has in Portuguese of Brazil (Chirp 3 HD), by its own names: the one the school reads, and whether it
 * is a woman's. Google says no more of them: which one is calm or lively is for whoever hears it. */
export const SPEAKERS_V1 = {
  Achernar: { name: 'Acher', isShe: true },
  Aoede: { name: 'Aoede', isShe: true },
  Autonoe: { name: 'Autonoe', isShe: true },
  Callirrhoe: { name: 'Caliroe', isShe: true },
  Despina: { name: 'Despina', isShe: true },
  Erinome: { name: 'Erinome', isShe: true },
  Gacrux: { name: 'Gacrux', isShe: true },
  Kore: { name: 'Kore', isShe: true },
  Laomedeia: { name: 'Medeia', isShe: true },
  Leda: { name: 'Leda', isShe: true },
  Pulcherrima: { name: 'Pulquéria', isShe: true },
  Sulafat: { name: 'Sula', isShe: true },
  Vindemiatrix: { name: 'Vinde', isShe: true },
  Zephyr: { name: 'Zéfir', isShe: true },
  Achird: { name: 'Achird', isShe: false },
  Algenib: { name: 'Algenib', isShe: false },
  Algieba: { name: 'Algieba', isShe: false },
  Alnilam: { name: 'Alnilam', isShe: false },
  Charon: { name: 'Caron', isShe: false },
  Enceladus: { name: 'Encélado', isShe: false },
  Fenrir: { name: 'Fenrir', isShe: false },
  Iapetus: { name: 'Jápeto', isShe: false },
  Orus: { name: 'Orus', isShe: false },
  Puck: { name: 'Puck', isShe: false },
  Rasalgethi: { name: 'Rasal', isShe: false },
  Sadachbia: { name: 'Sada', isShe: false },
  Sadaltager: { name: 'Salta', isShe: false },
  Schedar: { name: 'Chedar', isShe: false },
  Umbriel: { name: 'Umbriel', isShe: false },
  Zubenelgenubi: { name: 'Zuben', isShe: false },
} as const;
export type SpeakerV1 = keyof typeof SPEAKERS_V1;
/** In hundredths of how fast the voice speaks by itself, from the slowest. */
export const PACES_V1 = [85, 100, 120] as const;
export type PaceV1 = (typeof PACES_V1)[number];
export type RobotVoiceV1 = {
  speaker: SpeakerV1;
  pace: PaceV1;
  /** Only what has to be said: "Oito alunos.", and not "São oito alunos." */
  brief: boolean;
};
/** Here, and not with what it says: the door of the portal asks for it, and has to open in a phone that cannot read the
 * names. */
export const ALOUD_PATH_V1 = '/api/gradebook/teachers-aloud';
/** Google gives a million letters of this kind of voice a month, and charges what is over it. */
export const LETTERS_A_MONTH_V1 = 900_000;
