import { useState, useEffect, useMemo } from 'react'
import Card from '../../components/Card/Card'
import { getTodayMessage } from '../../services/messageService'
import { getTodayCheckins, submitCheckin } from '../../services/checkinService'
import { useAuth } from '../../hooks/useAuth'
import { supabase } from '../../lib/supabaseClient'
import { calculateSharedStreak } from '../../utils/streakUtils'
import StreakBadge from '../../components/StreakBadge/StreakBadge'

/**
 * Dashboard
 * - Shows today's motivation
 * - Displays pair goal + friend name
 * - Lets the user submit today's check-in (mood + note + accountability)
 * - Displays both users' check-ins for today
 * - Displays shared streak for the pair
 */
export default function Dashboard() {
  const { user } = useAuth()

  const [pair, setPair] = useState(null)
  const [friend, setFriend] = useState(null)
  const [loading, setLoading] = useState(true)

  const [dailyMessage, setDailyMessage] = useState(null)

  const [moodEmoji, setMoodEmoji] = useState('')
  const [note, setNote] = useState('')
  const [done, setDone] = useState(false)
  const [actionNote, setActionNote] = useState('')
  const [status, setStatus] = useState('')

  const [checkins, setCheckins] = useState([])
  const [streak, setStreak] = useState(0)

  // Map UI emojis → DB values
  const moodMap = useMemo(
    () => ({
      '💚': 'calm',
      '💛': 'ok',
      '💔': 'low',
      '❤️': 'grateful',
    }),
    []
  )

  // Helper: fetch friend display name from profiles
  const fetchFriendProfile = async (pairObj, currentUserId) => {
    const friendId = pairObj.user_a === currentUserId ? pairObj.user_b : pairObj.user_a
    if (!friendId) return null
    const { data, error } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', friendId)
      .maybeSingle()
    if (error) return null
    return { id: friendId, name: data?.display_name || 'Friend' }
  }

  // 1) Load the pair for the current user
  useEffect(() => {
    const fetchPair = async () => {
      if (!user) return
      setLoading(true)
      const { data, error } = await supabase
        .from('pairs')
        .select('*')
        .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
        .maybeSingle()

      if (error) {
        console.error('Error loading pair:', error.message)
      }
      setPair(data ?? null)
      setLoading(false)
    }
    fetchPair()
  }, [user])

  // 2) Load friend, daily message, check-ins, and streak once we have a pair
  useEffect(() => {
    const loadData = async () => {
      if (!pair || !user) return
      try {
        const [f, msg, today, s] = await Promise.all([
          fetchFriendProfile(pair, user.id),
          getTodayMessage(),
          getTodayCheckins(pair.id),
          calculateSharedStreak(pair.id),
        ])
        setFriend(f)
        setDailyMessage(msg)
        setCheckins(today)
        setStreak(s)
      } catch (e) {
        console.error('Dashboard load error:', e)
      }
    }
    loadData()
  }, [pair, user])

  // 3) Submit today's check-in
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!pair) return setStatus('No pair found yet.')
    if (!moodEmoji) return setStatus('Select a mood first 🌿')

    const mood = moodMap[moodEmoji] // convert to DB value

    try {
      await submitCheckin(pair.id, user.id, mood, note || null, done, actionNote || null)
      setStatus('✅ Check-in saved!')
      // refresh today’s check-ins + streak
      const [today, s] = await Promise.all([
        getTodayCheckins(pair.id),
        calculateSharedStreak(pair.id),
      ])
      setCheckins(today)
      setStreak(s)
      // optional: clear fields after submit
      // setMoodEmoji(''); setNote(''); setDone(false); setActionNote('')
    } catch (err) {
      setStatus(`❌ ${err.message}`)
    }
  }

  if (loading) return <p>Loading…</p>

  if (!pair) {
    return (
      <div>
        <Card title="You’re almost there">
          <p>You’re not in a pair yet. Create or accept an invite to get started.</p>
          <p>
            Go to <a href="/invite">/invite</a> to create a link for your friend.
          </p>
        </Card>
      </div>
    )
  }

  return (
    <div>
      {/* Pair context */}
      <div style={{ textAlign: 'center', marginBottom: 8 }}>
        <div style={{ fontWeight: 600 }}>
          Goal: {pair.goal ? pair.goal : '—'}
        </div>
        {friend && <div style={{ color: '#6b7280' }}>Paired with {friend.name}</div>}
      </div>

      {/* Streak */}
      <div style={{ marginBottom: 16, textAlign: 'center' }}>
        <StreakBadge streak={streak} />
      </div>

      {/* Daily Motivation */}
      <Card title="Daily Motivation">
        {dailyMessage ? (
          <>
            <p>{dailyMessage.message}</p>
            <p>
              <em>{dailyMessage.challenge}</em>
            </p>
          </>
        ) : (
          <p>Loading message…</p>
        )}
      </Card>

      {/* Check-In */}
      <Card title="Check-In">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            {['💚', '💛', '💔', '❤️'].map((m) => (
              <button
                type="button"
                key={m}
                onClick={() => setMoodEmoji(m)}
                aria-pressed={moodEmoji === m}
                style={{
                  fontSize: '1.5rem',
                  background: moodEmoji === m ? '#e8eaff' : 'transparent',
                  border: '1px solid #ccc',
                  borderRadius: 8,
                  cursor: 'pointer',
                  padding: '6px 10px',
                }}
              >
                {m}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="One-line note for today…"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{
              width: '100%',
              padding: 8,
              borderRadius: 8,
              border: '1px solid #ccc',
            }}
          />

          {/* Accountability */}
          <label style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 10 }}>
            <input type="checkbox" checked={done} onChange={(e) => setDone(e.target.checked)} />
            Mark today’s goal progress as done
          </label>

          {done && (
            <input
              type="text"
              placeholder="What did you do? (optional)"
              value={actionNote}
              onChange={(e) => setActionNote(e.target.value)}
              style={{
                width: '100%',
                marginTop: 8,
                padding: 8,
                borderRadius: 8,
                border: '1px solid #ccc',
              }}
            />
          )}

          <div style={{ marginTop: 10 }}>
            <button type="submit">Submit</button>
          </div>
        </form>

        {status && <p style={{ marginTop: 10 }}>{status}</p>}

        <div style={{ marginTop: 16 }}>
          <h4>Today’s Check-ins</h4>
          {checkins.length === 0 ? (
            <p>No check-ins yet today.</p>
          ) : (
            checkins.map((c) => (
              <p key={c.user_id}>
                {c.user_id === user.id ? 'You' : 'Friend'}: {c.mood}
                {c.note ? ` — ${c.note}` : ''}
                {' · '}
                {c.action_done ? '✅ Progress' : '⏳ Not yet'}
                {c.action_done && c.action_note ? ` — ${c.action_note}` : ''}
              </p>
            ))
          )}
        </div>
      </Card>
    </div>
  )
}
