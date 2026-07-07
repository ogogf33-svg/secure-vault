import React, { useEffect, useState, useRef } from 'react'
import { createMatrixClient, loginWithPassword } from './matrixClient'

export default function App() {
  const [hsUrl, setHsUrl] = useState(localStorage.getItem('HS_URL') || 'http://localhost:8008')
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const [client, setClient] = useState(null)
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [roomId, setRoomId] = useState('')
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const messageEndRef = useRef(null)

  useEffect(() => {
    if (client) {
      client.on('sync', (state) => {
        // console.log('sync', state)
      })
      client.on('Room.timeline', (event, room, toStartOfTimeline) => {
        if (room.roomId !== roomId) return
        if (event.getType() === 'm.room.message') {
          setMessages((m) => [...m, { id: event.getId(), body: event.getContent().body, sender: event.getSender() }])
        }
      })
    }
    return () => {}
  }, [client, roomId])

  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function handleLogin(e) {
    e.preventDefault()
    localStorage.setItem('HS_URL', hsUrl)
    try {
      const c = await createMatrixClient(hsUrl)
      const res = await loginWithPassword(c, userId, password)
      if (res && res.access_token) {
        c.startClient()
        setClient(c)
        setLoggedInUser(res.user_id)
        // store token in local storage for dev only
        localStorage.setItem('ACCESS_TOKEN', res.access_token)
      }
    } catch (err) {
      alert('Login failed: ' + (err.message || err))
    }
  }

  async function joinRoom() {
    if (!client || !roomId) return
    try {
      await client.joinRoom(roomId)
      // fetch recent events
      const room = client.getRoom(roomId)
      if (room) {
        const timeline = room.getLiveTimeline().getEvents()
        const msgs = timeline.filter(e => e.getType() === 'm.room.message').map(e => ({ id: e.getId(), body: e.getContent().body, sender: e.getSender() }))
        setMessages(msgs)
      }
    } catch (err) {
      alert('Failed to join room: ' + (err.message || err))
    }
  }

  async function sendMessage() {
    if (!client || !roomId || !newMsg) return
    try {
      await client.sendTextMessage(roomId, newMsg)
      setNewMsg('')
    } catch (err) {
      alert('Send failed: ' + (err.message || err))
    }
  }

  return (
    <div className="app">
      {!client || !loggedInUser ? (
        <div className="login">
          <h2>Secure Vault — Login</h2>
          <form onSubmit={handleLogin}>
            <label>Homeserver URL</label>
            <input value={hsUrl} onChange={e => setHsUrl(e.target.value)} />
            <label>User ID (e.g. @alice:example.org)</label>
            <input value={userId} onChange={e => setUserId(e.target.value)} />
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} />
            <button type="submit">Login</button>
          </form>
          <p className="muted">WebAuthn and other auth flows are available via the auth server stubs in the project.</p>
        </div>
      ) : (
        <div className="chat">
          <div className="sidebar">
            <h3>Account</h3>
            <div>{loggedInUser}</div>
            <h4>Join Room</h4>
            <input placeholder="#room:server" value={roomId} onChange={e => setRoomId(e.target.value)} />
            <button onClick={joinRoom}>Join</button>
          </div>
          <div className="main">
            <div className="messages">
              {messages.map(m => (
                <div key={m.id} className={m.sender === loggedInUser ? 'msg me' : 'msg'}>
                  <div className="sender">{m.sender}</div>
                  <div className="body">{m.body}</div>
                </div>
              ))}
              <div ref={messageEndRef} />
            </div>
            <div className="composer">
              <input value={newMsg} onChange={e => setNewMsg(e.target.value)} placeholder="Type a message" />
              <button onClick={sendMessage}>Send</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
