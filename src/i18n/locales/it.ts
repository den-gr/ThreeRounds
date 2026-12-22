// Italian UI texts (TECHNICAL §6.1). Typed as Translation, so a missing or extra key is a compile
// error; tests/i18n.test.ts also checks the placeholders. {name} marks a placeholder.
import type { Translation } from './en'

export const it: Translation = {
  app: {
    name: 'Three Rounds',
  },
  language: {
    name: 'Italiano',
  },
  common: {
    cancel: 'Annulla',
    ok: 'OK',
    close: 'Chiudi',
    back: 'Indietro',
    done: 'Fatto',
    adult: '18+',
  },
  teams: {
    defaultNameA: 'Squadra A',
    defaultNameB: 'Squadra B',
  },
  rounds: {
    title: 'Round {number}',
    badge: 'Round {number} · {rule}',
    short: {
      describe: 'descrivi liberamente',
      oneWord: 'una sola parola',
      mime: 'solo mimo',
    },
    long: {
      describe: 'Qualsiasi parola, ma non quelle della carta, né parti o traduzioni',
      oneWord: 'Una sola parola per carta, non quelle della carta né parti',
      mime: 'Niente parole, niente suoni',
    },
  },
  home: {
    tagline: 'Il party game a squadre per {min}–{max} giocatori',
    pitch: 'Basta un telefono: descrivi, dillo in una parola, mima!',
    continueGame: 'Continua la partita',
    newGame: 'Nuova partita',
    outdatedSave:
      'La partita salvata è stata creata con un’altra versione di Three Rounds e non può essere continuata.',
    discardTitle: 'Eliminare la partita in corso?',
    discardMessage: 'La partita non finita verrà eliminata.',
    discardConfirm: 'Elimina',
    tutorial: 'Tutorial',
    settings: 'Impostazioni',
    firstLaunchHint: 'Prima volta? Inizia dal Tutorial',
  },
  setup: {
    title: 'Nuova partita',
    back: 'Indietro',
    teams: 'Squadre',
    teamName: 'Nome',
    players: 'Giocatori',
    removePlayer: 'Un giocatore in meno',
    addPlayer: 'Un giocatore in più',
    tooManyPlayers: 'Consigliato fino a {max} giocatori',
    cards: 'Numero di carte',
    packs: 'Mazzi di carte',
    packCards: { one: '{count} carta', other: '{count} carte' },
    counting: 'Conto le carte…',
    poolSize: {
      one: '{count} carta diversa in questi mazzi',
      other: '{count} carte diverse in questi mazzi',
    },
    problems: {
      noPacks: 'Scegli almeno un mazzo.',
      notEnoughCards: 'Questi mazzi hanno solo {count} carte diverse: ne servono almeno {min}.',
      cardCountTooHigh: 'Questi mazzi hanno solo {count} carte diverse: scegli meno carte.',
      sameTeamNames: 'Le due squadre devono avere nomi diversi.',
    },
    tryControls: 'Prova i comandi',
    adultPacks: 'Mazzi 18+',
    showAdultPacks: 'Mostra i mazzi 18+',
    start: 'Inizia',
  },
  adultConfirm: {
    title: 'Mazzi 18+',
    message:
      'Questi mazzi hanno contenuti per adulti. Conferma che tutti i giocatori hanno almeno 18 anni.',
    confirm: 'Confermo',
  },
  menu: {
    open: 'Menu',
    title: 'Menu',
    tutorial: 'Tutorial',
    home: 'Home',
    homeHint: 'La partita resta salvata',
    endGame: 'Termina la partita',
    soundOn: 'Audio attivo',
    soundOff: 'Audio disattivato',
  },
  settings: {
    title: 'Impostazioni',
    language: 'Lingua',
    sound: 'Audio',
    packs: 'Mazzi di carte',
    packsHint: 'Una nuova partita e la prova usano solo i mazzi attivi.',
    lastPackOn: 'Almeno un mazzo resta attivo.',
    adultPacks: 'Mazzi 18+',
    adultPacksHint:
      'I mazzi attivi compaiono nel gruppo 18+ di una nuova partita, dopo la conferma dell’età. Tutti spenti: nessun gruppo 18+.',
  },
  tutorial: {
    title: 'Come si gioca',
    goalTitle: 'Lo scopo',
    goal: 'Un party game competitivo per due squadre: indovinate più carte che potete. Ogni carta indovinata vale un punto e, dopo tre round, vince la squadra con più punti.',
    teamsTitle: 'Squadre e turni',
    teams:
      'Ideale da {min} a {recommended} giocatori, divisi in due squadre (si può essere anche di più). Le squadre si passano un solo telefono e giocano a turno. In ogni turno un giocatore descrive le carte e la sua squadra ne indovina il più possibile in {seconds} secondi. L’app dice chi descrive dopo.',
    roundsTitle: 'Tre round, stesse carte',
    rounds: 'In ogni round si giocano le stesse carte, con una regola più severa ogni volta:',
    forbiddenWords:
      'Nei round 1 e 2 non dire mai una parola scritta sulla carta, una sua parte ("sole" per "Girasole") o una sua traduzione in un’altra lingua.',
    mistakeTitle: 'Regola infranta?',
    mistake:
      'Se chi descrive infrange la regola del round, deve saltare la carta: tornerà più tardi. Se la squadra l’ha indovinata lo stesso, toglietela nel controllo del turno.',
    swipeTitle: 'Indovinata o salta',
    swipe: 'Trascina la carta, o tocca i pulsanti sotto:',
    swipeRight: 'A destra, o Indovinata: la tua squadra l’ha indovinata.',
    swipeLeft: 'A sinistra, o Salta: la carta torna nel mazzo e ricompare più tardi.',
    undo: 'Trascinata sbagliata? Tocca subito la freccia tonda sotto il timer: la carta torna indietro.',
    timeLimit:
      'Una carta conta solo se la squadra l’ha detta prima che il timer arrivi a 0. Troppo lenti a trascinare l’ultima? Spuntatela nel controllo del turno.',
    reviewTitle: 'Controllate il turno',
    review:
      'Dopo ogni turno controllate insieme le carte indovinate. Se una regola è stata infranta, togliete la spunta alla carta: torna nel mazzo. I punti contano quando premete Conferma.',
    tryControls: 'Prova i comandi',
  },
  practice: {
    ribbon: 'Prova · non conta niente',
    counts: 'Indovinate {guessed} · Saltate {skipped}',
    loading: 'Mescolo le carte…',
    noCards: 'Nessuna carta per la prova: attiva altri mazzi nelle Impostazioni.',
    stop: 'Fine della prova',
  },
  endGame: {
    title: 'Terminare la partita?',
    message: 'La partita verrà eliminata e i risultati non saranno mostrati.',
    confirm: 'Termina',
  },
  leaveGame: {
    title: 'Uscire dalla partita?',
    message: 'La partita resta salvata: puoi continuarla dalla Home.',
    confirm: 'Esci',
    stay: 'Resta',
  },
  turn: {
    player: '{team} · G{player}',
    timeLeft: { one: 'Manca {count} secondo', other: 'Mancano {count} secondi' },
    skip: 'Salta',
    guessed: 'Indovinata',
    undoGuessed: 'Annulla l’ultima Indovinata',
    undoSkip: 'Annulla l’ultimo Salta',
    plusOne: '+1',
  },
  ready: {
    starts: 'Inizia {team}!',
    describes: 'Descrive il giocatore {player}',
    cardsLeft: { one: 'Resta {count} carta', other: 'Restano {count} carte' },
    swipeHint: 'Destra = indovinata · sinistra = salta',
    silentHint: 'Niente audio? Controlla la modalità silenziosa del telefono',
    start: 'Inizia',
  },
  paused: {
    title: 'In pausa',
    hint: 'La carta resta nascosta finché il turno non riprende.',
    continue: 'Continua',
  },
  review: {
    title: 'Fine del turno',
    points: '{team}: +{count}',
    hint: 'Tocca una carta per toglierla se non era valida: torna nel mazzo.',
    none: 'Nessuna carta indovinata',
    timeUp:
      'Il tempo è scaduto su questa carta. Spuntatela solo se la squadra l’ha indovinata prima dello 0.',
    counted: 'Contata',
    notCounted: 'Non contata',
    confirm: 'Conferma',
  },
  roundEnd: {
    title: 'Fine del round {number}',
    nextRound: 'Prossimo round',
    next: 'Avanti',
  },
  gameEnd: {
    wins: 'Vince {team}!',
    draw: 'Pareggio!',
    playAgain: 'Gioca ancora',
    home: 'Home',
  },
  scores: {
    team: 'Squadra',
    total: 'Totale',
  },
}
