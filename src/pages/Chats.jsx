import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PlayerAvatar from '../components/social/PlayerAvatar'
import SocialLayout from '../components/social/SocialLayout'
import { getChatList } from '../services/chatService'
import { notify } from '../lib/notifications'

function formatActivityTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function Chats() {
  const [conversations, setConversations] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const lastLoadErrorRef = useRef('')

  useEffect(() => {
    let active = true
    async function loadConversations() {
      try {
        const nextConversations = await getChatList()
        if (active) {
          setConversations(nextConversations)
          lastLoadErrorRef.current = ''
        }
      } catch (error) {
        const message = error.message || 'We could not load your conversations.'
        if (active && lastLoadErrorRef.current !== message) {
          notify(message)
          lastLoadErrorRef.current = message
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    void loadConversations()
    const timer = window.setInterval(loadConversations, 15000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [])

  return (
    <SocialLayout>
      <header>
        <p className="text-sm font-medium text-(--accent)">Messages</p>
        <h1 className="mt-1 text-2xl font-semibold">Your chats</h1>
      </header>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-(--text)/60">Loading conversations…</p>
      ) : conversations.length ? (
        <div className="flex flex-col gap-3">
          {conversations.map((conversation) => {
            const fullName = [conversation.firstName, conversation.lastName].filter(Boolean).join(' ')
            const player = {
              username: conversation.username,
              nome: conversation.firstName,
              avatar_url: conversation.avatarUrl,
            }

            return (
              <article
                className="flex items-center gap-3 rounded-2xl border border-(--glass-border) p-4"
                key={conversation.id}
              >
                <Link
                  aria-label={`View ${conversation.username}'s profile`}
                  className="shrink-0"
                  to={`/profile/${encodeURIComponent(conversation.username)}`}
                >
                  <PlayerAvatar className="size-12" player={player} />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      className="truncate text-sm font-semibold text-(--text) hover:underline"
                      to={`/profile/${encodeURIComponent(conversation.username)}`}
                    >
                      {fullName || `@${conversation.username}`}
                    </Link>
                    <time className="shrink-0 text-[11px] text-(--text)/50" dateTime={conversation.lastActivityAt}>
                      {formatActivityTime(conversation.lastActivityAt)}
                    </time>
                  </div>
                  <Link
                    className="mt-1 block truncate text-sm text-(--text)/60"
                    to={`/chat/${encodeURIComponent(conversation.username)}`}
                  >
                    {conversation.lastMessage || 'Conversation started. Send a message'}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-(--text)/45">@{conversation.username}</p>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-(--glass-border) px-6 py-10 text-center">
          <p className="text-sm text-(--text)/65">
            Your conversations with match organizers will appear here.
          </p>
          <Link className="mt-4 inline-block text-sm font-semibold text-(--accent)" to="/fyp">
            Find a match
          </Link>
        </div>
      )}
    </SocialLayout>
  )
}

export default Chats
