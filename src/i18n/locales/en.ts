// English UI texts: the source dictionary (TECHNICAL §6.1). Its shape defines every valid key;
// other languages must have exactly the same keys. {name} marks a placeholder.
export const en = {
  app: {
    name: 'Three Rounds',
  },
  /** This language's own name, as Settings lists it ("English", "Italiano"…). */
  language: {
    name: 'English',
  },
  common: {
    cancel: 'Cancel',
    ok: 'OK',
    close: 'Close',
    back: 'Back',
    done: 'Done',
    /** The discreet marker of adult content (STYLE §8). */
    adult: '18+',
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
      describe: "Any words, but not the card's words, parts or translations",
      oneWord: "Exactly one word per card, not the card's words or parts",
      mime: 'No words, no sounds',
    },
  },
  home: {
    tagline: 'The party guessing game for {min}–{max} players',
    // \u00a0 = a space where the line never breaks, so small phones don't split "describe it".
    pitch: 'Just one phone: describe\u00a0it, say one word, mime it!',
    continueGame: 'Continue game',
    newGame: 'New game',
    outdatedSave:
      "Your saved game was made with a different version of Three Rounds and can't be continued.",
    discardTitle: 'Discard the current game?',
    discardMessage: 'The unfinished game will be deleted.',
    discardConfirm: 'Discard',
    tutorial: 'Tutorial',
    settings: 'Settings',
    firstLaunchHint: 'New here? Start with the Tutorial',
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
    tryControls: 'Try the controls',
    adultPacks: '18+ packs',
    showAdultPacks: 'Show the 18+ packs',
    start: 'Start',
  },
  adultConfirm: {
    title: '18+ packs',
    message: 'These packs contain adult content. Confirm that all players are 18 or older.',
    confirm: 'Confirm',
  },
  menu: {
    open: 'Menu',
    title: 'Menu',
    tutorial: 'Tutorial',
    home: 'Home',
    homeHint: 'The game stays saved',
    endGame: 'End game',
    /** The sound switch shows its current state. */
    soundOn: 'Sound on',
    soundOff: 'Sound off',
  },
  settings: {
    title: 'Settings',
    language: 'Language',
    sound: 'Sound',
    packs: 'Card packs',
    packsHint: 'Only the packs switched on are offered in a new game and in Practice.',
    lastPackOn: 'At least one pack stays on.',
    adultPacks: '18+ packs',
    adultPacksHint:
      'The packs switched on are offered in the 18+ group of a new game, after the age confirmation. All off: no 18+ group.',
  },
  tutorial: {
    title: 'How to play',
    goalTitle: 'The goal',
    goal: 'A competitive party game for two teams: guess as many cards as you can. Every guessed card is a point, and after three rounds the team with more points wins.',
    teamsTitle: 'Teams and turns',
    teams:
      'Best with {min} to {recommended} players, split into two teams (more can play too). The teams share one phone and take turns. In each turn, one player describes the cards and their team guesses as many as they can in {seconds} seconds. The app says who describes next.',
    roundsTitle: 'Three rounds, same cards',
    rounds: 'The same cards are played in every round, with a stricter rule each time:',
    forbiddenWords:
      'In rounds 1 and 2, never say a word written on the card, a part of it ("sun" for "Sunflower") or a translation of it into another language.',
    mistakeTitle: 'Broke the rule?',
    mistake:
      "If the describer breaks the round's rule, they must skip the card: it comes back later. If the team guessed it anyway, untick it in the review.",
    swipeTitle: 'Guessed or skip',
    swipe: 'Swipe the card, or tap the buttons under it:',
    swipeRight: 'Right, or Guessed: your team got it.',
    swipeLeft: 'Left, or Skip: the card goes back and comes again later.',
    undo: 'Wrong swipe? Tap the round arrow under the timer right away: the card comes back.',
    timeLimit:
      'A guess counts only if the team said it before the timer reaches 0. Too slow to swipe the last one? Tick it when you check the turn.',
    reviewTitle: 'Check the turn',
    review:
      'After each turn, everyone checks the guessed cards together. If a rule was broken, untick the card: it goes back into the deck. Points count when you press Confirm.',
    tryControls: 'Try the controls',
  },
  practice: {
    ribbon: 'Practice · nothing counts',
    /** Read out instead of the ✓ 4 · ← 2 counters. */
    counts: 'Guessed {guessed} · Skipped {skipped}',
    loading: 'Shuffling the cards…',
    noCards: 'No cards to practise with: switch more packs on in Settings.',
    stop: 'Stop practice',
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
    /** Read out for the Undo button under the timer. */
    undoGuessed: 'Undo the last Guessed',
    undoSkip: 'Undo the last Skip',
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
    timeUp: 'Time ran out on this card. Tick it only if your team guessed it before 0.',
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
