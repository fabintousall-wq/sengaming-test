import { useMemo, useState } from "react"
import {
  communities,
  directMessages,
  initialMessages,
  members,
  type DemoMessage,
} from "../data/communityData"

type HubMode = "communities" | "direct" | "voice"
type MobileView = "communities" | "channels" | "chat"

type CommunityHubProps = {
  onToast: (message: string) => void
  onExit: () => void
}

function PresenceAvatar({
  src,
  name,
  online = false,
}: {
  src: string
  name: string
  online?: boolean
}) {
  return (
    <span className="hub-avatar-wrap">
      <img alt={`Avatar de ${name}`} className="hub-avatar" src={src} />
      {online && <i />}
    </span>
  )
}

const voiceRooms = communities.flatMap((community) =>
  community.channels
    .filter((channel) => channel.type === "voice")
    .map((channel) => ({
      id: channel.id,
      communityId: community.id,
      communityName: community.name,
      game: community.game,
      name: channel.name,
      participants: "participants" in channel ? channel.participants : [],
    })),
)

function VoiceRoomList({ query, activeId, joinedId, onQuery, onSelect }: { query: string; activeId: string; joinedId: string | null; onQuery: (query: string) => void; onSelect: (communityId: string, channelId: string) => void }) {
  const shownRooms = voiceRooms.filter((room) => [room.name, room.game, room.communityName, ...room.participants].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="voice-room-list">
    <label className="voice-room-search"><span aria-hidden="true">&#8981;</span><input aria-label="Rechercher un salon vocal, une team ou un jeu" placeholder="Salon vocal, team ou jeu" value={query} onChange={(event) => onQuery(event.target.value)} /></label>
    <div className="voice-list-heading"><strong>Salons vocaux</strong><span>Profils locaux de démonstration</span></div>
    {shownRooms.length ? shownRooms.map((room) => {
      const hasExamples = room.participants.length > 0
      return <button className={"voice-room-card" + (activeId === room.id ? " active" : "") + (hasExamples ? " has-demo-profiles" : " is-empty")} key={room.communityId + "-" + room.id} onClick={() => onSelect(room.communityId, room.id)}>
        <span className="voice-room-mark" aria-hidden="true"><span /></span>
        <span className="voice-room-copy"><strong>{room.name}</strong><small>{room.communityName} - {room.game}</small><small>{hasExamples ? room.participants.length + " profil(s) d'exemple" : "Aucun profil d'exemple"}</small></span>
        {joinedId === room.id ? <b className="voice-room-active">Vue locale</b> : <span className="voice-room-count">{room.participants.length} <i>profils</i></span>}
      </button>
    }) : <p className="dm-empty">Aucun salon vocal ne correspond à cette recherche.</p>}
    <p className="voice-data-note">Ces nombres viennent des données de démonstration et ne signalent aucune connexion réelle. Aucun service audio n'est connecté.</p>
  </div>
}
function CreateCommunityDialog({
  onClose,
  onCreate,
}: {
  onClose: () => void
  onCreate: (name: string) => void
}) {
  const [name, setName] = useState("")
  const [game, setGame] = useState("")
  const [description, setDescription] = useState("")
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        aria-labelledby="create-community-title"
        aria-modal="true"
        className="dialog"
        onMouseDown={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="dialog-head">
          <div>
            <span className="eyebrow">NOUVEL ESPACE</span>
            <h2 id="create-community-title">Créer une communauté</h2>
          </div>
          <button aria-label="Fermer" onClick={onClose}>
            ×
          </button>
        </div>
        <p>
          Créez un espace pour votre team. Cette action est simulée dans le
          prototype.
        </p>
        <label>
          Nom de la communauté
          <input
            maxLength={32}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex. Thiès Elite"
            value={name}
          />
        </label>
        <label>
          Jeu principal
          <input
            maxLength={32}
            onChange={(event) => setGame(event.target.value)}
            placeholder="Ex. FC 25"
            value={game}
          />
        </label>
        <label>
          Description
          <textarea
            maxLength={120}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Présentez votre communauté…"
            value={description}
          />
        </label>
        <div className="dialog-actions">
          <button className="secondary-action" onClick={onClose}>
            Annuler
          </button>
          <button
            className="primary-action"
            disabled={!name.trim() || !game.trim() || !description.trim()}
            onClick={() => onCreate(name)}
          >
            Créer la team
          </button>
        </div>
      </section>
    </div>
  )
}

function CommunityRail({
  activeId,
  readCommunityIds,
  onCreate,
  onSelect,
}: {
  activeId: string
  readCommunityIds: string[]
  onCreate: () => void
  onSelect: (id: string) => void
}) {
  return (
    <aside className="community-rail" aria-label="Communautés">
      <div className="rail-logo">
        <img alt="SenGaming" src="/sengaming-logo.png" />
      </div>
      {communities.map((community) => (
        <button
          aria-label={community.name}
          className={community.id === activeId ? "active" : ""}
          key={community.id}
          onClick={() => onSelect(community.id)}
          title={community.name}
        >
          {community.short}
          {community.unread > 0 && !readCommunityIds.includes(community.id) && (
            <b>{community.unread}</b>
          )}
        </button>
      ))}
      <button
        aria-label="Créer une communauté"
        className="rail-add"
        onClick={onCreate}
        title="Créer une communauté"
      >
        +
      </button>
    </aside>
  )
}

function ChannelSidebar({
  activeChannelId,
  activeCommunityId,
  joinedVoiceId,
  mode,
  readChannelIds,
  readDirectIds,
  directQuery,
  onDirectSearch,
  onChannel,
  onCommunityInfo,
  onInvite,
  onMode,
  onVoice,
}: {
  activeChannelId: string
  activeCommunityId: string
  joinedVoiceId: string | null
  mode: HubMode
  readChannelIds: string[]
  readDirectIds: string[]
  directQuery: string
  onChannel: (id: string) => void
  onCommunityInfo: () => void
  onInvite: () => void
  onMode: (mode: HubMode) => void
  onDirectSearch: (query: string) => void
  onVoice: (id: string, communityId?: string) => void
}) {
  const community =
    communities.find((item) => item.id === activeCommunityId) ?? communities[0]
  const textChannels = community.channels.filter(
    (channel) => channel.type === "text",
  )
  const shownConversations = directMessages.filter((conversation) =>
    `${conversation.name} ${conversation.preview}`.toLowerCase().includes(directQuery.toLowerCase()),
  )

  return (
    <aside className="channel-sidebar">
      <div className="hub-mode-tabs">
        <button className={mode === "communities" ? "active" : ""} onClick={() => onMode("communities")}>Groupes &amp; teams</button>
        <button className={mode === "direct" ? "active" : ""} onClick={() => onMode("direct")}>Messages priv&eacute;s{directMessages.some((conversation) => conversation.unread > 0 && !readDirectIds.includes("dm-" + conversation.id)) && <b>{directMessages.filter((conversation) => conversation.unread > 0 && !readDirectIds.includes("dm-" + conversation.id)).reduce((total, conversation) => total + conversation.unread, 0)}</b>}</button>
        <button aria-label="Salons vocaux" className={mode === "voice" ? "active" : ""} onClick={() => onMode("voice")}>Vocaux</button>
      </div>
      {mode === "communities" ? (
        <>
          <button className="community-summary" onClick={onCommunityInfo}>
            <span className="community-monogram">{community.short}</span>
            <span>
              <strong>{community.name}</strong>
              <small>{community.game} &middot; Espace de d&eacute;monstration</small>
            </span>
            <span>›</span>
          </button>
          <div className="channel-section">
            <div className="channel-label">
              <span>SALONS TEXTUELS</span>
              <button
                aria-label="Inviter un membre"
                onClick={onInvite}
                title="Inviter un membre"
              >
                +
              </button>
            </div>
            {textChannels.map((channel) => (
              <button
                className={`channel-button ${
                  activeChannelId === channel.id ? "active" : ""
                }`}
                key={channel.id}
                onClick={() => onChannel(channel.id)}
              >
                <span className="channel-hash">#</span>
                <span>{channel.name}</span>
                {"unread" in channel &&
                channel.unread &&
                !readChannelIds.includes(`${community.id}-${channel.id}`) ? (
                  <b>{channel.unread}</b>
                ) : null}
              </button>
            ))}
          </div>
        </>
      ) : mode === "voice" ? (
        <VoiceRoomList
          query={directQuery}
          activeId={activeChannelId}
          joinedId={joinedVoiceId}
          onQuery={onDirectSearch}
          onSelect={(communityId, channelId) => onVoice(channelId, communityId)}
        />
      ) : (
        <div className="dm-sidebar">
          <label>
            <span>⌕</span>
            <input
              onChange={(event) => onDirectSearch(event.target.value)}
              placeholder="Rechercher un ami"
              value={directQuery}
            />
          </label>
          <span className="channel-label">MESSAGES RÉCENTS</span>
          {shownConversations.length ? shownConversations.map((conversation) => (
            <button
              className={
                activeChannelId === `dm-${conversation.id}` ? "active" : ""
              }
              key={conversation.id}
              onClick={() => onChannel(`dm-${conversation.id}`)}
            >
              <PresenceAvatar
                name={conversation.name}
                src={conversation.avatar}
              />
              <span>
                <strong>{conversation.name}</strong>
                <small>{conversation.preview}</small>
              </span>
              {conversation.unread > 0 &&
                !readDirectIds.includes(`dm-${conversation.id}`) && (
                  <b>{conversation.unread}</b>
                )}
            </button>
            )) : (
              <p className="dm-empty">Aucune conversation trouvée.</p>
            )}
        </div>
      )}
      <div className="user-dock">
        <PresenceAvatar
          name="Moussa_GG"
          src="https://images.unsplash.com/photo-1690671832354-9fe1f3ae559d?auto=format&fit=crop&w=120&q=70"
        />
        <span>
          <strong>Moussa_GG</strong>
<small>{joinedVoiceId ? "Vocal local · démo" : "Statut indisponible"}</small>
        </span>
        <button aria-label="Paramètres audio" onClick={onCommunityInfo}>
          ⚙
        </button>
      </div>
    </aside>
  )
}

function MessageItem({
  message,
  onMenu,
  onReact,
  onReply,
}: {
  message: DemoMessage
  onMenu: (id: number) => void
  onReact: (id: number, label: string) => void
  onReply: (message: DemoMessage) => void
}) {
  return (
    <article className="chat-message">
      <PresenceAvatar name={message.author} src={message.avatar} />
      <div className="message-body">
        {message.replyTo && (
          <span className="reply-line">↳ En réponse à {message.replyTo}</span>
        )}
        <div className="message-author">
          <strong>{message.author}</strong>
          <time>{message.time}</time>
          {message.pinned && <span className="pinned-label">ÉPINGLÉ</span>}
        </div>
        <p>
          {message.content
            .split(/(@\w+_?\w*)/g)
            .map((part, index) =>
              part.startsWith("@") ? <mark key={index}>{part}</mark> : part,
            )}
        </p>
        <div className="reaction-row">
          {message.reactions?.map((reaction) => (
            <button
              key={reaction.label}
              onClick={() => onReact(message.id, reaction.label)}
            >
              <span>{reaction.label}</span> {reaction.count}
            </button>
          ))}
          <button
            aria-label="Ajouter une réaction"
            onClick={() => onReact(message.id, "GG")}
          >
            +
          </button>
        </div>
      </div>
      <div className="message-tools">
        <button aria-label="Répondre" onClick={() => onReply(message)}>
          ↩
        </button>
        <button aria-label="Plus d’actions" onClick={() => onMenu(message.id)}>
          ···
        </button>
      </div>
    </article>
  )
}

function VoicePanel({ joined, muted, deafened, name, game, communityName, participants, onJoin, onLeave, onMute, onDeafen }: { joined: boolean; muted: boolean; deafened: boolean; name: string; game: string; communityName: string; participants: string[]; onJoin: () => void; onLeave: () => void; onMute: () => void; onDeafen: () => void }) {
  const [transition, setTransition] = useState<"idle" | "opening" | "closing">("idle")
  const [demoSpeaker, setDemoSpeaker] = useState<string | null>(null)
  const [demoGuest, setDemoGuest] = useState(false)
  const [guestLeaving, setGuestLeaving] = useState(false)
  const visibleCount = participants.length + (demoGuest ? 1 : 0) + (joined ? 1 : 0)

  function toggleLocalView() {
    if (transition !== "idle") return
    setTransition(joined ? "closing" : "opening")
    window.setTimeout(() => {
      onJoin()
      setTransition("idle")
    }, joined ? 180 : 260)
  }

  function toggleDemoGuest() {
    if (!demoGuest) {
      setDemoGuest(true)
      return
    }
    setGuestLeaving(true)
    window.setTimeout(() => {
      setDemoGuest(false)
      setGuestLeaving(false)
      setDemoSpeaker(null)
    }, 180)
  }

  function previewSpeech() {
    const speaker = participants[0] ?? (demoGuest ? "Invite demo" : null)
    if (!speaker) return
    setDemoSpeaker(speaker)
    window.setTimeout(() => setDemoSpeaker((current) => current === speaker ? null : current), 2100)
  }

  const demoSpeakerReady = participants.length > 0 || demoGuest

  return <section className={joined ? "voice-panel voice-premium voice-state-local" : "voice-panel voice-premium voice-state-offline"} aria-label={"Salon vocal " + name}>
    <header className="voice-premium-head"><span className="voice-kicker">SENGAMING <i /> ESPACE VOCAL</span><span className="voice-audio-status"><i /> AUDIO HORS LIGNE</span></header>
    <div className="voice-room-hero"><div className="voice-room-emblem" aria-hidden="true"><span>V</span></div><p className="voice-community-label">{communityName} <span>/</span> {game}</p><h2>{name}</h2><p className="voice-room-description">Salon local de démonstration - aucune connexion audio.</p></div>
    <section className="voice-roster" id="voice-participants" aria-label="Profils de démonstration du salon">
      <div className="voice-roster-heading"><strong>Profils dans le salon</strong><span>{visibleCount} profil(s) listé(s) · démo</span></div>
      {participants.length || demoGuest || joined ? <div className="voice-roster-grid">
        {participants.map((participant) => <article className={demoSpeaker === participant ? "voice-person-card is-speaking demo-speaking" : "voice-person-card"} key={participant}>
          <span className="voice-person-avatar">{participant.slice(0, 2).toUpperCase()}</span><span className="voice-person-name">{participant}</span>
          {demoSpeaker === participant ? <span className="voice-speaking-label"><i className="voice-equalizer"><b /><b /><b /><b /></i> Parole simulée</span> : <span className="voice-person-state"><i /> Profil d'exemple</span>}
        </article>)}
        {demoGuest && <article className={"voice-person-card voice-demo-guest" + (guestLeaving ? " is-leaving" : "") + (demoSpeaker === "Invite demo" ? " is-speaking demo-speaking" : "")}><span className="voice-person-avatar">ID</span><span className="voice-person-name">Invité démo</span>{demoSpeaker === "Invite demo" ? <span className="voice-speaking-label"><i className="voice-equalizer"><b /><b /><b /><b /></i> Parole simulée</span> : <span className="voice-person-state"><i /> Arrivée simulée</span>}</article>}
        {joined && <article className="voice-person-card voice-self-demo"><span className={muted ? "voice-person-avatar is-muted" : "voice-person-avatar"}>MO</span><span className="voice-person-name">Vous</span><span className="voice-person-state"><i /> Votre vue locale</span></article>}
      </div> : <p className="voice-roster-empty">Aucun profil n'est listé dans les données de ce salon.</p>}
    </section>
    {joined && <section className="voice-demo-tools" aria-label="Outils de prévisualisation"><div className="voice-demo-heading"><strong>Prévisualisation des animations</strong><span>DÉMO - aucun son émis</span></div><div className="voice-demo-actions"><button onClick={previewSpeech} disabled={!demoSpeakerReady || demoSpeaker !== null}>{demoSpeaker ? "Animation en cours..." : "Tester la parole"}</button><button onClick={toggleDemoGuest}>{demoGuest ? "Tester le dàpart" : "Tester une arrivée"}</button></div><small>La parole et l'arrivée/dàpart sont simulés uniquement pour l'aperèu visuel.</small></section>}
    {transition !== "idle" && <div className="voice-transition-feedback" role="status">{transition === "opening" ? "Ouverture de la vue locale..." : "Fermeture de la vue locale..."}</div>}
    <div className="voice-control-dock">
      {!joined ? <button className="voice-enter-button" disabled={transition !== "idle"} onClick={toggleLocalView}><span aria-hidden="true">&#9654;</span>{transition === "opening" ? "Ouverture locale..." : "Ouvrir la vue du salon"}</button> : <><div className="voice-local-state" role="status"><i /> Vue locale ouverte <span>- audio indisponible</span></div><div className="voice-control-row">
        <button className={muted ? "voice-control-button is-active" : "voice-control-button"} aria-pressed={muted} aria-label={muted ? "Micro local coupé" : "Micro local actif"} onClick={onMute}><span className="voice-control-icon" aria-hidden="true">{muted ? "M" : "MIC"}</span><b>{muted ? "Micro coupé" : "Micro actif"}</b></button>
        <button className={deafened ? "voice-control-button is-active" : "voice-control-button"} aria-pressed={deafened} aria-label={deafened ? "Sourdine locale activée" : "Activer la sourdine locale"} onClick={onDeafen}><span className="voice-control-icon" aria-hidden="true">S</span><b>{deafened ? "Sourdine" : "Écoute"}</b></button>
        <a className="voice-control-button voice-people-link" href="#voice-participants" aria-label={"Voir " + visibleCount + " profils de démonstration"}><span className="voice-control-icon" aria-hidden="true">{visibleCount}</span><b>Profils</b></a>
        <button className="voice-control-button voice-leave-button" disabled={transition !== "idle"} onClick={onLeave} aria-label="Quitter le salon vocal et revenir à la messagerie"><span className="voice-control-icon" aria-hidden="true">&#10005;</span><b>Quitter le salon</b></button>
      </div></>}
      <p className="voice-audio-notice">Les commandes micro et sourdine changent uniquement l'interface : elles ne pilotent aucun périphérique audio. Aucune permission micro n'est demandée.</p>
    </div>
  </section>
}
function MembersPanel({
  open,
  onClose,
  onMemberSelect,
}: {
  open: boolean
  onClose: () => void
  onMemberSelect: (memberName: string) => void
}) {
  const [searching, setSearching] = useState(false)
  const [query, setQuery] = useState("")
  const visibleMembers = members.filter((member) =>
    member.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <aside className={`members-panel ${open ? "is-open" : ""}`}>
      <div className="members-head">
        <span>MEMBRES · {visibleMembers.length}</span>
        <div>
          <button
            aria-label={searching ? "Fermer la recherche des membres" : "Rechercher un membre"}
            onClick={() => {
              setSearching(!searching)
              setQuery("")
            }}
          >
            {searching ? "×" : "⌕"}
          </button>
          <button aria-label="Fermer les membres" className="members-close" onClick={onClose}>
            ×
          </button>
        </div>
      </div>
      {searching && (
        <input
          autoFocus
          className="member-search"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un membre"
          value={query}
        />
      )}
      {visibleMembers.length ? visibleMembers.map((member) => (
        <button
          className="member-row"
          key={member.name}
          onClick={() => onMemberSelect(member.name)}
        >
          <PresenceAvatar
            name={member.name}
            online={member.online}
            src={member.avatar}
          />
          <span>
            <strong>{member.name}</strong>
            <small>{member.status}</small>
          </span>
          {member.role !== "Membre" && <b>{member.role.slice(0, 1)}</b>}
        </button>
      )) : (
        <p className="members-empty">Aucun membre ne correspond à cette recherche.</p>
      )}
      <div className="role-legend">
        <span><b>P</b> Propriétaire</span>
        <span><b>A</b> Administrateur</span>
      </div>
    </aside>
  )
}

export default function CommunityHub({ onToast, onExit }: CommunityHubProps) {
  const [mode, setMode] = useState<HubMode>("communities")
  const [activeCommunityId, setActiveCommunityId] = useState("dk")
  const [activeChannelId, setActiveChannelId] = useState("general")
  const [messagesByChannel, setMessagesByChannel] = useState(initialMessages)
  const [draft, setDraft] = useState("")
  const [replyingTo, setReplyingTo] = useState<DemoMessage | null>(null)
  const [searching, setSearching] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const [pinnedOnly, setPinnedOnly] = useState(false)
  const [openMenu, setOpenMenu] = useState<number | null>(null)
  const [joinedVoiceId, setJoinedVoiceId] = useState<string | null>(null)
  const [muted, setMuted] = useState(false)
  const [deafened, setDeafened] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [showInfo, setShowInfo] = useState(false)
  const [mobileView, setMobileView] = useState<MobileView>("channels")
  const [readCommunityIds, setReadCommunityIds] = useState<string[]>(["dk"])
  const [readChannelIds, setReadChannelIds] = useState<string[]>(["dk-general"])
  const [readDirectIds, setReadDirectIds] = useState<string[]>([])
  const [directQuery, setDirectQuery] = useState("")
  const [showMembers, setShowMembers] = useState(false)

  const community =
    communities.find((item) => item.id === activeCommunityId) ?? communities[0]
  const activeChannel = community.channels.find(
    (channel) => channel.id === activeChannelId,
  )
  const channelKey =
    mode === "direct"
      ? activeChannelId
      : `${activeCommunityId}-${activeChannelId}`
  const messages = messagesByChannel[channelKey] ?? []
  const filteredMessages = useMemo(
    () =>
      messages.filter(
        (message) =>
          (!searchQuery || message.content.toLowerCase().includes(searchQuery.toLowerCase())) &&
          (!pinnedOnly || message.pinned),
      ),
    [messages, searchQuery, pinnedOnly],
  )

  function changeMode(nextMode: HubMode) {
    setMode(nextMode)
    setShowMembers(false)
    setDirectQuery("")
    setMobileView(nextMode === "communities" ? "communities" : "channels")
    if (nextMode === "direct" || nextMode === "voice") setActiveChannelId("")
    else setActiveChannelId(community.channels.find((item) => item.type === "text")?.id ?? "general")
  }

  function selectCommunity(id: string) {
    const next = communities.find((item) => item.id === id)
    setActiveCommunityId(id)
    setMode("communities")
    setActiveChannelId(next?.channels[0]?.id ?? "general")
    setShowMembers(false)
    setSearchQuery("")
    setPinnedOnly(false)
    setReadCommunityIds((current) => current.includes(id) ? current : [...current, id])
    const firstChannel = next?.channels[0]
    if (firstChannel) {
      const key = `${id}-${firstChannel.id}`
      setReadChannelIds((current) => current.includes(key) ? current : [...current, key])
    }
    setMobileView("channels")
  }

  function selectChannel(id: string) {
    setActiveChannelId(id)
    if (mode === "direct") {
      setReadDirectIds((current) => current.includes(id) ? current : [...current, id])
    } else {
      const key = `${activeCommunityId}-${id}`
      setReadChannelIds((current) => current.includes(key) ? current : [...current, key])
    }
    setMobileView("chat")
    setSearchQuery("")
    setPinnedOnly(false)
    setReplyingTo(null)
  }

  function sendMessage() {
    if (!draft.trim()) return
    const message: DemoMessage = {
      id: Date.now(),
      author: "Moussa_GG",
      avatar:
        "https://images.unsplash.com/photo-1690671832354-9fe1f3ae559d?auto=format&fit=crop&w=120&q=70",
      time: "À l’instant",
      content: draft.trim(),
      replyTo: replyingTo?.author,
    }
    setMessagesByChannel((current) => ({
      ...current,
      [channelKey]: [...(current[channelKey] ?? []), message],
    }))
    setDraft("")
    setReplyingTo(null)
    onToast("Message envoyé dans la démonstration.")
  }

  function addReaction(messageId: number, label: string) {
    setMessagesByChannel((current) => ({
      ...current,
      [channelKey]: (current[channelKey] ?? []).map((message) => {
        if (message.id !== messageId) return message
        const reactions = [...(message.reactions ?? [])]
        const existing = reactions.find((reaction) => reaction.label === label)
        if (existing) existing.count += 1
        else reactions.push({ label, count: 1 })
        return { ...message, reactions }
      }),
    }))
    onToast("Réaction ajoutée.")
  }

  function toggleVoice(id: string, communityId?: string) {
    if (communityId) setActiveCommunityId(communityId)
    setMode("voice")
    setActiveChannelId(id)
    setMobileView("chat")
  }

  function openMember(memberName: string) {
    const conversation = directMessages.find((item) => item.name === memberName)
    if (!conversation) {
      onToast(`Le profil de ${memberName} est une démonstration locale.`)
      return
    }
    const conversationId = `dm-${conversation.id}`
    setMode("direct")
    setActiveChannelId(conversationId)
    setReadDirectIds((current) => current.includes(conversationId) ? current : [...current, conversationId])
    setSearchQuery("")
    setReplyingTo(null)
    setMobileView("chat")
    setShowMembers(false)
  }

  function handleMobileBack() {
    if (mobileView === "chat") {
      setReplyingTo(null)
      if (mode === "direct") setActiveChannelId("")
      setMobileView("channels")
      return
    }
    if (mobileView === "channels" && mode === "communities") {
      setMobileView("communities")
      return
    }
    onExit()
  }

  function handleDesktopBack() {
    if (mode === "voice" && activeChannelId) {
      setActiveChannelId("")
      return
    }
    if (mode === "direct" && activeChannelId) {
      setActiveChannelId("")
      setReplyingTo(null)
      return
    }
    onExit()
  }

  const voiceChannel =
    activeChannel?.type === "voice" ? activeChannel : undefined
  const title =
    mode === "voice" && !activeChannelId
      ? "Salons vocaux"
      : mode === "direct"
      ? (directMessages.find(
          (conversation) => `dm-${conversation.id}` === activeChannelId,
        )?.name ?? "Messages privés")
      : (activeChannel?.name ?? "général")

  return (
    <section className={`community-hub mobile-${mobileView}${showMembers ? " members-open" : ""}`}>
      <div className="hub-mobile-bar">
        <button aria-label={mobileView === "chat" ? "Retour" : mobileView === "channels" && mode === "communities" ? "Retour aux communautés" : "Quitter la messagerie"} onClick={handleMobileBack} title={mobileView === "chat" ? "Retour" : mobileView === "channels" && mode === "communities" ? "Retour aux communautés" : "Quitter Messages"}>&larr;</button>
        <strong>Messagerie SenGaming</strong>
        <span className="hub-local-pill">LOCAL</span>
      </div>
      <nav className="hub-mobile-nav" aria-label="Acc&egrave;s messagerie">
        <button className={mode === "direct" ? "active" : ""} aria-current={mode === "direct" ? "page" : undefined} onClick={() => changeMode("direct")}><span>DM</span><b>Messages priv&eacute;s</b></button>
        <button className={mode === "communities" ? "active" : ""} aria-current={mode === "communities" ? "page" : undefined} onClick={() => changeMode("communities")}><span>+</span><b>Groupes &amp; teams</b></button>
        <button className={mode === "voice" ? "active" : ""} aria-current={mode === "voice" ? "page" : undefined} onClick={() => changeMode("voice")}><span>VOX</span><b>Salons vocaux</b></button>
      </nav>
      <CommunityRail
        activeId={activeCommunityId}
        readCommunityIds={readCommunityIds}
        onCreate={() => setShowCreate(true)}
        onSelect={selectCommunity}
      />
      <ChannelSidebar
        activeChannelId={activeChannelId}
        activeCommunityId={activeCommunityId}
        joinedVoiceId={joinedVoiceId}
        mode={mode}
        readChannelIds={readChannelIds}
        readDirectIds={readDirectIds}
        directQuery={directQuery}
        onDirectSearch={setDirectQuery}
        onChannel={selectChannel}
        onCommunityInfo={() => setShowInfo(true)}
        onInvite={() =>
          onToast("Invitation copiée · lien de démonstration valable 24 h.")
        }
        onMode={changeMode}
        onVoice={toggleVoice}
      />
      <main className="chat-panel">
        <header className="chat-header">
          <button className="message-back-button" aria-label={mode === "direct" && activeChannelId ? "Retour aux conversations" : "Quitter la messagerie"} onClick={handleDesktopBack} title={mode === "direct" && activeChannelId ? "Retour aux conversations" : "Quitter Messages"}><span aria-hidden="true">&larr;</span><small>{mode === "direct" && activeChannelId ? "Conversations" : "Quitter"}</small></button>
          <div>
            <span>{activeChannel?.type === "voice" ? "◖" : "#"}</span>
            <div>
              <strong>{title}</strong>
              <small>
                {mode === "voice" && !voiceChannel
                  ? "Choisissez un salon vocal dans la liste. Aucun audio ne sera transmis."
                  : mode === "direct"
                  ? "Conversation privée · démo"
                  : activeChannel?.type === "voice"
                    ? "Salon vocal simulé"
                    : `${community.name} · ${messages.length} messages`}
              </small>
            </div>
          </div>
          <div className="chat-head-actions">
            <button
              aria-label={pinnedOnly ? "Afficher tous les messages" : "Afficher les messages épinglés"}
              className={pinnedOnly ? "active" : ""}
              onClick={() => setPinnedOnly(!pinnedOnly)}
              title={pinnedOnly ? "Tous les messages" : "Messages épinglés"}
            >
              ⌖
            </button>
            <button
              aria-label="Rechercher"
              className={searching ? "active" : ""}
              onClick={() => setSearching(!searching)}
            >
              ⌕
            </button>
            <button
              aria-label="Afficher les membres"
              className={showMembers ? "active" : ""}
              onClick={() => setShowMembers(!showMembers)}
            >
              ◉
            </button>
            {mode === "direct" && activeChannelId && (
              <button
                aria-label="Fermer la conversation"
                onClick={() => {
                  setActiveChannelId("")
                  setReplyingTo(null)
                  setMobileView("channels")
                }}
              >
                ×
              </button>
            )}
          </div>
        </header>
        {searching && (
          <label className="chat-search">
            <span>⌕</span>
            <input
              autoFocus
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder={`Rechercher dans ${title}`}
              value={searchQuery}
            />
            <button
              aria-label="Fermer la recherche"
              onClick={() => {
                setSearching(false)
                setSearchQuery("")
              }}
            >
              ×
            </button>
          </label>
        )}
        {mode === "voice" && !voiceChannel ? (
          <div className="channel-empty conversation-closed">
            <span>V</span>
            <strong>Choisissez un salon vocal</strong>
            <p>Les salons disponibles apparaissent dans la liste. Le vocal reste local, sans connexion audio.</p>
          </div>
        ) : mode === "direct" && !activeChannelId ? (
          <div className="channel-empty conversation-closed">
            <span>✦</span>
            <strong>Aucune conversation ouverte</strong>
            <p>Choisissez un membre dans vos messages privés pour reprendre la discussion.</p>
            <button className="secondary-action" onClick={() => setMobileView("channels")}>
              Voir mes conversations
            </button>
          </div>
        ) : voiceChannel ? (
          <VoicePanel
            key={voiceChannel.id}
            joined={joinedVoiceId === voiceChannel.id}
            muted={muted}
            deafened={deafened}
            name={voiceChannel.name}
            game={community.game}
            communityName={community.name}
            onJoin={() => {
              const joining = joinedVoiceId !== voiceChannel.id
              setJoinedVoiceId(joining ? voiceChannel.id : null)
              setMuted(false)
              setDeafened(false)
              onToast(joining ? "Vue locale ouverte. Aucun audio n'est connecté." : "Vue locale fermée. Aucun appel vocal n'a été établi.")
            }}
            onLeave={() => {
              setJoinedVoiceId(null)
              setMuted(false)
              setDeafened(false)
              setActiveChannelId("")
              setMobileView("channels")
              onToast("Vue locale quittée. Aucun appel audio réel n'était actif.")
            }}
            onMute={() => {
              setMuted(!muted)
              onToast(muted ? "Micro local actif dans l'interface. Aucun son n'est transmis." : "Micro local coupé dans l'interface. Aucun son n'est transmis.")
            }}
            participants={
              "participants" in voiceChannel ? voiceChannel.participants : []
            }
            onDeafen={() => {
              setDeafened(!deafened)
              onToast(deafened ? "Sourdine locale désactivée. Aucun audio n'est connecté." : "Sourdine locale activée. Aucun audio n'est connecté.")
            }}
          />
        ) : (
          <>
            <div className="message-list">
              <div className="channel-welcome">
                <span>#</span>
                <h2>Bienvenue dans #{title}</h2>
                <p>
                  {mode === "direct"
                    ? "Début de votre conversation privée. Les échanges affichés sont simulés."
                    : `C’est le début du salon #${title} de ${community.name}.`}
                </p>
              </div>
              {filteredMessages.length ? (
                filteredMessages.map((message) => (
                  <div className="message-wrap" key={message.id}>
                    <MessageItem
                      message={message}
                      onMenu={(id) => setOpenMenu(openMenu === id ? null : id)}
                      onReact={addReaction}
                      onReply={setReplyingTo}
                    />
                    {openMenu === message.id && (
                      <div className="context-menu">
                        <button
                          onClick={() => {
                            setReplyingTo(message)
                            setOpenMenu(null)
                          }}
                        >
                          Répondre
                        </button>
                        <button
                          onClick={() => {
                            onToast("Message épinglé pour la démonstration.")
                            setOpenMenu(null)
                          }}
                        >
                          Épingler
                        </button>
                        <button
                          onClick={() => {
                            onToast("Signalement simulé. Aucun envoi serveur.")
                            setOpenMenu(null)
                          }}
                        >
                          Signaler
                        </button>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="channel-empty">
                  <span>···</span>
                  <strong>
                    {searchQuery
                      ? "Aucun résultat"
                      : "Aucun message pour le moment"}
                  </strong>
                  <p>
                    {searchQuery
                      ? "Essayez un autre mot-clé."
                      : "Lancez la conversation avec un message bienveillant."}
                  </p>
                </div>
              )}
            </div>
            <div className="composer">
              {replyingTo && (
                <div className="reply-preview">
                  Réponse à <strong>{replyingTo.author}</strong>
                  <button
                    aria-label="Annuler la réponse"
                    onClick={() => setReplyingTo(null)}
                  >
                    ×
                  </button>
                </div>
              )}
              <div>
                <button
                  aria-label="Ajouter une pièce jointe"
                  onClick={() =>
                    onToast(
                      "Les pièces jointes seront disponibles avec le backend.",
                    )
                  }
                >
                  +
                </button>
                <textarea
                  aria-label={`Message dans ${title}`}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault()
                      sendMessage()
                    }
                  }}
                  placeholder={`Message dans ${
                    mode === "direct" ? title : `#${title}`
                  }`}
                  rows={1}
                  value={draft}
                />
                <button
                  aria-label="Mentionner un membre"
                  onClick={() => setDraft((current) => `${current}@Awa.gg `)}
                >
                  @
                </button>
                <button
                  aria-label="Envoyer le message"
                  className="send-message"
                  disabled={!draft.trim()}
                  onClick={sendMessage}
                >
                  ↑
                </button>
              </div>
              <small>Prototype local · aucun message n’est synchronisé</small>
            </div>
          </>
        )}
      </main>
      <MembersPanel open={showMembers} onClose={() => setShowMembers(false)} onMemberSelect={openMember} />
      {showCreate && (
        <CreateCommunityDialog
          onClose={() => setShowCreate(false)}
          onCreate={(name) => {
            setShowCreate(false)
            onToast(`${name} a été créée dans la démonstration.`)
          }}
        />
      )}
      {showInfo && (
        <div className="community-info-drawer">
          <button
            aria-label="Fermer"
            className="drawer-close"
            onClick={() => setShowInfo(false)}
          >
            ×
          </button>
          <span className="community-monogram large">{community.short}</span>
          <h2>{community.name}</h2>
          <span className="status-badge">{community.game}</span>
          <p>{community.description}</p>
          <dl>
            <div><dt>Salons textuels</dt><dd>{community.channels.filter((channel) => channel.type === "text").length}</dd></div>
            <div><dt>Salons vocaux</dt><dd>{community.channels.filter((channel) => channel.type === "voice").length}</dd></div>
          </dl>
          <button
            className="secondary-action full"
            onClick={() =>
              onToast("Invitation copiée · lien de démonstration.")
            }
          >
            Inviter des joueurs
          </button>
          <button
            className="secondary-action full"
            onClick={() =>
              onToast("Paramètres de communauté ouverts en démonstration.")
            }
          >
            Paramètres de la communauté
          </button>
          <button
            className="text-danger"
            onClick={() => onToast("Option de signalement ouverte.")}
          >
            Signaler ou bloquer
          </button>
        </div>
      )}
    </section>
  )
}
