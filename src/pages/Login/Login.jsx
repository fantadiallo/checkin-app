import { useState } from 'react'
import { supabase } from '../../lib/supabaseClient'
import styles from './Login.module.scss'

export default function Login() {
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithOtp({ email })
    if (error) setMessage(error.message)
    else setMessage('Magic link sent! Check your inbox ✉️')
  }

  return (
    <div className={styles.loginWrapper}>
      <h1>Sign In</h1>
      <p>Enter your email and we’ll send you a magic link.</p>

      <form onSubmit={handleLogin} className={styles.form}>
        <input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <button type="submit">Send Link</button>
      </form>

      {message && <p className={styles.message}>{message}</p>}
    </div>
  )
}
