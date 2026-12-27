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
      describe: 'Qualsiasi parola, tranne quelle della carta. Niente\u00a0gesti.',
      oneWord: 'Una sola parola, mai una di quelle della carta. Niente\u00a0gesti.',
      mime: 'Solo gesti: niente parole, niente suoni.',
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
    secretTapsLeft: { one: 'Ancora {count} tocco…', other: 'Ancora {count} tocchi…' },
    secretUnlocked: 'Modalità segreta: tutti i mazzi segreti sbloccati!',
    secretAlreadyOn: 'La modalità segreta è già attiva',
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
    goalTitle: 'L’obiettivo',
    goal: 'Indovinate più carte degli avversari! Ogni carta vale un punto: dopo tre round vince la squadra che ne ha di più.',
    teams:
      'Dividetevi in due squadre e passatevi il telefono. L’ideale è da {min} a {recommended} giocatori, ma potete essere anche di più.',
    clueGiverTitle: 'Il suggeritore',
    clueGiver:
      'A ogni turno un giocatore fa il suggeritore: tiene il telefono ed è l’unico a vedere la carta.',
    guessers:
      'Può indovinare solo la sua squadra. Gli avversari controllano che rispetti le regole.',
    turns:
      'Dopo {seconds} secondi tocca all’altra squadra. Numerate i giocatori di ogni squadra: l’app dice a chi tocca.',
    roundsTitle: 'Tre round, stesse carte',
    rounds: 'Le stesse carte tornano a ogni round, ma potete dire sempre meno:',
    forbiddenWords:
      'Nei round 1 e 2 non dite mai una parola della carta, una sua parte ("sole" per "Girasole") o la sua traduzione.',
    mistake: 'Avete infranto una regola? Saltate la carta: tornerà più tardi.',
    swipeTitle: 'Indovinata o saltata?',
    swipe: 'Trascinate la carta, o usate i pulsanti in basso:',
    swipeRight: 'A destra = indovinata: un punto per la squadra.',
    swipeLeft: 'A sinistra = salta: la carta torna più tardi. Potete saltare quante volte volete.',
    undo: 'Lato sbagliato? Toccate subito questa freccia, sotto il timer.',
    endTitle: 'Quando il timer arriva a 0',
    secret:
      'Suggeritore, acqua in bocca! Le carte non indovinate tornano in gioco: se dici la parola, aiuti gli avversari.',
    lastCard:
      'Indovinata prima dello 0, ma senza il tempo di trascinarla? Vale: spuntatela nella lista.',
    review:
      'Il suggeritore legge ad alta voce le carte indovinate. Una non era valida? Togliete la spunta: torna nel mazzo. Poi toccate Conferma per segnare i punti.',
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
    clueGiver: 'Suggeritore: giocatore {player}',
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
      'Il tempo è scaduto su questa carta. Spuntatela solo se la squadra l’ha indovinata prima dello 0. Altrimenti, acqua in bocca: tornerà in gioco.',
    reveal: 'Solo suggeritore: tocca per vedere',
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
