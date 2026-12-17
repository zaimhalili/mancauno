import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import SocialLayout from '../components/social/SocialLayout'
import PlayerAvatar from '../components/social/PlayerAvatar'
import { getChatMessages, getOrCreateOrganizerChat, sendChatMessage } from '../services/chatService'
import { getSocialProfile } from '../services/socialService'

function formatMessageTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(new Date(value))
}

function Chat() {
  const { username = '' } = useParams()
  const [openResult, setOpenResult] = useState({ username: null, chatId: null, error: '', loading: true })
  const [messageResult, setMessageResult] = useState({ chatId: null, messages: [] })
  const [draftResult, setDraftResult] = useState({ chatId: null, text: '' })
  const [sendingChatId, setSendingChatId] = useState(null)
  const [actionError, setActionError] = useState({ chatId: null, message: '' })
  const [peerResult, setPeerResult] = useState({ username: null, profile: null })
  const endOfMessagesRef = useRef(null)
  const lastMessageIdRef = useRef(null)
  const chatId = openResult.username === username ? openResult.chatId : null
  const isOpening = openResult.username !== username || openResult.loading
  const messages = messageResult.chatId === chatId ? messageResult.messages : []
  const draft = draftResult.chatId === chatId ? draftResult.text : ''
  const isSending = sendingChatId === chatId
  const errorMessage = (openResult.username === username ? openResult.error : '')
    || (actionError.chatId === chatId ? actionError.message : '')
  const peerProfile = peerResult.username === username ? peerResult.profile : null

  useEffect(() => {
    let active = true

    getOrCreateOrganizerChat(username).then((id) => {
      if (active) setOpenResult({ username, chatId: id, error: '', loading: false })
    }).catch((error) => {
      if (active) {
        setOpenResult({
          username,
          chatId: null,
          error: error.message || 'We could not open this conversation.',
          loading: false,
        })
      }
    })

    return () => {
      active = false
    }
  }, [username])

  useEffect(() => {
    let active = true
    getSocialProfile(username).then((profile) => {
      if (active) setPeerResult({ username, profile })
    }).catch(() => {
      if (active) setPeerResult({ username, profile: null })
    })
    return () => {
      active = false
    }
  }, [username])

  useEffect(() => {
    if (chatId === null) return undefined

    let active = true
    async function loadMessages() {
      try {
        const nextMessages = await getChatMessages(chatId)
        if (active) {
          setMessageResult({ chatId, messages: nextMessages })
          setActionError({ chatId, message: '' })
        }
      } catch (error) {
        if (active) {
          setActionError({
            chatId,
            message: error.message || 'We could not load this conversation.',
          })
        }
      }
    }

    void loadMessages()
    const timer = window.setInterval(loadMessages, 5000)
    return () => {
      active = false
      window.clearInterval(timer)
    }
  }, [chatId])

  useEffect(() => {
    const currentMessages = messageResult.chatId === chatId ? messageResult.messages : []
    const lastMessageId = currentMessages[currentMessages.length - 1]?.id ?? null
    if (lastMessageId !== lastMessageIdRef.current) {
      endOfMessagesRef.current?.scrollIntoView({ block: 'nearest' })
      lastMessageIdRef.current = lastMessageId
    }
  }, [chatId, messageResult])

  async function handleSubmit(event) {
    event.preventDefault()
    const text = draft.trim()
    if (!text || chatId === null || isSending) return

    setSendingChatId(chatId)
    setActionError({ chatId, message: '' })
    try {
      await sendChatMessage(chatId, text)
      setDraftResult({ chatId, text: '' })
      try {
        setMessageResult({ chatId, messages: await getChatMessages(chatId) })
      } catch (error) {
        setActionError({
          chatId,
          message: error.message || 'Your message was sent, but the conversation could not refresh.',
        })
      }
    } catch (error) {
      setActionError({ chatId, message: error.message || 'We could not send your message.' })
    } finally {
      setSendingChatId(null)
    }
  }

  return (
    <SocialLayout>
      <header className="flex items-center gap-3">
        <Link
          aria-label="Back to chats"
          className="flex size-10 shrink-0 items-center justify-center rounded-full border border-(--glass-border) transition hover:bg-(--text)/5"
          to="/chats"
        >
          <ArrowLeft aria-hidden="true" size={19} />
        </Link>
        <Link
          aria-label={`View ${username}'s profile`}
          className="shrink-0"
          to={`/profile/${encodeURIComponent(username)}`}
        >
          <PlayerAvatar
            className="size-11"
            player={{
              username,
              nome: peerProfile?.nome,
              avatar_url: peerProfile?.avatar_url,
            }}
          />
        </Link>
        <div className="min-w-0">
          <p className="text-sm font-medium text-(--accent)">Conversation</p>
          <Link className="truncate text-xl font-semibold hover:underline" to={`/profile/${encodeURIComponent(username)}`}>
            {peerProfile ? `${peerProfile.nome} ${peerProfile.cognome}` : `@${username}`}
          </Link>
        </div>
      </header>

      {errorMessage && (
        <p className="auth-feedback auth-feedback--error" role="alert">{errorMessage}</p>
      )}
      {isOpening ? (
        <p className="py-10 text-center text-sm text-(--text)/60">Opening conversation…</p>
      ) : chatId !== null ? (
        <div className="flex min-h-[calc(100svh-15rem)] flex-col gap-3">
          <div
            aria-label={`Conversation with ${username}`}
            aria-live="polite"
            className="flex min-h-64 max-h-[55vh] flex-1 flex-col gap-3 overflow-y-auto rounded-2xl border border-(--glass-border) p-4"
            role="log"
          >
            {messages.length === 0 ? (
              <p className="m-auto max-w-xs text-center text-sm text-(--text)/55">
                This is the start of your conversation. Send a message to the organizer.
              </p>
            ) : messages.map((message) => (
              <div
                className={`flex max-w-full items-end gap-2 ${message.isMine ? 'self-end flex-row-reverse' : 'self-start'}`}
                key={message.id}
              >
                <Link
                  aria-label={`View ${message.isMine ? 'your' : `${message.sender}'s`} profile`}
                  className="shrink-0"
                  to={message.isMine ? '/profile' : `/profile/${encodeURIComponent(message.sender)}`}
                >
                  <PlayerAvatar
                    className="size-8 text-xs"
                    player={{
                      username: message.sender,
                      avatar_url: message.senderAvatarUrl,
                    }}
                  />
                </Link>
                <div className={`max-w-[min(78vw,28rem)] rounded-2xl px-4 py-3 ${
                  message.isMine
                    ? 'bg-(--text) text-(--bg)'
                    : 'border border-(--glass-border) bg-(--text)/5 text-(--text)'
                }`}>
                  <p className="mb-1 text-[11px] opacity-65">
                    {message.isMine ? 'You' : `@${message.sender}`} · {formatMessageTime(message.sentAt)}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm">{message.text}</p>
                </div>
              </div>
            ))}
            <div ref={endOfMessagesRef} />
          </div>

          <form
            className="sticky bottom-24 z-10 flex items-end gap-2 rounded-full border border-(--glass-border) bg-(--surface) py-2 pl-4 pr-2 lg:bottom-4"
            onSubmit={handleSubmit}
          >
            <label className="sr-only" htmlFor="chat-message">Message</label>
            <textarea
              className="chat-composer-input max-h-32 min-h-8 flex-1"
              id="chat-message"
              maxLength={2000}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault()
                  event.currentTarget.form?.requestSubmit()
                }
              }}
              onChange={(event) => setDraftResult({ chatId, text: event.target.value })}
              placeholder="Write a message…"
              rows={1}
              value={draft}
            />
            <button
              aria-label="Send message"
              className="flex size-10 shrink-0 items-center justify-center rounded-full bg-(--text) text-(--bg) transition hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={!draft.trim() || isSending}
              type="submit"
            >
              <Send aria-hidden="true" size={19} />
            </button>
          </form>
        </div>
      ) : null}
    </SocialLayout>
  )
}

export default Chat