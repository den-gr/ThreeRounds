// English UI texts: the source dictionary (TECHNICAL §6.1). Its shape defines every valid key;
// other languages must have exactly the same keys. {name} marks a placeholder.
export const en = {
  app: {
    name: 'Three Rounds',
  },
  teams: {
    defaultNameA: 'Team A',
    defaultNameB: 'Team B',
  },
  home: {
    outdatedSave:
      "Your saved game was made with a different version of Three Rounds and can't be continued.",
  },
  turn: {
    points: { one: '{count} point', other: '{count} points' },
  },
}

/** The shape every language must follow: the same keys as English, any text as values. */
export type Translation = typeof en
