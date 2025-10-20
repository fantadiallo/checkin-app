import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { createPair, acceptPair } from '../../services/pairService'
import { supabase } from '../../lib/supabaseClient'
import styles from './Invite.module.scss'

/**
 * Invite Page
 * 
 * - If a user opens with `?pair=UUID`, they automatically join that pair.
 * - Otherwise, users can create a new pair by entering a shared goal.
 * - Generates a shareable invite link that can be copied or shared.
 */
export default function Invite() {
  const [searchParams] = useSearchParams()
  const inviteCode = searchParams.get('pair')

  const [goal, setGoal] = useState('')
  const [inviteLink, setInviteLink] = useState('')
  const [message, setMessage] = useState('')

  /**
   * Auto-join a pair when opening an invite link.
   * Redirects to dashboard after successful join.
   */
  useEffect(() => {
    const joinPair = async () => {
      if (!inviteCode) return
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) {
        setMessage('Please log in first to join the pair.')
        setTimeout(() => (window.location.href = '/login'), 1500)
        return
      }

      try {
        await acceptPair(inviteCode)
        setMessage('✅ You’ve joined your partner! Redirecting...')
        setTimeout(() => (window.location.href = '/'), 1500)
      } catch (e) {
        setMessage(`❌ ${e.message}`)
      }
    }
    joinPair()
  }, [inviteCode])

  /**
   * Create a new pair with a shared goal.
   * Generates an invite link for the other person to join.
   */
  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const pair = await createPair(goal)
      const link = `${window.location.origin}/invite?pair=${pair.invite_code}`
      setInviteLink(link)
      setMessage('✅ Pair created! Share your link below.')
    } catch (err) {
      setMessage(`❌ ${err.message}`)
    }
  }

  /**
   * Copy the invite link to clipboard with user feedback.
   */
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink)
      setMessage('✅ Link copied to clipboard!')
    } catch {
      setMessage('⚠️ Could not copy link.')
    }
  }

  return (
    <div className={styles.inviteWrapper}>
      <h1>Invite a Friend</h1>

      {!inviteCode && (
        <form onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Your shared goal (e.g., Walk daily)"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            required
          />
          <button type="submit">Create Pair</button>
        </form>
      )}

      {inviteLink && (
        <div className={styles.resultBox}>
          <p>Share this link with your friend:</p>
          <div className={styles.linkRow}>
            <input type="text" value={inviteLink} readOnly onFocus={(e) => e.target.select()} />
            <button type="button" onClick={handleCopy}>Copy</button>
          </div>
        </div>
      )}

      {message && <p className={styles.message}>{message}</p>}
    </div>
  )
}
