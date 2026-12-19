// English UI texts: the source dictionary (TECHNICAL §6.1). Its shape defines every valid key;
// other languages must have exactly the same keys. {name} marks a placeholder.
export const en = {
  app: {
    name: 'Three Rounds',
  },
  common: {
    cancel: 'Cancel',
    ok: 'OK',
    close: 'Close',
  },
  teams: {
    defaultNameA: 'Team A',
    defaultNameB: 'Team B',
  },
  rounds: {
    title: 'Round {number}',
    badge: 'Round {number} · {rule}',
    /** The rule in a few words, for the round badge. */
    short: {
      describe: 'describe freely',
      oneWord: 'one word only',
      mime: 'mime only',
    },
    /** The rule in one line, under the badge on the Ready screen. */
    long: {
      describe: "Any words, except the card's own words",
      oneWord: 'Exactly one word per card',
      mime: 'No words, no sounds',
    },
  },
  home: {
    continueGame: 'Continue game',
    newGame: 'New game',
    outdatedSave:
      "Your saved game was made with a different version of Three Rounds and can't be continued.",
    discardTitle: 'Discard the current game?',
    discardMessage: 'The unfinished game will be deleted.',
    discardConfirm: 'Discard',
  },
  setup: {
    title: 'New game',
    back: 'Back',
    teams: 'Teams',
    teamName: 'Name',
    players: 'Players',
    removePlayer: 'One player fewer',
    addPlayer: 'One player more',
    tooManyPlayers: 'Recommended up to {max} players',
    cards: 'Number of cards',
    packs: 'Card packs',
    packCards: { one: '{count} card', other: '{count} cards' },
    counting: 'Counting the cards…',
    poolSize: {
      one: '{count} different card in these packs',
      other: '{count} different cards in these packs',
    },
    problems: {
      noPacks: 'Choose at least one card pack.',
      notEnoughCards: 'These packs have only {count} different cards: at least {min} are needed.',
      cardCountTooHigh: 'These packs have only {count} different cards: choose fewer cards.',
      sameTeamNames: 'The two teams need different names.',
    },
    start: 'Start',
  },
  menu: {
    open: 'Menu',
    title: 'Menu',
    home: 'Home',
    homeHint: 'The game stays saved',
    endGame: 'End game',
    /** The sound switch shows its current state. */
    soundOn: 'Sound on',
    soundOff: 'Sound off',
  },
  endGame: {
    title: 'End this game?',
    message: 'The game will be deleted and no results will be shown.',
    confirm: 'End game',
  },
  leaveGame: {
    title: 'Leave the game?',
    message: 'The game stays saved: you can continue it from Home.',
    confirm: 'Leave',
    stay: 'Stay',
  },
  turn: {
    /** The team pill during a turn, e.g. "Team A · P2". */
    player: '{team} · P{player}',
    timeLeft: { one: '{count} second left', other: '{count} seconds left' },
    skip: 'Skip',
    guessed: 'Guessed',
    /** Floats up from the team pill on each guess. */
    plusOne: '+1',
  },
  ready: {
    starts: '{team} starts!',
    describes: 'Player {player} describes',
    cardsLeft: { one: '{count} card left', other: '{count} cards left' },
    swipeHint: 'Swipe right = guessed · left = skip',
    silentHint: "Sound off? Check your phone's silent mode",
    start: 'Start',
  },
  paused: {
    title: 'Paused',
    hint: 'The card stays hidden until the turn continues.',
    continue: 'Continue',
  },
  review: {
    title: 'End of turn',
    points: '{team}: +{count}',
    hint: "Tap a card to remove it if it wasn't fair: it goes back into the deck.",
    none: 'No cards guessed',
    counted: 'Counted',
    notCounted: 'Not counted',
    confirm: 'Confirm',
  },
  roundEnd: {
    title: 'End of round {number}',
    nextRound: 'Next round',
    next: 'Next',
  },
  gameEnd: {
    wins: '{team} wins!',
    draw: 'Draw!',
    playAgain: 'Play again',
    home: 'Home',
  },
  scores: {
    team: 'Team',
    total: 'Total',
  },
}

/** The shape every language must follow: the same keys as English, any text as values. */
export type Translation = typeof en
