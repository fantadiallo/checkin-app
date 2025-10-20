import { useEffect, useState } from 'react'
import Card from '../../components/Card/Card'
import { getProfile, updateProfile } from '../../services/profileService'
import { getMyPair, updatePairGoal } from '../../services/pairService'

const TIMEZONES = [
  'UTC',
  'Europe/Oslo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Los_Angeles',
]

export default function Settings() {
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')

  const [displayName, setDisplayName] = useState('')
  const [timezone, setTimezone] = useState('UTC')
  const [notifyHour, setNotifyHour] = useState(8)

  const [pairId, setPairId] = useState(null)
  const [goal, setGoal] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const prof = await getProfile()
        if (prof) {
          setDisplayName(prof.display_name || '')
          setTimezone(prof.timezone || 'UTC')
          setNotifyHour(typeof prof.notify_hour === 'number' ? prof.notify_hour : 8)
        }
        const pair = await getMyPair()
        if (pair) {
          setPairId(pair.id)
          setGoal(pair.goal || '')
        }
      } catch (e) {
        setStatus(`⚠️ ${e.message}`)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const saveProfile = async (e) => {
    e.preventDefault()
    try {
      await updateProfile({ display_name: displayName, timezone, notify_hour: notifyHour })
      setStatus('✅ Profile saved')
    } catch (e) {
      setStatus(`❌ ${e.message}`)
    }
  }

  const saveGoal = async (e) => {
    e.preventDefault()
    if (!pairId) return setStatus('⚠️ No pair yet.')
    try {
      await updatePairGoal(pairId, goal)
      setStatus('✅ Goal updated')
    } catch (e) {
      setStatus(`❌ ${e.message}`)
    }
  }

  if (loading) return <p>Loading…</p>

  return (
    <div>
      <Card title="Profile">
        <form onSubmit={saveProfile} style={{ display: 'grid', gap: 12 }}>
          <label>
            Display name
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} />
          </label>

          <label>
            Timezone
            <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
              {TIMEZONES.map(tz => <option key={tz} value={tz}>{tz}</option>)}
            </select>
          </label>

          <label>
            Reminder hour
            <select value={notifyHour} onChange={(e) => setNotifyHour(parseInt(e.target.value, 10))}>
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h}>{String(h).padStart(2,'0')}:00</option>
              ))}
            </select>
          </label>

          <button type="submit">Save Profile</button>
        </form>
      </Card>

      <Card title="Shared Goal">
        <form onSubmit={saveGoal} style={{ display: 'grid', gap: 12 }}>
          <input
            placeholder="e.g., Walk 10 minutes daily"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <button type="submit">Save Goal</button>
        </form>
      </Card>

      {status && <p style={{ marginTop: 10 }}>{status}</p>}
    </div>
  )
}
