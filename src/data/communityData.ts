export const communityPhotos = {
  awa: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=160&q=75",
  iba: "https://images.unsplash.com/photo-1610041321063-bbaf5286de89?auto=format&fit=crop&w=160&q=75",
  moussa:
    "https://images.unsplash.com/photo-1690671832354-9fe1f3ae559d?auto=format&fit=crop&w=160&q=75",
  laye: "https://images.unsplash.com/photo-1610041321420-a596dd14ebc9?auto=format&fit=crop&w=160&q=75",
}

export type DemoMessage = {
  id: number
  author: string
  avatar: string
  time: string
  content: string
  reactions?: { label: string; count: number }[]
  pinned?: boolean
  replyTo?: string
}

export const communities = [
  {
    id: "dk",
    short: "DK",
    name: "Dakar Kings",
    game: "FC 25",
    description: "Team compétitive de Dakar · entraînements et scrims.",
    unread: 4,
    channels: [
      { id: "general", name: "général", type: "text" as const, unread: 3 },
      {
        id: "players",
        name: "recherche-de-joueurs",
        type: "text" as const,
        unread: 1,
      },
      { id: "announcements", name: "annonces", type: "text" as const },
      { id: "strategy", name: "stratégie", type: "text" as const },
      { id: "scrims", name: "tournois-et-scrims", type: "text" as const },
      {
        id: "voice-squad",
        name: "Squad classée",
        type: "voice" as const,
        participants: ["Awa.gg", "IbaPro", "LayeControl"],
      },
      {
        id: "voice-chill",
        name: "Détente",
        type: "voice" as const,
        participants: ["NdarQueen"],
      },
    ],
  },
  {
    id: "df",
    short: "DF",
    name: "Dakar Fighters",
    game: "Tekken 8",
    description: "La communauté versus fighting du Sénégal.",
    unread: 0,
    channels: [
      { id: "general", name: "général", type: "text" as const },
      { id: "matchmaking", name: "matchmaking", type: "text" as const },
      {
        id: "voice-training",
        name: "Training room",
        type: "voice" as const,
        participants: [],
      },
    ],
  },
  {
    id: "sn",
    short: "SN",
    name: "Sunu Network",
    game: "Multi-gaming",
    description: "Joueurs du Sénégal, tous jeux et tous niveaux.",
    unread: 2,
    channels: [
      { id: "welcome", name: "bienvenue", type: "text" as const },
      { id: "general", name: "général", type: "text" as const, unread: 2 },
      {
        id: "voice-lobby",
        name: "Lobby",
        type: "voice" as const,
        participants: ["Khadija_FPS"],
      },
    ],
  },
]

export const initialMessages: Record<string, DemoMessage[]> = {
  "dk-general": [
    {
      id: 1,
      author: "Awa.gg",
      avatar: communityPhotos.awa,
      time: "Aujourd’hui à 18:12",
      content:
        "Bonsoir la team ! Le scrim de samedi est confirmé. On se retrouve à 20h pour le warm-up.",
      reactions: [{ label: "GG", count: 6 }],
      pinned: true,
    },
    {
      id: 2,
      author: "IbaPro",
      avatar: communityPhotos.iba,
      time: "18:16",
      content:
        "Parfait. @Moussa_GG tu peux prendre le poste de milieu cette fois ?",
      reactions: [{ label: "+1", count: 3 }],
    },
    {
      id: 3,
      author: "Moussa_GG",
      avatar: communityPhotos.moussa,
      time: "18:20",
      content:
        "Présent. Je teste une nouvelle compo ce soir dans le salon vocal.",
      replyTo: "IbaPro",
    },
  ],
  "dk-players": [
    {
      id: 4,
      author: "LayeControl",
      avatar: communityPhotos.laye,
      time: "Aujourd’hui à 17:48",
      content:
        "Recherche 2 joueurs FC 25, niveau division 3 minimum. Session à partir de 21h.",
      reactions: [{ label: "Dispo", count: 2 }],
    },
  ],
  "dk-announcements": [],
  "dk-strategy": [],
  "dk-scrims": [],
  "df-general": [
    {
      id: 5,
      author: "NdarQueen",
      avatar: communityPhotos.moussa,
      time: "Hier à 22:05",
      content: "Le bracket du prochain tournoi Tekken est disponible.",
      pinned: true,
    },
  ],
  "df-matchmaking": [],
  "sn-welcome": [],
  "sn-general": [],
  "dm-awa": [
    {
      id: 6,
      author: "Awa.gg",
      avatar: communityPhotos.awa,
      time: "18:42",
      content: "On lance une partie à 21h ?",
      reactions: [{ label: "GG", count: 1 }],
    },
  ],
  "dm-iba": [
    {
      id: 8,
      author: "IbaPro",
      avatar: communityPhotos.iba,
      time: "17:54",
      content: "Tu es disponible pour le prochain scrim ?",
    },
  ],
  "dm-laye": [
    {
      id: 7,
      author: "LayeControl",
      avatar: communityPhotos.laye,
      time: "Hier",
      content: "Bien joué pour hier !",
    },
  ],
}

export const members = [
  {
    name: "Awa.gg",
    role: "Propriétaire",
    status: "En jeu · FC 25",
    avatar: communityPhotos.awa,
    online: true,
  },
  {
    name: "IbaPro",
    role: "Administrateur",
    status: "Disponible",
    avatar: communityPhotos.iba,
    online: true,
  },
  {
    name: "Moussa_GG",
    role: "Membre",
    status: "En ligne",
    avatar: communityPhotos.moussa,
    online: true,
  },
  {
    name: "LayeControl",
    role: "Membre",
    status: "Hors ligne",
    avatar: communityPhotos.laye,
    online: false,
  },
]

export const directMessages = [
  {
    id: "iba",
    name: "IbaPro",
    preview: "Tu es disponible pour le prochain scrim ?",
    time: "17:54",
    avatar: communityPhotos.iba,
    unread: 0,
  },
  {
    id: "awa",
    name: "Awa.gg",
    preview: "On lance une partie à 21h ?",
    time: "18:42",
    avatar: communityPhotos.awa,
    unread: 2,
  },
  {
    id: "laye",
    name: "LayeControl",
    preview: "Bien joué pour hier !",
    time: "Hier",
    avatar: communityPhotos.laye,
    unread: 0,
  },
]
