import type { CountryLocale as Language } from "./countries"

export const translations = {
  en: {
    app: {
      title: "EartHunt",
      subtitle: "Find the missing countries",
    },
    splash: {
      subtitle: "Find the missing countries",
    },
    home: {
      world: "World",
      continent: "Continent",
      daily: "Daily Challenge",
      continents: "Continents",
      statsLabel: "Ranking and history",
      worldSubtitle: "Find countries across the entire globe",
      continentSubtitle: "Focus on a specific region",
      dailySubtitle: "A new challenge every day",
      doneForToday: "Done for today",
      scrollToSelect: "Scroll to select game mode",
    },
    continentSelect: {
      title: "Choose a Continent",
      EUROPE: "Europe",
      ASIA: "Asia",
      AMERICAS: "Americas",
      AFRICA: "Africa",
      OCEANIA: "Oceania",
      level: "Level",
      scrollToSelect: "Scroll to select continent",
    },
    game: {
      dailyChallenge: "Daily Challenge",
      worldLevel: "World - Level {{level}}",
      continentLevel: "{{continent}} - Lvl {{level}}",
      enterCountryName: "Enter a country name...",
      mapUnavailable:
        "The map could not load. You can still play: type the names of the missing countries.",
      missing: "missing", // Used as "X missing" (plural)
      missingOne: "missing", // Used as "1 missing"
      allCountriesFound: "All countries have been found",
      found: "{{country}} found!",
      alreadyFound: "{{country}} already found",
      notMissing: "{{country}} is not missing",
      unknownCountry: "No country by that name",
      levelComplete: "Level complete!",
      coins: "Coins",
      notEnoughCoins: "Not enough coins",
      nextHintCosts: "The next hint costs {{n}} coins",
      watchAdForCoins: "Watch an ad · +{{n}} coins",
      hint: "Hint",
      revealed: "It is {{country}}",
      coinWon: "+1 coin",
      coinsWon: "+{{n}} coins",
      noNewCoins: "Already won: no new coins",
    },
    tour: {
      skip: "Skip",
      next: "Next",
      done: "Got it!",
      replay: "Replay the tutorial",
      home: {
        modes: "Pick how you want to play",
        modesDesc:
          "World covers the whole planet, Continent narrows it down, and the Daily Challenge is the same puzzle for everyone.",
        switch: "Browse the modes",
        switchDesc: "Swipe the card sideways, or use the arrows.",
        stats: "Your progress",
        statsDesc: "Levels completed, stars earned and your ranking live here.",
      },
      game: {
        goal: "What you have to find",
        goalDesc:
          "Some countries have been removed from the map. This shows how many are left, and how long you have been at it.",
        search: "Name a country",
        searchDesc:
          "Type it here — French or English, accents optional. Found countries turn green on the map.",
        hints: "Stuck on one?",
        hintsDesc:
          "Ask for a hint: the first letter, then its position on the map, then the full name.",
      },
    },
    helpBubble: {
      howToPlay: "How to Play",
      hints: "Hints",
    },
    hintsHelp: {
      tapHint: "Tap a hint to reveal information about a missing country:",
      firstLetter: "First Letter",
      firstLetterDesc: "Reveals the first letter of a missing country",
      showOnMap: "Show on Map",
      showOnMapDesc: "Briefly highlights a missing country on the map",
      unlockFirstLetter: "Unlock by using First Letter first",
      fullName: "Full Name",
      fullNameDesc: "Reveals the full name of a missing country",
      unlockMapFirst: "Unlock by using First Letter and Show on Map first",
      mapHintResult: "Check the map - highlighted in yellow!",
      startsWith: 'Starts with "{{letter}}"',
      chooseMode: "Choose a Mode",
      chooseModeDesc: "Pick World, Continent, or Daily Challenge from the home screen.",
      findMissing: "Find Missing Countries",
      findMissingDesc:
        "Some countries are removed from the map. Type their names in the search bar to find them.",
      useMap: "Use the Map",
      useMapDesc:
        "Pan and zoom the interactive map. Missing countries appear as dashed outlines. Found countries turn green.",
      getHints: "Get Hints",
      getHintsDesc:
        "Stuck? Use hints to reveal the first letter, highlight the location, or show the full name.",
      gotIt: "Got it!",
    },
    success: {
      perfect: "Perfect!",
      greatJob: "Great Job!",
      wellDone: "Well Done!",
      countriesFound: "Countries Found",
      totalTime: "Total Time",
      accuracy: "Accuracy",
      hintsUsed: "Hints Used",
      backToHome: "Back to Home",
      nextLevel: "Next Level",
    },
    speedRun: {
      title: "Speed-run",
      subtitle: "Every country, against the clock",
      progress: "{{found}} / {{total}} countries",
      time: "Time: {{time}}",
      rank: "Rank: {{rank}} of {{players}}",
      best: "Your best: {{time}}",
      rankLoading: "Working out your rank…",
      rankOffline: "Reconnect to see your rank",
      again: "Play again",
    },
    errors: {
      couldNotStartGame: "Could not start game",
      failedToLoad: "Failed to load level",
    },
    stats: {
      gameMode: "Game mode",
      allModes: "All",
    },
    profile: {
      back: "Back",
      settings: "Settings",
      gameHistory: "Game History",
      worldRanking: "World Ranking",
      stats: "Stats",
      daysCompleted: "Days completed",
      todaysRank: "Today's rank",
      globalRank: "Daily challenge rank",
      title: "Ranking and history",
      rankGlobal: "Global rank",
      challengesWon: "Challenges completed",
      tabAll: "All",
      tabLevels: "Levels",
      tabDaily: "Daily challenges",
      dailyBadge: "Challenge",
      rank: "rank {{n}}",
      unranked: "unranked",
      loadError: "Could not load your stats",
      retry: "Try again",
      close: "Close",
      loading: "Loading...",
      noHistory: "No games played yet",
      noUser: "Start a game to see your stats",
      level: "Level",
      bestRankInMode: "Best rank in this mode",
      globalRankInMode: "Best rank in this mode",
      notRanked: "Not ranked yet",
    },
    legal: {
      open: "Privacy & Terms",
      privacyTitle: "Privacy Policy",
      termsTitle: "Terms of Use",
      lastUpdated: "Last updated",
      close: "Close",
    },
  },
  fr: {
    app: {
      title: "EartHunt",
      subtitle: "Trouve les pays manquants",
    },
    splash: {
      subtitle: "Trouve les pays manquants",
    },
    home: {
      world: "Monde",
      continent: "Continent",
      daily: "Défi du jour",
      continents: "Continents",
      statsLabel: "Classement et historique",
      worldSubtitle: "Retrouve les pays du monde entier",
      continentSubtitle: "Concentre-toi sur une région",
      dailySubtitle: "Un nouveau défi chaque jour",
      doneForToday: "Terminé pour aujourd'hui",
      scrollToSelect: "Glisse pour choisir le mode",
    },
    continentSelect: {
      title: "Choisis un continent",
      EUROPE: "Europe",
      ASIA: "Asie",
      AMERICAS: "Amériques",
      AFRICA: "Afrique",
      OCEANIA: "Océanie",
      level: "Niveau",
      scrollToSelect: "Glisse pour choisir le continent",
    },
    game: {
      dailyChallenge: "Défi du jour",
      worldLevel: "Monde - Niveau {{level}}",
      continentLevel: "{{continent}} - Niv. {{level}}",
      enterCountryName: "Tape le nom d'un pays...",
      mapUnavailable:
        "La carte n'a pas pu se charger. Tu peux quand même jouer : tape le nom des pays manquants.",
      missing: "manquants", // Used as "X manquants" (plural)
      missingOne: "manquant", // Used as "1 manquant"
      allCountriesFound: "Tous les pays ont été trouvés",
      found: "{{country}} trouvé !",
      alreadyFound: "{{country}} déjà trouvé",
      notMissing: "{{country}} n'est pas manquant",
      unknownCountry: "Aucun pays de ce nom",
      levelComplete: "Niveau terminé !",
      coins: "Pièces",
      notEnoughCoins: "Pas assez de pièces",
      nextHintCosts: "L'indice suivant coûte {{n}} pièces",
      watchAdForCoins: "Regarder une pub · +{{n}} pièces",
      hint: "Indice",
      revealed: "C'est {{country}}",
      coinWon: "+1 pièce",
      coinsWon: "+{{n}} pièces",
      noNewCoins: "Déjà gagné : pas de nouvelles pièces",
    },
    tour: {
      skip: "Passer",
      next: "Suivant",
      done: "Compris !",
      replay: "Revoir le tutoriel",
      home: {
        modes: "Choisis ta façon de jouer",
        modesDesc:
          "Monde couvre toute la planète, Continent resserre le jeu, et le Défi du jour est la même grille pour tout le monde.",
        switch: "Parcours les modes",
        switchDesc: "Fais glisser la carte sur le côté, ou utilise les flèches.",
        stats: "Ta progression",
        statsDesc: "Niveaux terminés, étoiles gagnées et classement sont réunis ici.",
      },
      game: {
        goal: "Ce qu'il faut trouver",
        goalDesc:
          "Des pays ont été retirés de la carte. Ici s'affichent combien il en reste, et depuis combien de temps tu cherches.",
        search: "Nomme un pays",
        searchDesc:
          "Tape-le ici — en français ou en anglais, avec ou sans accents. Les pays trouvés passent au vert sur la carte.",
        hints: "Un pays qui résiste ?",
        hintsDesc:
          "Demande un indice : la première lettre, puis sa position sur la carte, puis le nom complet.",
      },
    },
    helpBubble: {
      howToPlay: "Comment jouer",
      hints: "Indices",
    },
    hintsHelp: {
      tapHint: "Choisis un indice pour révéler un pays manquant :",
      firstLetter: "Première lettre",
      firstLetterDesc: "Révèle la première lettre d'un pays manquant",
      showOnMap: "Voir sur la carte",
      showOnMapDesc: "Met en évidence un pays manquant sur la carte",
      unlockFirstLetter: "Utilise d'abord Première lettre",
      fullName: "Nom complet",
      fullNameDesc: "Révèle le nom complet d'un pays manquant",
      unlockMapFirst: "Utilise d'abord Première lettre et Voir sur la carte",
      mapHintResult: "Regarde la carte - surligné en jaune !",
      startsWith: 'Commence par "{{letter}}"',
      chooseMode: "Choisir un mode",
      chooseModeDesc: "Choisis Monde, Continent ou Défi du jour sur l'écran d'accueil.",
      findMissing: "Trouver les pays manquants",
      findMissingDesc:
        "Certains pays sont retirés de la carte. Tape leurs noms dans la barre de recherche.",
      useMap: "Utiliser la carte",
      useMapDesc:
        "Déplace et zoome sur la carte. Les pays manquants apparaissent en pointillés. Les pays trouvés deviennent verts.",
      getHints: "Obtenir des indices",
      getHintsDesc:
        "Bloqué ? Utilise les indices pour révéler la première lettre, la position ou le nom complet.",
      gotIt: "Compris !",
    },
    success: {
      perfect: "Parfait !",
      greatJob: "Très bien !",
      wellDone: "Bravo !",
      countriesFound: "Pays trouvés",
      totalTime: "Temps total",
      accuracy: "Précision",
      hintsUsed: "Indices utilisés",
      backToHome: "Retour à l'accueil",
      nextLevel: "Niveau suivant",
    },
    speedRun: {
      title: "Speed-run",
      subtitle: "Tous les pays, contre la montre",
      progress: "{{found}} / {{total}} pays",
      time: "Temps : {{time}}",
      rank: "Classement : {{rank}} sur {{players}}",
      best: "Ton record : {{time}}",
      rankLoading: "Calcul de ton classement…",
      rankOffline: "Reconnecte-toi pour voir ton classement",
      again: "Recommencer",
    },
    errors: {
      couldNotStartGame: "Impossible de démarrer le jeu",
      failedToLoad: "Échec du chargement du niveau",
    },
    stats: {
      gameMode: "Mode de jeu",
      allModes: "Tous",
    },
    profile: {
      back: "Retour",
      settings: "Paramètres",
      gameHistory: "Historique des parties",
      worldRanking: "Classement mondial",
      stats: "Statistiques",
      daysCompleted: "Jours complétés",
      todaysRank: "Rang du jour",
      globalRank: "Rang au défi du jour",
      title: "Classement et historique",
      rankGlobal: "Rang global",
      challengesWon: "Défis réussis",
      tabAll: "Tout",
      tabLevels: "Niveaux",
      tabDaily: "Défis du jour",
      dailyBadge: "Défi",
      rank: "rang {{n}}",
      unranked: "non classé",
      loadError: "Impossible de charger tes stats",
      retry: "Réessayer",
      close: "Fermer",
      loading: "Chargement...",
      noHistory: "Aucune partie jouée",
      noUser: "Lance une partie pour voir tes stats",
      level: "Niveau",
      bestRankInMode: "Meilleur rang dans ce mode",
      globalRankInMode: "Meilleur rang dans ce mode",
      notRanked: "Pas encore classé",
    },
    legal: {
      open: "Confidentialité & CGU",
      privacyTitle: "Politique de confidentialité",
      termsTitle: "Conditions d'utilisation",
      lastUpdated: "Dernière mise à jour",
      close: "Fermer",
    },
  },
} as const

function getNested(obj: Record<string, unknown>, keys: string[]): unknown {
  let value: unknown = obj
  for (const k of keys) {
    if (value && typeof value === "object" && k in value) {
      value = (value as Record<string, unknown>)[k]
    } else {
      return undefined
    }
  }
  return value
}

export function t(lang: Language, key: string): string {
  const keys = key.split(".")
  const value = getNested(translations[lang] as Record<string, unknown>, keys)
  if (typeof value === "string") return value
  const fallback = getNested(translations.en as Record<string, unknown>, keys)
  return typeof fallback === "string" ? fallback : key
}

export function tReplace(
  lang: Language,
  key: string,
  params: Record<string, string | number>
): string {
  let str = t(lang, key)
  for (const [k, v] of Object.entries(params)) {
    str = str.replace(new RegExp(`\\{\\{${k}\\}\\}`, "g"), String(v))
  }
  return str
}
