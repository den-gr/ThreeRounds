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
    /** The rule in one line, under the badge on the Ready screen and in the Tutorial. */
    long: {
      describe: "Say anything except the card's words. No\u00a0gestures.",
      oneWord: 'Just one word per card, and not one from the card. No\u00a0gestures.',
      mime: 'Act it out: no words, no sounds.',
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
    /** Secret mode (GAMEPLAY §3.2): the last taps, turned on, and tapped again later. */
    secretTapsLeft: { one: '{count} more tap…', other: '{count} more taps…' },
    secretUnlocked: 'Secret mode on: all secret packs unlocked!',
    secretAlreadyOn: 'Secret mode is already on',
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
    goal: 'Guess more cards than the other team! Each card is a point, and the team with more points after three rounds wins.',
    teams:
      'Split into two teams and share one phone. Best with {min}–{recommended} players, but more can join.',
    clueGiverTitle: 'The clue-giver',
    clueGiver:
      'Each turn, one player is the clue-giver: they hold the phone, and only they can see the card.',
    guessers: 'Only their own team can guess. The other team watches for broken rules.',
    turns:
      "After {seconds} seconds, the other team plays. Number the players in each team: the app says who's next.",
    roundsTitle: 'Three rounds, same cards',
    rounds: 'The same cards come back every round, but you can say less and less:',
    forbiddenWords:
      'Rounds 1 and 2: never say a word on the card, a part of it ("sun" for "Sunflower") or its translation.',
    mistake: 'Broke a rule? Skip the card: it comes back later.',
    swipeTitle: 'Guessed or skip',
    swipe: 'Swipe the card, or tap the buttons under it:',
    swipeRight: 'Right = guessed: a point for your team.',
    swipeLeft: 'Left = skip: the card comes back later. Skip as often as you like.',
    undo: 'Wrong way? Quickly tap this arrow, under the timer.',
    endTitle: 'When the timer hits 0',
    secret:
      'Clue-giver, keep it secret! Cards nobody guessed come back, so saying the word would help the other team.',
    lastCard: 'Guessed before 0, but no time to swipe? It counts: tick the card in the list.',
    review:
      'The clue-giver reads out the guessed cards. Was a rule broken? Untick the card: it goes back into the deck. Then tap Confirm to score.',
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
    clueGiver: 'Clue-giver: Player {player}',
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
    timeUp:
      'Time ran out on this card. Tick it only if your team guessed it before 0. If not, keep it secret: it comes back later.',
    /** Covers the card on screen at 0 until the clue-giver taps it. */
    reveal: 'Clue-giver only: tap to see',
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
