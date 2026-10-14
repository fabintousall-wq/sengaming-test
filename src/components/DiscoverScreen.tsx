import { useMemo, useState } from "react"
import { communities } from "../data/communityData"

type Screen = "home" | "discover" | "play" | "messages" | "profile"

const demoPlayers = [
  { name: "Khadija_FPS", location: "Dakar", game: "Call of Duty", image: "https://images.unsplash.com/photo-1560419015-7c427e8ae5ba?auto=format&fit=crop&w=300&q=76", online: true },
  { name: "LayeControl", location: "Thiès", game: "FC 25", image: "https://images.unsplash.com/photo-1610041321063-bbaf5286de89?auto=format&fit=crop&w=600&q=78", online: true },
  { name: "NdarQueen", location: "Saint-Louis", game: "Valorant", image: "https://images.unsplash.com/photo-1690671832354-9fe1f3ae559d?auto=format&fit=crop&w=600&q=78", online: false },
]

type GameEntry = {
  id: string
  name: string
  aliases: string[]
  logo: string
  mark: string
  source: string
  sourceName: string
}

const gameVisuals: GameEntry[] = [
  { id: "cod", name: "Call of Duty", aliases: ["call of duty", "cod"], logo: "https://upload.wikimedia.org/wikipedia/commons/c/c3/Call_of_Duty_logo.svg", mark: "COD", source: "https://commons.wikimedia.org/wiki/File:Call_of_Duty_logo.svg", sourceName: "Activision · Wikimedia Commons" },
  { id: "fc25", name: "EA SPORTS FC 25", aliases: ["fc 25", "fc25", "ea sports fc 25", "ea fc 25"], logo: "https://upload.wikimedia.org/wikipedia/commons/f/f4/Fc-25-logo.png", mark: "FC 25", source: "https://commons.wikimedia.org/wiki/File:Fc-25-logo.png", sourceName: "Wikimedia Commons · CC BY 4.0" },
  { id: "valorant", name: "VALORANT", aliases: ["valorant"], logo: "https://upload.wikimedia.org/wikipedia/commons/4/44/Valorant_logo.svg", mark: "V", source: "https://commons.wikimedia.org/wiki/File:Valorant_logo.svg", sourceName: "Riot Games · Wikimedia Commons" },
  { id: "pubg-mobile", name: "PUBG MOBILE", aliases: ["pubg", "pubg mobile"], logo: "https://upload.wikimedia.org/wikipedia/commons/2/27/PUBG_Mobile_simple_logo_black.svg", mark: "PUBG", source: "https://commons.wikimedia.org/wiki/File:PUBG_Mobile_simple_logo_black.svg", sourceName: "PUBG MOBILE · CC BY 3.0" },
  { id: "free-fire", name: "Free Fire", aliases: ["free fire", "freefire"], logo: "https://upload.wikimedia.org/wikipedia/commons/e/e0/Freefirelogo.png", mark: "FREE FIRE", source: "https://commons.wikimedia.org/wiki/File:Freefirelogo.png", sourceName: "Froming1132 · CC BY-SA 4.0" },
  { id: "tekken-8", name: "TEKKEN 8", aliases: ["tekken", "tekken 8"], logo: "https://upload.wikimedia.org/wikipedia/commons/2/21/Tekken_8_logo.svg", mark: "TEKKEN 8", source: "https://commons.wikimedia.org/wiki/File:Tekken_8_logo.svg", sourceName: "Bandai Namco · CC BY 3.0" },
]

function GameLogo({ game }: { game: GameEntry }) {
  const [failed, setFailed] = useState(false)
  return <div className={`game-logo-stage${failed ? " fallback" : ""}`}>
    {!failed ? <img src={game.logo} alt={`Logo ${game.name}`} loading="lazy" decoding="async" onError={() => setFailed(true)} /> : <span>{game.mark}</span>}
  </div>
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg>
}

export default function DiscoverScreen({
  onToast,
  onNavigate,
}: {
  onToast: (message: string) => void
  onNavigate: (screen: Screen) => void
}) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState("Joueurs")
  const [availability, setAvailability] = useState("Tous")
  const [gameFilter, setGameFilter] = useState("Tous")
  const [followed, setFollowed] = useState<string[]>([])
  const [player, setPlayer] = useState<(typeof demoPlayers)[number] | null>(null)
  const [community, setCommunity] = useState<(typeof communities)[number] | null>(null)
  const [selectedGame, setSelectedGame] = useState<GameEntry | null>(null)
  const term = query.trim().toLocaleLowerCase("fr")
  const matches = (value: string) => value.toLocaleLowerCase("fr").includes(term)
  const games = useMemo(() => {
    const presentNames = new Set([
      ...demoPlayers.map((item) => item.game.toLocaleLowerCase("fr")),
      ...communities.map((item) => item.game.toLocaleLowerCase("fr")),
    ])
    return gameVisuals.filter((game) => presentNames.has(game.name.toLocaleLowerCase("fr")) || game.aliases.some((alias) => presentNames.has(alias)) || ["pubg-mobile", "free-fire"].includes(game.id))
  }, [])
  const foundPlayers = demoPlayers.filter((item) => (!term || [item.name, item.game, item.location].some(matches)) && (availability === "Tous" || (availability === "En ligne" ? item.online : !item.online)))
  const foundGames = games.filter((game) => [game.name, ...game.aliases].some(matches))
  const foundCommunities = communities.filter((item) => !term || [item.name, item.game, item.description].some(matches))
  const anySearchResult = foundPlayers.length + foundGames.length + foundCommunities.length > 0

  const follow = (name: string) => {
    const isFollowed = followed.includes(name)
    setFollowed(isFollowed ? followed.filter((item) => item !== name) : [...followed, name])
    onToast(isFollowed ? `Vous ne suivez plus ${name} sur cet appareil.` : `${name} suivi sur cet appareil.`)
  }
  const goToMessages = () => {
    setCommunity(null)
    onNavigate("messages")
    onToast("Consultez cette communauté dans Messages.")
  }
  const playerRows = (items: typeof demoPlayers) => <div className="player-list">{items.map((item) => <article className="player-row discover-player" key={item.name}>
    <button className="discover-profile-open" onClick={() => setPlayer(item)} aria-label={`Voir le profil de ${item.name}`}>
      <span className="discover-avatar"><img src={item.image} alt="" />{!term && item.online && <i />}</span>
      <span className="player-info"><strong>{item.name}</strong><span>{item.game} · {item.location}</span>{!term && <small>{item.online ? "En ligne · démo" : "Hors ligne · démo"}</small>}</span>
    </button>
    <button className={`discover-follow ${followed.includes(item.name) ? "following" : ""}`} onClick={() => follow(item.name)}>{followed.includes(item.name) ? "Suivi" : "Suivre"}</button>
  </article>)}</div>
  const gameRows = (items: GameEntry[]) => <div className="discover-game-grid">{items.map((game) => {
    const relatedPlayers = demoPlayers.filter((item) => game.aliases.some((alias) => item.game.toLowerCase() === alias || item.game.toLowerCase().includes(alias)))
    const relatedCommunity = communities.find((item) => game.aliases.some((alias) => item.game.toLowerCase() === alias || item.game.toLowerCase().includes(alias)))
    return <article className="discover-game-card" key={game.id}>
      <button className="discover-game-card-main" onClick={() => setSelectedGame(game)} aria-label={`Ouvrir la fiche ${game.name}`}>
        <GameLogo game={game} />
        <span className="discover-game-card-info"><strong>{game.name}</strong><small>{relatedPlayers.length ? `${relatedPlayers.length} profil(s) exemple` : relatedCommunity ? "Communauté disponible" : "À découvrir sur SenGaming"}</small><span className="discover-platforms">Plateformes non renseignées</span></span>
        <span className="discover-game-arrow" aria-hidden="true">→</span>
      </button>
      <a className="game-logo-credit" href={game.source} target="_blank" rel="noreferrer">Logo · {game.sourceName}</a>
    </article>
  })}</div>
  const communityRows = (items: typeof communities) => <div className="discover-community-list">{items.map((item) => <button key={item.id} onClick={() => setCommunity(item)}><span className="discover-community-mark">{item.short}</span><span><strong>{item.name}</strong><small>{item.game} · aperçu de démonstration</small></span><b aria-hidden="true">→</b></button>)}</div>
  const filteredGames = games.filter((game) => {
    const hasPlayer = demoPlayers.some((item) => game.aliases.some((alias) => item.game.toLowerCase().includes(alias)))
    const hasCommunity = communities.some((item) => game.aliases.some((alias) => item.game.toLowerCase().includes(alias)))
    return gameFilter === "Tous" || (gameFilter === "Joueurs" ? hasPlayer : hasCommunity)
  })

  return <section className="page-section discover-page">
    <div className="page-title"><span className="eyebrow">EXPLORER</span><h1>Trouvez votre équipe</h1><p className="discover-subtitle">Joueurs, jeux et communautés pour votre prochaine session.</p></div>
    <label className="search-field discover-search"><SearchIcon /><input aria-label="Rechercher dans Découvrir" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Joueur, jeu, team, tournoi…" />{query && <button type="button" aria-label="Effacer la recherche" onClick={() => setQuery("")}><span aria-hidden="true">×</span></button>}</label>
    <div className="discover-tabs" role="tablist" aria-label="Catégories"><button role="tab" aria-selected={category === "Joueurs"} className={category === "Joueurs" ? "active" : ""} onClick={() => setCategory("Joueurs")}>Joueurs</button><button role="tab" aria-selected={category === "Jeux"} className={category === "Jeux" ? "active" : ""} onClick={() => setCategory("Jeux")}>Jeux</button><button role="tab" aria-selected={category === "Communautés"} className={category === "Communautés" ? "active" : ""} onClick={() => setCategory("Communautés")}>Communautés</button><button role="tab" aria-selected={category === "Tournois"} className={category === "Tournois" ? "active" : ""} onClick={() => setCategory("Tournois")}>Tournois</button></div>
    {term ? <div aria-live="polite">
      {foundPlayers.length > 0 && <><div className="section-heading spaced"><h2>Joueurs</h2><span>{foundPlayers.length} résultat(s) · démo</span></div>{playerRows(foundPlayers)}</>}
      {foundGames.length > 0 && <><div className="section-heading spaced"><h2>Jeux</h2></div>{gameRows(foundGames)}</>}
      {foundCommunities.length > 0 && <><div className="section-heading spaced"><h2>Communautés</h2></div>{communityRows(foundCommunities)}</>}
      {!anySearchResult && <div className="empty-state"><SearchIcon /><strong>Aucun résultat trouvé</strong><span>Essayez un autre mot. Les clips, discussions et tournois ne sont pas encore indexés dans les données du projet.</span></div>}
      {anySearchResult && <p className="discover-data-note">Résultats issus des données locales de démonstration. Clips, discussions et tournois ne sont pas encore indexés.</p>}
    </div> : category === "Joueurs" ? <>
      <div className="section-heading spaced"><div><h2>Près de vous</h2><small className="demo-label">Profils de démonstration · lieux indicatifs</small></div><span>{foundPlayers.length} profil(s)</span></div>
      <div className="discover-filters"><span>Disponibilité</span>{["Tous", "En ligne", "Hors ligne"].map((item) => <button key={item} className={availability === item ? "active" : ""} onClick={() => setAvailability(item)}>{item}</button>)}</div>
      {foundPlayers.length ? playerRows(foundPlayers) : <div className="empty-state"><strong>Aucun joueur dans ce filtre</strong><span>Essayez une autre disponibilité.</span></div>}
      <button className="community-feature discover-feature" onClick={() => setCommunity(communities.find((item) => item.id === "df") ?? communities[0])}><span className="eyebrow light">COMMUNAUTÉ À LA UNE · DÉMO</span><strong>Dakar Fighters</strong><p>La communauté versus fighting du Sénégal.</p><span className="discover-feature-foot">Tekken 8 · Voir l’aperçu →</span></button>
      <p className="discover-data-note">Profils, disponibilités et lieux sont des exemples locaux, pas des données en temps réel.</p>
    </> : category === "Jeux" ? <><div className="section-heading spaced"><div><h2>Bibliothèque de jeux</h2><small className="demo-label">Logos et marques · ouvrir une fiche pour les détails</small></div><span>{games.length} jeux</span></div><div className="discover-filters discover-game-filters"><span>Filtrer</span>{["Tous", "Joueurs", "Communautés"].map((item) => <button key={item} className={gameFilter === item ? "active" : ""} onClick={() => setGameFilter(item)}>{item}</button>)}</div>{gameRows(filteredGames)}<p className="discover-data-note">PUBG MOBILE et Free Fire sont proposés dans la bibliothèque, mais ne figurent pas encore dans les données des joueurs ou communautés. Les plateformes ne sont pas renseignées dans le projet.</p></> : category === "Communautés" ? <><div className="section-heading spaced"><div><h2>Communautés à découvrir</h2><small className="demo-label">Espaces locaux de démonstration</small></div><span>{communities.length} espaces</span></div>{communityRows(communities)}</> : <div className="empty-state discover-empty"><strong>Aucun tournoi référencé pour le moment</strong><span>Les compétitions et leurs pages de détail ne sont pas encore présentes dans les données du projet.</span></div>}

    {selectedGame && <div className="modal-backdrop" role="presentation" onMouseDown={() => setSelectedGame(null)}><section className="dialog discover-dialog game-detail-dialog" role="dialog" aria-modal="true" aria-labelledby="discover-game-title" onMouseDown={(event) => event.stopPropagation()}><div className="dialog-head"><div><span className="eyebrow">FICHE JEU</span><h2 id="discover-game-title">{selectedGame.name}</h2></div><button aria-label="Fermer" onClick={() => setSelectedGame(null)}>×</button></div><GameLogo game={selectedGame} /><p>{demoPlayers.some((item) => selectedGame.aliases.some((alias) => item.game.toLowerCase().includes(alias))) || communities.some((item) => selectedGame.aliases.some((alias) => item.game.toLowerCase().includes(alias))) ? "Ce jeu apparaît dans les données locales de démonstration. Les plateformes compatibles ne sont pas renseignées." : "Ce jeu est présenté dans la bibliothèque, mais aucune donnée de joueur ou de communauté ne lui est encore associée."}</p><div className="dialog-actions"><button className="secondary-action" onClick={() => setSelectedGame(null)}>Fermer</button>{demoPlayers.some((item) => selectedGame.aliases.some((alias) => item.game.toLowerCase().includes(alias))) && <button className="primary-action" onClick={() => { setSelectedGame(null); setCategory("Joueurs"); setQuery(selectedGame.aliases[0]); setAvailability("Tous") }}>Voir les profils</button>}{communities.some((item) => selectedGame.aliases.some((alias) => item.game.toLowerCase().includes(alias))) && <button className="primary-action" onClick={() => { setSelectedGame(null); setCategory("Communautés"); setQuery(selectedGame.aliases[0]) }}>Voir la communauté</button>}</div><a className="game-logo-credit detail-credit" href={selectedGame.source} target="_blank" rel="noreferrer">Source du logo et attribution · {selectedGame.sourceName}</a></section></div>}
    {player && <div className="modal-backdrop" role="presentation" onMouseDown={() => setPlayer(null)}><section className="dialog discover-dialog" role="dialog" aria-modal="true" aria-labelledby="discover-player-title" onMouseDown={(event) => event.stopPropagation()}><div className="dialog-head"><div><span className="eyebrow">PROFIL · DÉMO</span><h2 id="discover-player-title">{player.name}</h2></div><button aria-label="Fermer" onClick={() => setPlayer(null)}>×</button></div><div className="discover-preview-person"><img src={player.image} alt="" /><div><strong>{player.game}</strong><span>{player.location} · donnée exemple</span></div></div><p>Profil local de démonstration. Profil public et suivi synchronisé nécessiteront un compte et un backend.</p><div className="dialog-actions"><button className="secondary-action" onClick={() => setPlayer(null)}>Fermer</button><button className="primary-action" onClick={() => follow(player.name)}>{followed.includes(player.name) ? "Ne plus suivre" : "Suivre localement"}</button></div></section></div>}
    {community && <div className="modal-backdrop" role="presentation" onMouseDown={() => setCommunity(null)}><section className="dialog discover-dialog" role="dialog" aria-modal="true" aria-labelledby="discover-community-title" onMouseDown={(event) => event.stopPropagation()}><div className="dialog-head"><div><span className="eyebrow">APERÇU LOCAL</span><h2 id="discover-community-title">{community.name}</h2></div><button aria-label="Fermer" onClick={() => setCommunity(null)}>×</button></div><div className="discover-preview-person"><span className="discover-community-mark large">{community.short}</span><div><strong>{community.game}</strong><span>Communauté de démonstration</span></div></div><p>{community.description}</p><div className="dialog-actions"><button className="secondary-action" onClick={() => setCommunity(null)}>Fermer</button><button className="primary-action" onClick={goToMessages}>Ouvrir Messages</button></div></section></div>}
  </section>
}
