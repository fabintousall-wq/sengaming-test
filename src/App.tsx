import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import CommunityHub from "./components/CommunityHub"
import DiscoverScreen from "./components/DiscoverScreen"
import { directMessages } from "./data/communityData"
import { useTheme, type ThemePreference } from "./hooks/useTheme"

type Screen = "home" | "discover" | "play" | "messages" | "profile"
type StoryMode = "text" | "media"
type StoryLayer = {
  id: string
  kind: "text" | "sticker"
  content: string
  color: string
  x: number
  y: number
  size: number
  rotation: number
}
type StoryRecord = {
  name: string
  handle: string
  image: string
  unseen: boolean
  time: string
  mediaType?: "image" | "video" | "text"
  mediaSrc?: string
  background?: string
  textColor?: string
  fit?: "cover" | "contain"
  zoom?: number
  panX?: number
  panY?: number
  textStory?: string
  layers?: StoryLayer[]
}
type StoryUser = { name: string; handle: string; image: string; items: StoryRecord[] }

const photos = {
  setup:
    "https://images.unsplash.com/photo-1534423861386-85a16f5d13fd?auto=format&fit=crop&w=1200&q=78",
  avatar:
    "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=300&q=76",
  player:
    "https://images.unsplash.com/photo-1610041321063-bbaf5286de89?auto=format&fit=crop&w=600&q=78",
  portrait:
    "https://images.unsplash.com/photo-1690671832354-9fe1f3ae559d?auto=format&fit=crop&w=600&q=78",
  team: "https://images.unsplash.com/photo-1684224389895-ca9862cd625b?auto=format&fit=crop&w=1200&q=78",
}

const stories: StoryRecord[] = [
  {
    name: "Awa",
    handle: "@awa.gg",
    image: photos.avatar,
    unseen: true,
    time: "Il y a 12 min",
  },
  {
    name: "Iba",
    handle: "@ibapro",
    image: photos.player,
    unseen: true,
    time: "Il y a 28 min",
  },
  {
    name: "Moussa",
    handle: "@moussa7",
    image: photos.portrait,
    unseen: false,
    time: "Il y a 1 h",
  },
  {
    name: "Team DK",
    handle: "@dakar.kings",
    image: photos.team,
    unseen: false,
    time: "Il y a 3 h",
  },
]

// Les entrées qui partagent un handle forment les segments d'un même utilisateur.
function groupStories(records: StoryRecord[]): StoryUser[] {
  return records.reduce<StoryUser[]>((users, item) => {
    const existing = users.find((user) => user.handle === item.handle)
    if (existing) existing.items.push(item)
    else users.push({ name: item.name, handle: item.handle, image: item.image, items: [item] })
    return users
  }, [])
}

type IconName = "home" | "compass" | "chat" | "user" | "bell" | "search" | "plus" | "close" | "heart" | "comment" | "send" | "users" | "game" | "camera" | "type" | "back" | "more" | "check"

const paths: Record<IconName, React.ReactNode> = {
  home: (
    <>
      <path d="M3 10.8 12 3l9 7.8" />
      <path d="M5.5 9.5V21h13V9.5M9 21v-7h6v7" />
    </>
  ),
  compass: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
    </>
  ),
  chat: (
    <>
      <path d="M20 15a4 4 0 0 1-4 4H8l-5 2 1.6-4A7 7 0 0 1 3 12V9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v6Z" />
      <path d="M8 12h.01M12 12h.01M16 12h.01" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  heart: (
    <path d="M20.8 5.7a5.4 5.4 0 0 0-7.7 0L12 6.8l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7L12 22l8.8-8.6a5.4 5.4 0 0 0 0-7.7Z" />
  ),
  comment: (
    <path d="M21 11.5a8.4 8.4 0 0 1-9 8.5 9.8 9.8 0 0 1-4-.9L3 21l1.8-4.5A8 8 0 0 1 3 11.5a8.4 8.4 0 0 1 9-8.5 8.4 8.4 0 0 1 9 8.5Z" />
  ),
  send: (
    <>
      <path d="m22 2-9 20-3.5-8.5L1 10l21-8Z" />
      <path d="M9.5 13.5 22 2" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M17 11a4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.7" />
    </>
  ),
  game: (
    <>
      <path d="M8.5 7h7a6 6 0 0 1 5.8 7.5l-.9 3.2a2.5 2.5 0 0 1-4.2 1.1L14 16h-4l-2.2 2.8a2.5 2.5 0 0 1-4.2-1.1l-.9-3.2A6 6 0 0 1 8.5 7Z" />
      <path d="M7 11v4M5 13h4M17 12h.01M19 14h.01" />
    </>
  ),
  camera: (
    <>
      <path d="M4 7h3l1.5-2h7L17 7h3a2 2 0 0 1 2 2v10H2V9a2 2 0 0 1 2-2Z" />
      <circle cx="12" cy="13" r="4" />
    </>
  ),
  type: (
    <>
      <path d="M5 5h14M12 5v14M8 19h8" />
    </>
  ),
  back: <path d="m15 18-6-6 6-6" />,
  more: (
    <>
      <circle cx="5" cy="12" r="1" />
      <circle cx="12" cy="12" r="1" />
      <circle cx="19" cy="12" r="1" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
}

function Icon({
  name,
  size = 22,
  filled = false,
}: {
  name: IconName
  size?: number
  filled?: boolean
}) {
  return (
    <svg
      aria-hidden="true"
      className="shrink-0"
      fill={filled ? "currentColor" : "none"}
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[name]}
    </svg>
  )
}

function IconButton({
  icon,
  label,
  onClick,
  className = "",
}: {
  icon: IconName
  label: string
  onClick?: () => void
  className?: string
}) {
  return (
    <button
      aria-label={label}
      className={`icon-button ${className}`}
      onClick={onClick}
    >
      <Icon name={icon} />
    </button>
  )
}

function Button({
  children,
  onClick,
  variant = "primary",
  disabled = false,
  className = "",
}: {
  children: React.ReactNode
  onClick?: () => void
  variant?: "primary" | "secondary" | "ghost"
  disabled?: boolean
  className?: string
}) {
  return (
    <button
      className={`button button-${variant} ${className}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

function Avatar({
  src,
  name,
  size = "md",
}: {
  src: string
  name: string
  size?: "sm" | "md" | "lg"
}) {
  return (
    <img
      alt={`Avatar de ${name}`}
      className={`avatar avatar-${size}`}
      src={src}
    />
  )
}

function TopBar({ centerBrand = false, profileActive = false, notificationCount, unreadMessageCount, onOpenNotifications, onOpenMessages, onOpenProfile, onSearch }: { centerBrand?: boolean; profileActive?: boolean; notificationCount: number; unreadMessageCount: number; onOpenNotifications: () => void; onOpenMessages: () => void; onOpenProfile: () => void; onSearch: () => void }) {
  return <header className={`topbar ${centerBrand ? "home-topbar" : ""}`}>
    {centerBrand ? <div className="topbar-leading"><IconButton icon="search" label="Rechercher" onClick={onSearch} /></div> : <div className="brand"><img alt="SenGaming" className="brand-mark" src="/sengaming-logo.png" /></div>}
    {centerBrand && <div className="brand home-brand"><span>SENGAMING</span></div>}
    <div className="top-actions">
      {!centerBrand && <IconButton icon="search" label="Rechercher" onClick={onSearch} />}
      {centerBrand && <div className="notification-wrap"><IconButton icon="chat" label="Ouvrir les messages" onClick={onOpenMessages} />{unreadMessageCount > 0 && <span className="notification-dot" aria-label={unreadMessageCount + " messages non lus"}>{unreadMessageCount}</span>}</div>}
      <div className="notification-wrap"><IconButton icon="bell" label="Notifications" onClick={onOpenNotifications} />{notificationCount > 0 && <span className="notification-dot">{notificationCount}</span>}</div>
      <button aria-label="Ouvrir le profil" className={profileActive ? "header-profile-button active" : "header-profile-button"} onClick={onOpenProfile} title="Profil"><Avatar name="Moussa_GG" size="sm" src={photos.portrait} /></button>
    </div>
  </header>
}
function Stories({
  onCreate,
  onOpen,
  unseenHandles,
  users,
  ownStory,
  onOpenOwn,
}: {
  onCreate: () => void
  onOpen: (index: number) => void
  unseenHandles: string[]
  users: StoryUser[]
  ownStory: StoryRecord | null
  onOpenOwn: () => void
}) {
  return (
    <section className="stories-section">
      <div className="section-heading">
        <h2>Stories</h2>
        <span>24 h</span>
      </div>
      <div className="stories-scroll">
        <div className="story-item story-own-item">
          <button className="story-own-open" onClick={ownStory ? onOpenOwn : onCreate} aria-label={ownStory ? "Ouvrir votre story" : "Créer votre story"}>
            <span className={`story-ring story-own ${ownStory && unseenHandles.includes(ownStory.handle) ? "unseen" : ""}`}>
              <Avatar name="Votre story" size="lg" src={ownStory?.image ?? photos.portrait} />
            </span>
            <span>Votre story</span>
          </button>
          <button className="story-add" onClick={onCreate} aria-label="Ajouter une story">
              <Icon name="plus" size={15} />
          </button>
        </div>
        {users.map((story, index) => story.handle !== "@moussa.gg" && (
          <button
            className="story-item"
            key={story.handle}
            onClick={() => onOpen(index)}
          >
            <span className={`story-ring ${unseenHandles.includes(story.handle) ? "unseen" : "seen"}`}>
              <Avatar name={story.name} size="lg" src={story.image} />
            </span>
            <span>{story.name}</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function CommunityPost({ onToast }: { onToast: (message: string) => void }) {
  const [liked, setLiked] = useState(false)
  return (
    <article className="post">
      <div className="post-head">
        <div className="author">
          <Avatar name="Dakar Kings" src={photos.team} />
          <div>
            <strong>Dakar Kings</strong>
            <span>
              <span className="verified">✓</span> Esport · Il y a 34 min
            </span>
          </div>
        </div>
        <IconButton
          icon="more"
          label="Plus d’options"
          onClick={() => onToast("Options de publication ouvertes en démonstration.")}
        />
      </div>
      <div className="post-image-wrap">
        <img
          alt="Joueur devant son installation gaming"
          className="post-image"
          src={photos.setup}
        />
        <div className="event-label">
          <span>TOURNOI</span>
          <strong>SAM. 18:00</strong>
        </div>
      </div>
      <div className="post-actions" aria-label="Actions de la publication">
        <button
          aria-label={liked ? "Retirer J’aime" : "Aimer la publication"}
          className={liked ? "liked" : ""}
          onClick={() => {
            setLiked(!liked)
            onToast(liked ? "Mention J’aime retirée." : "Publication aimée.")
          }}
        >
          <Icon filled={liked} name="heart" size={21} />
          <span>{liked ? 129 : 128}</span>
        </button>
        <button
          aria-label="Voir les 24 commentaires"
          onClick={() => onToast("Discussion ouverte en démonstration.")}
        >
          <Icon name="comment" size={21} />
          <span>24</span>
        </button>
        <button
          aria-label="Partager"
          onClick={() => onToast("Lien de la publication copié.")}
        >
          <Icon name="send" size={21} />
        </button>
      </div>
      <p className="post-copy"><strong>Dakar Kings</strong> 
        La finale approche. On cherche notre cinquième joueur pour le tournoi FC
        25 de samedi. Qui est chaud pour représenter Dakar ?
      </p>
      <div className="tags">
        <span>#FC25</span>
        <span>#DakarGaming</span>
        <span>#TeamUp</span>
      </div>
      <button
        className="comments-link"
        onClick={() => onToast("Discussion ouverte en démonstration.")}
      >
        Afficher les commentaires
      </button>
    </article>
  )
}

function Home({
  onCreate,
  onStory,
  onToast,
  unseenHandles,
  users,
  ownStory,
  onOpenOwn,
}: {
  onCreate: () => void
  onStory: (index: number) => void
  onToast: (message: string) => void
  unseenHandles: string[]
  users: StoryUser[]
  ownStory: StoryRecord | null
  onOpenOwn: () => void
}) {
  return (
    <>
      <Stories onCreate={onCreate} onOpen={onStory} unseenHandles={unseenHandles} users={users} ownStory={ownStory} onOpenOwn={onOpenOwn} />
      <CommunityPost onToast={onToast} />
    </>
  )
}

const players = [
  {
    name: "Khadija_FPS",
    location: "Dakar",
    game: "Call of Duty",
    image: photos.avatar,
    online: true,
  },
  {
    name: "LayeControl",
    location: "Thiès",
    game: "FC 25",
    image: photos.player,
    online: true,
  },
  {
    name: "NdarQueen",
    location: "Saint-Louis",
    game: "Valorant",
    image: photos.portrait,
    online: false,
  },
]

function PlayHub({
  onNavigate,
  onToast,
}: {
  onNavigate: (screen: Screen) => void
  onToast: (message: string) => void
}) {
  const modules: {
    title: string
    description: string
    icon: IconName
    status: "Disponible" | "À venir"
    destination?: Screen
    action: string
  }[] = [
    {
      title: "Rank S",
      description: "Préparez-vous à la compétition classée SenGaming.",
      icon: "game",
      status: "À venir",
      action: "Bientôt disponible",
    },
    {
      title: "Matchmaking casual",
      description: "Parcourez les profils de joueurs et trouvez votre prochaine équipe.",
      icon: "users",
      status: "Disponible",
      destination: "discover",
      action: "Explorer les joueurs",
    },
    {
      title: "Tournois",
      description: "Un espace pour découvrir les compétitions à venir.",
      icon: "compass",
      status: "À venir",
      action: "Bientôt disponible",
    },
    {
      title: "Scrims",
      description: "Organisez des matchs d’entraînement avec votre team.",
      icon: "chat",
      status: "Disponible",
      destination: "messages",
      action: "Ouvrir les communautés",
    },
    {
      title: "Teams",
      description: "Retrouvez les communautés et équipes déjà présentes.",
      icon: "users",
      status: "Disponible",
      destination: "messages",
      action: "Voir les équipes",
    },
    {
      title: "Chill Party",
      description: "Passez par les salons vocaux de démonstration pour jouer détendu.",
      icon: "game",
      status: "Disponible",
      destination: "messages",
      action: "Voir les salons vocaux",
    },
  ]

  return (
    <section className="play-hub page-section">
      <header className="play-hero">
        <span className="eyebrow">SENGAMING · À VOUS DE JOUER</span>
        <h1>Votre prochaine partie commence ici.</h1>
        <p>Choisissez un mode et retrouvez les joueurs qui partagent votre envie de jouer.</p>
        <div className="play-hero-mark" aria-hidden="true">
          <Icon name="game" size={30} />
        </div>
      </header>
      <div className="play-section-heading">
        <div>
          <span className="eyebrow">LES MODES SENGAMING</span>
          <h2>Quel est votre plan ?</h2>
        </div>
        <span>6 espaces</span>
      </div>
      <div className="play-grid">
        {modules.map((module) => (
          <article className="play-card" key={module.title}>
            <div className="play-card-top">
              <span className="play-card-icon"><Icon name={module.icon} size={22} /></span>
              <span className={`play-status ${module.status === "Disponible" ? "available" : "soon"}`}>
                <i />{module.status}
              </span>
            </div>
            <h3>{module.title}</h3>
            <p>{module.description}</p>
            <button
              className={module.destination ? "play-card-action" : "play-card-action muted"}
              onClick={() => {
                if (module.destination) onNavigate(module.destination)
                else onToast(`${module.title} sera disponible dans une prochaine étape.`)
              }}
            >
              {module.action}<span aria-hidden="true">→</span>
            </button>
          </article>
        ))}
      </div>
      <p className="play-note">Les espaces de communauté et salons vocaux sont des démonstrations locales. Aucun matchmaking ni appel réel n’est établi.</p>
    </section>
  )
}

function Profile({
  onToast,
  onQuitDemo,
  setTheme,
  theme,
}: {
  onToast: (message: string) => void
  onQuitDemo: () => void
  setTheme: (theme: ThemePreference) => void
  theme: ThemePreference
}) {
  const [confirmingExit, setConfirmingExit] = useState(false)
  const favoriteGames = [
    { name: "EA SPORTS FC 25", short: "FC", detail: "Football" },
    { name: "Call of Duty", short: "COD", detail: "FPS" },
    { name: "Tekken 8", short: "T8", detail: "Combat" },
  ]

  return (
    <section className="profile-page profile-redesign">
      <div className="profile-hero-banner">
        <span className="profile-hero-kicker">SENGAMING / PLAYER CARD</span>
        <span className="profile-hero-mark" aria-hidden="true">S</span>
      </div>
      <div className="profile-redesign-content">
        <div className="profile-identity-row">
          <div className="profile-redesign-avatar">
            <Avatar name="Moussa" src={photos.portrait} />
          </div>
          <div className="profile-identity-copy">
            <span className="eyebrow">PROFIL JOUEUR &middot; D&Eacute;MO LOCALE</span>
            <h1>Moussa_GG</h1>
            <p>@moussa.gg &middot; Dakar, S&eacute;n&eacute;gal</p>
          </div>
          <a className="profile-settings-shortcut" href="#profile-settings" aria-label="Accéder aux paramètres" title="Paramètres">
            <span aria-hidden="true">&#9881;</span>
          </a>
        </div>

        <p className="profile-bio">Milieu le jour, gamer la nuit. Toujours partant pour une bonne squad et un match sans prise de t&ecirc;te.</p>
        <div className="profile-primary-actions">
          <Button className="profile-edit-button" onClick={() => onToast("L'édition du profil n'est pas disponible dans cette démonstration.")} variant="primary">
            Modifier mon profil
          </Button>
          <a className="profile-settings-text-link" href="#profile-settings">Param&egrave;tres</a>
        </div>

        <section className="profile-content-section profile-games-section" aria-labelledby="profile-games-title">
          <div className="profile-section-heading">
            <div><span className="profile-section-index">01 / MES JEUX</span><h2 id="profile-games-title">Biblioth&egrave;que de jeux</h2></div>
            <span className="profile-section-note">S&eacute;lection locale</span>
          </div>
          <div className="profile-game-grid">
            {favoriteGames.map((game, index) => (
              <article className="profile-game-card" key={game.name}>
                <span className={"profile-game-mark profile-game-mark-" + index}>{game.short}</span>
                <span className="profile-game-copy"><strong>{game.name}</strong><small>{game.detail} &middot; Jeu favori</small></span>
                <span className="profile-game-arrow" aria-hidden="true">&#8599;</span>
              </article>
            ))}
          </div>
          <p className="profile-data-caption">Jeux favoris renseign&eacute;s dans les donn&eacute;es de d&eacute;monstration du profil.</p>
        </section>

        <div className="profile-secondary-grid">
          <section className="profile-content-section profile-quiet-section" aria-labelledby="profile-clips-title">
            <div className="profile-section-heading">
              <div><span className="profile-section-index">02 / CONTENUS</span><h2 id="profile-clips-title">Mes clips</h2></div>
              <span className="profile-section-icon" aria-hidden="true">&#9654;</span>
            </div>
            <p className="profile-empty-copy">Aucun clip n&rsquo;est disponible sur ce profil de d&eacute;monstration.</p>
          </section>
          <section className="profile-content-section profile-quiet-section" aria-labelledby="profile-activity-title">
            <div className="profile-section-heading">
              <div><span className="profile-section-index">03 / PARCOURS</span><h2 id="profile-activity-title">Activit&eacute; &amp; progression</h2></div>
              <span className="profile-section-icon" aria-hidden="true">&#8764;</span>
            </div>
            <p className="profile-empty-copy">Les statistiques, rangs et activit&eacute;s ne sont pas synchronis&eacute;s dans cette version.</p>
          </section>
        </div>
        <section className="profile-content-section profile-team-section" aria-labelledby="profile-team-title">
          <div className="profile-section-heading">
            <div><span className="profile-section-index">04 / COLLECTIF</span><h2 id="profile-team-title">Mes &eacute;quipes</h2></div>
            <span className="profile-section-icon" aria-hidden="true">&#8984;</span>
          </div>
          <p className="profile-empty-copy">Aucune affiliation d&rsquo;&eacute;quipe n&rsquo;est renseign&eacute;e sur ce profil local.</p>
        </section>

        <section className="settings-block profile-settings-section" id="profile-settings" aria-labelledby="profile-settings-title">
          <div className="profile-section-heading">
            <div><span className="profile-section-index">PR&Eacute;F&Eacute;RENCES</span><h2 id="profile-settings-title">Param&egrave;tres</h2></div>
            <span className="profile-section-note">Enregistr&eacute;s sur cet appareil</span>
          </div>
          <div className="profile-theme-heading"><strong>Apparence</strong><span>Th&egrave;me de l&rsquo;application</span></div>
          <div className="theme-options" role="group" aria-label="Th&egrave;me">
            {([
              ["dark", "Sombre"],
              ["light", "Clair"],
              ["system", "Selon l’appareil"],
            ] as [ThemePreference, string][]).map(([value, label]) => (
              <button
                className={theme === value ? "active" : ""}
                key={value}
                onClick={() => {
                  setTheme(value)
                  onToast("Th\u00e8me - " + label + " activ\u00e9.")
                }}
              >
                <i className={"profile-theme-symbol profile-theme-" + value} aria-hidden="true" />
                {label}
                {theme === value && <b aria-label="Thème sélectionné">&#10003;</b>}
              </button>
            ))}
          </div>
        </section>
        <section className="profile-account-section" aria-labelledby="profile-account-title">
          <div className="profile-section-heading">
            <div><span className="profile-section-index">COMPTE</span><h2 id="profile-account-title">Compte &amp; s&eacute;curit&eacute;</h2></div>
          </div>
          <div className="profile-account-row"><span className="profile-account-mark">M</span><div><strong>Moussa_GG</strong><small>Aucun compte ni e-mail connect&eacute; en mode d&eacute;mo.</small></div></div>
          <div className="profile-unavailable-row"><span>Mot de passe</span><span>Disponible avec un service de compte</span></div>
          <div className="profile-unavailable-row"><span>Notifications et confidentialit&eacute;</span><span>Pr&eacute;f&eacute;rences non disponibles</span></div>
        </section>
        <section className="profile-about-section" aria-label="Aide et informations">
          <strong>SenGaming</strong><span>Prototype local &middot; version 1.0.0</span><small>Aide, support et documents l&eacute;gaux non configur&eacute;s.</small>
        </section>
        <section className="profile-exit-section" aria-labelledby="profile-exit-title">
          <div><h2 id="profile-exit-title">Quitter l&rsquo;aper&ccedil;u</h2><p>Vous utilisez SenGaming en mode d&eacute;monstration locale. Aucune session ne sera d&eacute;connect&eacute;e.</p></div>
          {!confirmingExit ? <button onClick={() => setConfirmingExit(true)}>Quitter le mode d&eacute;mo</button> : <div className="profile-exit-confirm"><span>Revenir &agrave; l&rsquo;&eacute;cran de bienvenue ?</span><button onClick={onQuitDemo}>Confirmer</button><button onClick={() => setConfirmingExit(false)}>Annuler</button></div>}
        </section>
      </div>
    </section>
  )
}

function BottomNav({
  screen,
  setScreen,
}: {
  screen: Screen
  setScreen: (screen: Screen) => void
}) {
  const items: { id: Screen; label: string; icon: IconName }[] = [
    { id: "home", label: "Accueil", icon: "home" },
    { id: "discover", label: "Découvrir", icon: "compass" },
    { id: "play", label: "Jouer", icon: "game" },
  ]
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {items.map((item) => (
        <button
          className={screen === item.id ? "active" : ""}
          key={item.id}
          onClick={() => setScreen(item.id)}
        >
          <span className="nav-icon">
            <Icon
              filled={screen === item.id && item.id === "home"}
              name={item.icon}
            />
          </span>
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  )
}

function StoryViewer({
  initialIndex,
  onClose,
  onViewed,
  users,
}: {
  initialIndex: number
  onClose: () => void
  onViewed: (handle: string) => void
  users: StoryUser[]
}) {
  const [userIndex, setUserIndex] = useState(initialIndex)
  const [itemIndex, setItemIndex] = useState(0)
  const [progress, setProgress] = useState(0)
  const progressRef = useRef(0)
  const [paused, setPaused] = useState(false)
  const [dragX, setDragX] = useState(0)
  const [slideDirection, setSlideDirection] = useState<"next" | "previous">("next")
  const [reaction, setReaction] = useState<{ emoji: string; id: number } | null>(null)
  const [reply, setReply] = useState("")
  const [replyNotice, setReplyNotice] = useState("")
  const [closing, setClosing] = useState(false)
  const [mediaError, setMediaError] = useState(false)
  const gesture = useRef<{ x: number; y: number; at: number } | null>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const storyUser = users[userIndex]
  const story = storyUser?.items[itemIndex]
  const duration = 6000

  useEffect(() => {
    if (storyUser) onViewed(storyUser.handle)
  }, [storyUser?.handle, onViewed])

  useEffect(() => {
    setMediaError(false)
  }, [userIndex, itemIndex])

  useEffect(() => {
    if (!reaction) return
    const timer = window.setTimeout(() => setReaction(null), 1250)
    return () => window.clearTimeout(timer)
  }, [reaction])

  useEffect(() => {
    if (story?.mediaType === "video") {
      if (paused || closing) videoRef.current?.pause()
      else void videoRef.current?.play().catch(() => undefined)
      return
    }
    if (paused || closing || !story) return
    const startedAt = performance.now() - (progressRef.current / 100) * duration
    let frame = 0
    const tick = (now: number) => {
      const nextProgress = Math.min(100, ((now - startedAt) / duration) * 100)
      progressRef.current = nextProgress
      setProgress(nextProgress)
      if (nextProgress >= 100) advance(1)
      else frame = window.requestAnimationFrame(tick)
    }
    frame = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frame)
  }, [userIndex, itemIndex, paused, closing, story])

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeViewer()
      if (event.key === "ArrowRight") advance(1)
      if (event.key === "ArrowLeft") advance(-1)
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [userIndex, itemIndex, closing])

  function closeViewer() {
    if (closing) return
    setClosing(true)
    window.setTimeout(onClose, 180)
  }

  function advance(direction: 1 | -1) {
    const user = users[userIndex]
    if (!user) return
    if (direction > 0 && itemIndex < user.items.length - 1) {
      setSlideDirection("next")
      progressRef.current = 0
      setProgress(0)
      setItemIndex((value) => value + 1)
      return
    }
    if (direction < 0 && itemIndex > 0) {
      setSlideDirection("previous")
      progressRef.current = 0
      setProgress(0)
      setItemIndex((value) => value - 1)
      return
    }
    const nextUser = userIndex + direction
    if (nextUser < 0) return
    if (nextUser >= users.length) {
      closeViewer()
      return
    }
    setSlideDirection(direction > 0 ? "next" : "previous")
    progressRef.current = 0
    setProgress(0)
    setReply("")
    setReplyNotice("")
    setUserIndex(nextUser)
    setItemIndex(direction > 0 ? 0 : users[nextUser].items.length - 1)
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("button, input")) return
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = { x: event.clientX, y: event.clientY, at: performance.now() }
    setPaused(true)
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!gesture.current) return
    const dx = event.clientX - gesture.current.x
    const dy = event.clientY - gesture.current.y
    setDragX(Math.abs(dx) > Math.abs(dy) ? dx : 0)
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const start = gesture.current
    if (!start) return
    gesture.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    const elapsed = Math.max(1, performance.now() - start.at)
    const swipeX = Math.abs(dx) > 54 || (Math.abs(dx) > 24 && Math.abs(dx) / elapsed > 0.45)
    setDragX(0)
    if (dy > 90 && dy > Math.abs(dx)) closeViewer()
    else if (swipeX) advance(dx < 0 ? 1 : -1)
    else if (Math.abs(dx) < 12 && Math.abs(dy) < 12 && elapsed < 280) {
      advance(event.clientX > window.innerWidth / 2 ? 1 : -1)
    }
    setPaused(false)
  }

  return (
    <div
      className={`story-viewer ${closing ? "is-closing" : ""}`}
      onPointerCancel={() => { gesture.current = null; setDragX(0); setPaused(false) }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{ "--story-drag-x": `${dragX}px` } as React.CSSProperties}
    >
      {story && !mediaError && story.mediaType === "video" && <video autoPlay className={`story-background story-slide-${slideDirection}`} key={`${userIndex}-${itemIndex}`} muted onEnded={() => advance(1)} onError={() => setMediaError(true)} onTimeUpdate={(event) => { const video = event.currentTarget; if (video.duration) { const value = video.currentTime / video.duration * 100; progressRef.current = value; setProgress(value) } }} playsInline ref={videoRef} src={story.mediaSrc} style={{ objectFit: story.fit ?? "cover", transform: `translate3d(calc(var(--story-drag-x, 0px) + ${story.panX ?? 0}px), ${story.panY ?? 0}px, 0) scale(${story.zoom ?? 1})` }} />}
      {story && !mediaError && story.mediaType !== "video" && story.mediaType !== "text" && <img alt={`Story de ${storyUser.name}`} className={`story-background story-slide-${slideDirection}`} key={`${userIndex}-${itemIndex}`} onError={() => setMediaError(true)} src={story.mediaSrc ?? story.image} style={{ objectFit: story.fit ?? "cover", transform: `translate3d(calc(var(--story-drag-x, 0px) + ${story.panX ?? 0}px), ${story.panY ?? 0}px, 0) scale(${story.zoom ?? 1})` }} />}
      {story?.mediaType === "text" && <div className="story-background story-text-background" style={{ background: story.background ?? "#111", color: story.textColor ?? "#fff" }}>{story.textStory}</div>}
      {story?.layers?.map((layer) => <div className={`story-viewer-layer ${layer.kind}`} key={layer.id} style={{ left: `${layer.x}%`, top: `${layer.y}%`, color: layer.color, fontSize: `${layer.size}px`, transform: `translate(-50%, -50%) rotate(${layer.rotation}deg)` }}>{layer.content}</div>)}
      <div className="story-overlay" />
      <div className="story-progress" aria-label="Progression des stories">
        {(storyUser?.items ?? []).map((_, index) => (
          <span key={index}><i style={{ width: `${index < itemIndex ? 100 : index === itemIndex ? progress : 0}%` }} /></span>
        ))}
      </div>
      <div className="story-author">
        <Avatar name={storyUser?.name ?? "Joueur"} src={storyUser?.image ?? photos.avatar} />
        <div><strong>{storyUser?.handle ?? "Story indisponible"}</strong><span>{story?.time ?? ""}</span></div>
      </div>
      <IconButton className="story-close" icon="close" label="Fermer la story" onClick={closeViewer} />
      {(!story || mediaError) && <div className="story-empty">Cette story ne peut pas être affichée.</div>}
      <div aria-label="Réactions rapides" className="story-reactions" role="group">
        {["❤️", "😂", "🔥", "😮", "ðŸ‘"].map((emoji) => (
          <button aria-label={`Réagir avec ${emoji}`} key={emoji} onClick={() => setReaction({ emoji, id: Date.now() })} type="button">{emoji}</button>
        ))}
      </div>
      <div className="story-reply" onPointerDown={(event) => event.stopPropagation()}>
        <input aria-label="Répondre à la story" onBlur={() => setPaused(false)} onChange={(event) => setReply(event.target.value)} onFocus={() => setPaused(true)} placeholder={`Répondre à ${storyUser?.name ?? "ce gamer"}…`} value={reply} />
        <IconButton icon="send" label="Envoyer" onClick={() => { if (reply.trim()) setReplyNotice("L’envoi des réponses sera disponible avec la messagerie connectée.") }} />
      </div>
      {replyNotice && <div className="story-feedback" role="status">{replyNotice}</div>}
      {reaction && <div aria-live="polite" className="story-reaction-feedback" key={reaction.id}><span>{reaction.emoji}</span>{Array.from({ length: reaction.emoji === "❤️" ? 4 : 3 }, (_, i) => <i key={i}>{reaction.emoji === "❤️" ? "♥" : "✦"}</i>)}Réaction locale</div>}
    </div>
  )
}

function CreateStory({
  onCancel,
  onPublish,
}: {
  onCancel: () => void
  onPublish: (story: StoryRecord) => void
}) {
  const [mode, setMode] = useState<StoryMode>("media")
  const [file, setFile] = useState<File | null>(null)
  const [mediaUrl, setMediaUrl] = useState("")
  const [textStory, setTextStory] = useState("")
  const [layers, setLayers] = useState<StoryLayer[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [step, setStep] = useState<"edit" | "preview">("edit")
  const [background, setBackground] = useState("#111111")
  const [textColor, setTextColor] = useState("#ffffff")
  const [fit, setFit] = useState<"cover" | "contain">("cover")
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [error, setError] = useState("")
  const inputRef = useRef<HTMLInputElement>(null)
  const mediaUrlRef = useRef("")
  const keepMediaRef = useRef(false)
  const dragLayerRef = useRef<{ id: string; x: number; y: number; originX: number; originY: number } | null>(null)
  const dragMediaRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null)
  const selected = layers.find((layer) => layer.id === selectedId)
  const colors = ["#ffffff", "#111111", "#e53935", "#ff625e", "#ffd166"]

  useEffect(() => () => {
    if (mediaUrlRef.current && !keepMediaRef.current) URL.revokeObjectURL(mediaUrlRef.current)
  }, [])

  function selectFile(nextFile?: File) {
    setError("")
    if (!nextFile) return
    if (!nextFile.type.startsWith("image/") && !nextFile.type.startsWith("video/")) {
      setError("Choisissez une image ou une vidéo.")
      return
    }
    if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current)
    const nextUrl = URL.createObjectURL(nextFile)
    mediaUrlRef.current = nextUrl
    setMediaUrl(nextUrl)
    setFile(nextFile)
    setMode("media")
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  function addLayer(kind: StoryLayer["kind"], content: string) {
    const layer: StoryLayer = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      kind, content, color: "#ffffff", x: 50, y: 50, size: kind === "sticker" ? 35 : 26, rotation: 0,
    }
    setLayers((current) => [...current, layer])
    setSelectedId(layer.id)
  }

  function updateSelected(updates: Partial<StoryLayer>) {
    if (!selectedId) return
    setLayers((current) => current.map((layer) => layer.id === selectedId ? { ...layer, ...updates } : layer))
  }

  function pointerDownLayer(event: React.PointerEvent<HTMLDivElement>, layer: StoryLayer) {
    if (step !== "edit") return
    event.stopPropagation()
    event.currentTarget.setPointerCapture(event.pointerId)
    setSelectedId(layer.id)
    dragLayerRef.current = { id: layer.id, x: event.clientX, y: event.clientY, originX: layer.x, originY: layer.y }
  }

  function pointerMoveStage(event: React.PointerEvent<HTMLDivElement>) {
    const layerDrag = dragLayerRef.current
    const stage = event.currentTarget.getBoundingClientRect()
    if (layerDrag) {
      const dx = (event.clientX - layerDrag.x) / stage.width * 100
      const dy = (event.clientY - layerDrag.y) / stage.height * 100
      setLayers((current) => current.map((layer) => layer.id === layerDrag.id ? { ...layer, x: Math.max(4, Math.min(96, layerDrag.originX + dx)), y: Math.max(5, Math.min(95, layerDrag.originY + dy)) } : layer))
      return
    }
    if (dragMediaRef.current && file) {
      setPan({ x: dragMediaRef.current.panX + event.clientX - dragMediaRef.current.x, y: dragMediaRef.current.panY + event.clientY - dragMediaRef.current.y })
    }
  }

  function startMediaDrag(event: React.PointerEvent<HTMLDivElement>) {
    if (step !== "edit" || !file) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragMediaRef.current = { x: event.clientX, y: event.clientY, panX: pan.x, panY: pan.y }
  }

  function stopStageDrag() {
    dragLayerRef.current = null
    dragMediaRef.current = null
  }

  function cancel() {
    if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current)
    mediaUrlRef.current = ""
    onCancel()
  }

  function publish() {
    if (mode === "media" && (!file || !mediaUrl)) {
      setError("Importez une image ou une vidéo avant de continuer.")
      return
    }
    if (mode === "text" && !textStory.trim()) {
      setError("Écrivez un texte avant de publier.")
      return
    }
    if (mode === "media") keepMediaRef.current = true
    else if (mediaUrlRef.current) {
      URL.revokeObjectURL(mediaUrlRef.current)
      mediaUrlRef.current = ""
    }
    const record: StoryRecord = {
      name: "Moussa_GG", handle: "@moussa.gg", image: photos.portrait, unseen: true, time: "maintenant",
      mediaType: mode === "text" ? "text" : file?.type.startsWith("video/") ? "video" : "image",
      mediaSrc: mode === "media" ? mediaUrl : undefined,
      background, textColor, fit, zoom, panX: pan.x, panY: pan.y, textStory: textStory.trim(), layers,
    }
    onPublish(record)
  }

  const stageStyle: React.CSSProperties = { background, touchAction: "none" }
  const uploadedIsVideo = Boolean(file?.type.startsWith("video/"))

  return (
    <div className="create-story story-editor">
      <header className="create-header editor-header">
        <IconButton icon="close" label="Annuler la story" onClick={cancel} />
        <strong>{step === "edit" ? "Créer une story" : "Aperçu final"}</strong>
        {step === "edit" ? <button onClick={() => { setError(""); setStep("preview") }} disabled={mode === "media" ? !file : !textStory.trim()}>Aperçu</button> : <span />}
      </header>

      <div className="editor-body">
        <div className={`story-editor-stage ${step === "preview" ? "preview-mode" : ""}`} onPointerDown={startMediaDrag} onPointerMove={pointerMoveStage} onPointerUp={stopStageDrag} onPointerCancel={stopStageDrag} onClick={() => setSelectedId(null)} style={stageStyle}>
          {mode === "media" && mediaUrl && (uploadedIsVideo
            ? <video className="editor-media" src={mediaUrl} autoPlay muted loop playsInline style={{ objectFit: fit, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} />
            : <img className="editor-media" src={mediaUrl} alt="Aperçu du média importé" style={{ objectFit: fit, transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} />)}
          {mode === "text" && <div className="editor-main-text" style={{ color: textColor }}>{textStory || "Ton moment gaming"}</div>}
          <div className="editor-story-header"><Avatar name="Moussa_GG" size="sm" src={photos.portrait} /><span>@moussa.gg · maintenant</span></div>
          {layers.map((layer) => <div key={layer.id} className={`editor-layer ${layer.kind} ${selectedId === layer.id && step === "edit" ? "selected" : ""}`} style={{ left: `${layer.x}%`, top: `${layer.y}%`, color: layer.color, fontSize: `${layer.size}px`, transform: `translate(-50%,-50%) rotate(${layer.rotation}deg)` }} onPointerDown={(event) => pointerDownLayer(event, layer)} onPointerMove={pointerMoveStage} onPointerUp={stopStageDrag} onClick={(event) => { event.stopPropagation(); setSelectedId(layer.id) }}>{layer.content}</div>)}
          {step === "edit" && mode === "media" && !file && <button className="editor-import-prompt" onClick={() => inputRef.current?.click()}><Icon name="camera" size={30} /><strong>Choisir une photo ou vidéo</strong><span>Depuis votre appareil</span></button>}
        </div>

        <input ref={inputRef} className="editor-file-input" type="file" accept="image/*,video/*" onChange={(event) => { selectFile(event.target.files?.[0]); event.target.value = "" }} />
        {step === "edit" ? (
          <div className="editor-tools">
            <div className="editor-mode-row">
              <button className={mode === "media" ? "active" : ""} onClick={() => setMode("media")}>Photo / vidéo</button>
              <button className={mode === "text" ? "active" : ""} onClick={() => setMode("text")}>Story texte</button>
              {mode === "media" && <button className="editor-import-button" onClick={() => inputRef.current?.click()}>{file ? "Changer le média" : "+ Importer"}</button>}
            </div>
            {mode === "text" && <label className="editor-control-label">Votre texte<textarea maxLength={180} value={textStory} onChange={(event) => setTextStory(event.target.value)} placeholder="Partage ton moment gaming…" /></label>}
            {mode === "text" && <div className="editor-color-row"><span>Couleur du texte</span>{colors.map((color) => <button key={color} aria-label={`Texte ${color}`} className={textColor === color ? "active" : ""} style={{ background: color }} onClick={() => setTextColor(color)} />)}</div>}
            {mode === "media" && file && <div className="editor-media-controls"><div className="editor-control-row"><span>Recadrage</span><button className={fit === "cover" ? "active" : ""} onClick={() => setFit("cover")}>Remplir</button><button className={fit === "contain" ? "active" : ""} onClick={() => setFit("contain")}>Ajuster</button></div><label className="editor-range">Zoom <input type="range" min="1" max="2.5" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} /></label></div>}
            <div className="editor-sticker-row"><span>Stickers gaming</span>{["ðŸŽ®", "🔥", "GG", "LVL 01", "JEU", "TEAM", "VICTOIRE"].map((sticker) => <button key={sticker} onClick={() => addLayer("sticker", sticker)}>{sticker}</button>)}</div>
            <div className="editor-color-row"><span>Fond</span>{["#111111", "#e53935", "#ff625e", "#ffffff"].map((color) => <button key={color} aria-label={`Fond ${color}`} className={background === color ? "active" : ""} style={{ background: color }} onClick={() => setBackground(color)} />)}</div>
            <div className="editor-add-row"><button onClick={() => addLayer("text", "Ton texte")}>+ Ajouter du texte</button>{selected && <button className="editor-delete" onClick={() => { setLayers((current) => current.filter((layer) => layer.id !== selectedId)); setSelectedId(null) }}>Supprimer l’élément</button>}</div>
            {selected && <div className="editor-selected-tools"><label>Texte / sticker<input value={selected.content} onChange={(event) => updateSelected({ content: event.target.value })} /></label><label>Taille<input type="range" min="14" max="64" value={selected.size} onChange={(event) => updateSelected({ size: Number(event.target.value) })} /></label><label>Rotation<input type="range" min="-180" max="180" value={selected.rotation} onChange={(event) => updateSelected({ rotation: Number(event.target.value) })} /></label><div className="editor-color-row"><span>Couleur</span>{colors.map((color) => <button key={color} aria-label={`Texte ${color}`} style={{ background: color }} onClick={() => updateSelected({ color })} />)}</div></div>}
            {error && <p className="editor-error" role="alert">{error}</p>}
          </div>
        ) : <p className="editor-preview-note">Voilà comment votre story apparaîtra dans le lecteur SenGaming.</p>}
      </div>

      <footer className="create-footer editor-footer">
        {step === "preview" ? <Button variant="secondary" onClick={() => setStep("edit")}>Retour à l’édition</Button> : <Button variant="secondary" onClick={cancel}>Annuler</Button>}
        {step === "edit" ? <Button className="grow" disabled={mode === "media" ? !file : !textStory.trim()} onClick={() => { setError(""); setStep("preview") }}>Prévisualiser</Button> : <Button className="grow" onClick={publish}>Publier sur cet appareil</Button>}
      </footer>
    </div>
  )
}

type AuthRoute = "splash" | "welcome" | "login" | "signup"
type EntryRoute = AuthRoute | "app"
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>
}
type InstallHelpKind = "ios" | "manual"

function AuthExperience({ initialRoute, onDemo }: { initialRoute: AuthRoute; onDemo: () => void }) {
  const [route, setRoute] = useState<AuthRoute>(initialRoute)
  const [email, setEmail] = useState("")
  const [handle, setHandle] = useState("")
  const [password, setPassword] = useState("")
  const [confirmation, setConfirmation] = useState("")
  const [notice, setNotice] = useState("")
  const [passwordVisible, setPasswordVisible] = useState(false)
  const [invalidField, setInvalidField] = useState<"handle" | "email" | "password" | "confirmation" | null>(null)
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [installHelp, setInstallHelp] = useState<InstallHelpKind | null>(null)
  const [isInstalled, setIsInstalled] = useState(() => {
    const nav = navigator as Navigator & { standalone?: boolean }
    return window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true
  })

  useEffect(() => {
    const displayMode = window.matchMedia("(display-mode: standalone)")
    const syncInstalledState = () => setIsInstalled(displayMode.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
    }
    const handleInstalled = () => {
      setIsInstalled(true)
      setInstallPrompt(null)
      setInstallHelp(null)
    }

    displayMode.addEventListener("change", syncInstalledState)
    window.addEventListener("beforeinstallprompt", handleBeforeInstall)
    window.addEventListener("appinstalled", handleInstalled)
    return () => {
      displayMode.removeEventListener("change", syncInstalledState)
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall)
      window.removeEventListener("appinstalled", handleInstalled)
    }
  }, [])

  useEffect(() => {
    if (route !== "splash") return
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const timer = window.setTimeout(() => setRoute("welcome"), reduced ? 40 : 1400)
    return () => window.clearTimeout(timer)
  }, [route])

  function openForm(next: "login" | "signup") {
    setNotice("")
    setEmail("")
    setHandle("")
    setPassword("")
    setConfirmation("")
    setRoute(next)
    setPasswordVisible(false)
    setInvalidField(null)
  }

  async function handleInstall() {
    if (!installPrompt) {
      const nav = navigator as Navigator & { userAgent: string; platform: string; maxTouchPoints: number }
      const isAppleMobile = /iPhone|iPad|iPod/i.test(nav.userAgent) || (nav.platform === "MacIntel" && nav.maxTouchPoints > 1)
      setInstallHelp(isAppleMobile ? "ios" : "manual")
      return
    }

    try {
      await installPrompt.prompt()
      await installPrompt.userChoice
      setInstallPrompt(null)
    } catch {
      setInstallPrompt(null)
      setInstallHelp("manual")
    }
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice("")
    if (route === "signup" && handle.trim().length < 3) {
      setInvalidField("handle")
      setNotice("Choisissez un pseudo d'au moins 3 caract\u00e8res.")
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setInvalidField("email")
      setNotice("Saisissez une adresse e-mail valide.")
      return
    }
    if (password.length < 8) {
      setInvalidField("password")
      setNotice("Le mot de passe doit contenir au moins 8 caract\u00e8res.")
      return
    }
    if (route === "signup" && password !== confirmation) {
      setInvalidField("confirmation")
      setNotice("Les deux mots de passe ne correspondent pas.")
      return
    }
    setInvalidField(null)
    setNotice("Service de compte indisponible : aucune inscription ou connexion n\u2019a \u00e9t\u00e9 effectu\u00e9e. Vos informations ne sont pas enregistr\u00e9es.")
  }

  if (route === "splash") return (
    <main className="entry-screen splash-screen" aria-label="Démarrage de SenGaming">
      <img className="splash-full-logo" src="/sengaming-full-logo.png" alt="SenGaming" />
    </main>
  )

  if (route === "welcome") return (
    <main className="entry-screen welcome-screen">
      <div className="welcome-glow" aria-hidden="true" />
      <div className="welcome-brand"><img src="/sengaming-full-logo.png" alt="SenGaming" /></div>
      <section className="welcome-card">
        <span className="entry-eyebrow">TON ESPACE GAMING</span>
        <h1>Le jeu est meilleur <em>ensemble.</em></h1>
        <p>D&eacute;couvre des jeux, rencontre d’autres joueurs et lance ta prochaine partie.</p>
        <div className="welcome-actions">
          <button className="entry-primary" onClick={() => openForm("signup")}>Cr&eacute;er un compte</button>
          <button className="entry-secondary" onClick={() => openForm("login")}>Se connecter</button>
          <button className="entry-demo-link" onClick={onDemo}>Continuer en mode d&eacute;monstration</button>
          {!isInstalled && <button className="entry-install-button" onClick={() => void handleInstall()}><span aria-hidden="true">↓</span> Installer SenGaming</button>}
        </div>
        {isInstalled && <small className="entry-installed-note" role="status">SenGaming est installé sur cet appareil.</small>}
        {installHelp && <div className="install-help" role="region" aria-label="Instructions d’installation">
          <button className="install-help-close" aria-label="Fermer les instructions" onClick={() => setInstallHelp(null)}>×</button>
          <strong>{installHelp === "ios" ? "Ajouter SenGaming sur iPhone ou iPad" : "Ajouter SenGaming à l’écran d’accueil"}</strong>
          <p>{installHelp === "ios" ? <>Ouvre cette page dans Safari, touche <b>Partager</b>, puis choisis <b>Sur l’écran d’accueil</b>.</> : <>Dans le menu du navigateur (⋮ ou <b>Partager</b>), choisis <b>Installer l’application</b> ou <b>Ajouter à l’écran d’accueil</b>. L’installation dépend des options offertes par ton navigateur.</>}</p>
        </div>}
        <small className="entry-service-note">Acc&egrave;s au compte bient&ocirc;t disponible. Explore l’application en mode d&eacute;mo.</small>
      </section>
      <span className="welcome-index" aria-hidden="true">SNGM / 221</span>
    </main>
  )

  const signup = route === "signup"
  return (
    <main className="entry-screen auth-screen">
      <div className="auth-brand"><img src="/sengaming-full-logo.png" alt="SenGaming" /><span>APER&Ccedil;U LOCAL</span></div>
      <section className="auth-card">
        <button className="auth-back" onClick={() => { setNotice(""); setRoute("welcome") }}><span aria-hidden="true">&larr;</span> Retour</button>
        <span className="entry-eyebrow">{signup ? "NOUVEAU JOUEUR" : "BON RETOUR"}</span>
        <h1>{signup ? "Cr&eacute;e ton compte" : "Bon retour"}</h1>
        <p className="auth-intro">{signup ? "Pr&eacute;pare ton profil SenGaming." : "Retrouve ton espace de jeu."}</p>
        <form onSubmit={submit} noValidate>
          {signup && <label className={invalidField === "handle" ? "has-error" : ""}>Pseudonyme<input aria-invalid={invalidField === "handle"} autoComplete="nickname" maxLength={24} onChange={(event) => { setHandle(event.target.value); setNotice(""); setInvalidField(null) }} value={handle} placeholder="Ton pseudo" /></label>}
          <label className={invalidField === "email" ? "has-error" : ""}>Adresse e-mail<input aria-invalid={invalidField === "email"} autoComplete="email" inputMode="email" onChange={(event) => { setEmail(event.target.value); setNotice(""); setInvalidField(null) }} type="email" value={email} placeholder="joueur@exemple.com" /></label>
          <label className={invalidField === "password" ? "has-error" : ""}>Mot de passe<input aria-invalid={invalidField === "password"} autoComplete={signup ? "new-password" : "current-password"} onChange={(event) => { setPassword(event.target.value); setNotice(""); setInvalidField(null) }} type={passwordVisible ? "text" : "password"} value={password} placeholder="8 caract&egrave;res minimum" /></label>
          {signup && <label className={invalidField === "confirmation" ? "has-error" : ""}>Confirmer le mot de passe<input aria-invalid={invalidField === "confirmation"} autoComplete="new-password" onChange={(event) => { setConfirmation(event.target.value); setNotice(""); setInvalidField(null) }} type={passwordVisible ? "text" : "password"} value={confirmation} placeholder="R&eacute;p&egrave;te ton mot de passe" /></label>}
          <button className="auth-password-toggle" type="button" aria-pressed={passwordVisible} onClick={() => setPasswordVisible((visible) => !visible)}>{passwordVisible ? "Masquer le mot de passe" : "Afficher le mot de passe"}</button>
          {!signup && <button className="auth-recovery" type="button" onClick={() => setNotice("La récupération du compte nécessite un service d’authentification, absent de cette version.")}>Mot de passe oubli&eacute; ?</button>}
          {notice && <p className="auth-notice" role="alert">{notice}</p>}
          <button className="entry-primary auth-submit" type="submit">{signup ? "Continuer" : "Se connecter"}</button>
        </form>
        <p className="auth-switch">{signup ? "D&eacute;j&agrave; un compte ?" : "Nouveau sur SenGaming ?"} <button onClick={() => openForm(signup ? "login" : "signup")}>{signup ? "Se connecter" : "Créer un compte"}</button></p>
        <p className="auth-service-note">Formulaire de d&eacute;monstration : les identifiants ne sont ni envoy&eacute;s ni conserv&eacute;s, et aucune session n&rsquo;est cr&eacute;&eacute;e.</p>
      </section>
    </main>
  )
}

function App() {
  const { preference: theme, setPreference: setTheme } = useTheme()
  const [entryRoute, setEntryRoute] = useState<EntryRoute>("splash")
  const [screen, setScreen] = useState<Screen>("home")
  const [unseenHandles, setUnseenHandles] = useState(() =>
    stories.filter((story) => story.unseen).map((story) => story.handle),
  )
  const [ownStories, setOwnStories] = useState<StoryRecord[]>([])
  const ownStory = ownStories[ownStories.length - 1] ?? null
  const storyUsers = useMemo(
    () => groupStories([...stories, ...ownStories]),
    [ownStories],
  )
  const [storyIndex, setStoryIndex] = useState<number | null>(null)
  const [creating, setCreating] = useState(false)
  const [toast, setToast] = useState("")
  const [notifications, setNotifications] = useState(false)
  const [online, setOnline] = useState(() => navigator.onLine)
  const [notificationItems, setNotificationItems] = useState([
    {
      id: 1,
      text: "Awa.gg vous a mentionné dans #général",
      time: "2 min",
      target: "messages" as Screen,
      read: false,
    },
    {
      id: 2,
      text: "Invitation au scrim Dakar Kings",
      time: "18 min",
      target: "messages" as Screen,
      read: false,
    },
    {
      id: 3,
      text: "Mission « Ajouter ses jeux » terminée",
      time: "1 h",
      target: "profile" as Screen,
      read: false,
    },
  ])

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(""), 3500)
  }

  const markStoryViewed = useCallback((handle: string) => {
    setUnseenHandles((current) => current.filter((item) => item !== handle))
  }, [])

  useEffect(() => {
    const updateNetworkState = () => setOnline(navigator.onLine)
    window.addEventListener("online", updateNetworkState)
    window.addEventListener("offline", updateNetworkState)
    return () => {
      window.removeEventListener("online", updateNetworkState)
      window.removeEventListener("offline", updateNetworkState)
    }
  }, [])

  const page = useMemo(() => {
    if (screen === "discover")
      return <DiscoverScreen onNavigate={setScreen} onToast={showToast} />
    if (screen === "play")
      return <PlayHub onNavigate={setScreen} onToast={showToast} />
    if (screen === "messages") return <CommunityHub onToast={showToast} onExit={() => setScreen("home")} />
    if (screen === "profile")
      return <Profile onToast={showToast} onQuitDemo={() => setEntryRoute("welcome")} setTheme={setTheme} theme={theme} />
    return (
      <Home
        onCreate={() => setCreating(true)}
        onStory={(index) => {
          const handle = storyUsers[index]?.handle
          if (handle) {
            setUnseenHandles((current) => current.filter((item) => item !== handle))
          }
          setStoryIndex(index)
        }}
        onToast={showToast}
        unseenHandles={unseenHandles}
        users={storyUsers}
        ownStory={ownStory}
        onOpenOwn={() => {
          const ownIndex = storyUsers.findIndex((user) => user.handle === "@moussa.gg")
          if (ownIndex >= 0) setStoryIndex(ownIndex)
          else setCreating(true)
        }}
      />
    )
  }, [screen, theme, unseenHandles, storyUsers, ownStory])

  const publish = (story: StoryRecord) => {
    setOwnStories((current) => [...current, story])
    setUnseenHandles((current) => current.includes(story.handle) ? current : [...current, story.handle])
    setCreating(false)
    setScreen("home")
    showToast("Votre story est disponible sur cet appareil.")
  }

  if (entryRoute !== "app") return <AuthExperience initialRoute={entryRoute} onDemo={() => setEntryRoute("app")} />

  if (storyIndex !== null)
    return (
      <main className="app-shell">
        <StoryViewer
          initialIndex={storyIndex}
          onClose={() => setStoryIndex(null)}
          onViewed={markStoryViewed}
          users={storyUsers}
        />
      </main>
    )
  if (creating)
    return (
      <main className="app-shell">
        <CreateStory onCancel={() => setCreating(false)} onPublish={publish} />
      </main>
    )

  return (
    <main className={`app-shell ${screen === "messages" ? "hub-shell" : ""}`}>
      <div className="app-content">
        <TopBar
          centerBrand={screen === "home"}
          profileActive={screen === "profile"}
          notificationCount={notificationItems.filter((item) => !item.read).length}
          unreadMessageCount={directMessages.reduce((count, conversation) => count + conversation.unread, 0)}
          onOpenNotifications={() => setNotifications(!notifications)}
          onOpenMessages={() => {
            setNotifications(false)
            setScreen("messages")
          }}
          onOpenProfile={() => {
            setNotifications(false)
            setScreen("profile")
          }}
          onSearch={() => setScreen("discover")}
        />
        {!online && (
          <div className="offline-banner">
            Mode hors ligne · les actions simulées restent locales
          </div>
        )}
        {notifications && (
          <div className="notification-panel">
            <div className="notification-head">
              <strong>Notifications</strong>
              <button
                onClick={() =>
                  setNotificationItems((items) =>
                    items.map((item) => ({ ...item, read: true })),
                  )
                }
              >
                Tout marquer comme lu
              </button>
            </div>
            {notificationItems.map((item) => (
              <button
                className={item.read ? "read" : ""}
                key={item.id}
                onClick={() => {
                  setNotificationItems((items) =>
                    items.map((entry) =>
                      entry.id === item.id ? { ...entry, read: true } : entry,
                    ),
                  )
                  setNotifications(false)
                  setScreen(item.target)
                }}
              >
                <span className="notice-mark" />
                {item.text} <small>{item.time}</small>
              </button>
            ))}
          </div>
        )}
        <div className="screen-content">{page}</div>
        <BottomNav
          screen={screen}
          setScreen={(next) => {
            setScreen(next)
            setNotifications(false)
          }}
        />
        {toast && (
          <div className="toast">
            <span>
              <Icon name="check" size={18} />
            </span>
            {toast}
          </div>
        )}
      </div>
    </main>
  )
}

export default App
