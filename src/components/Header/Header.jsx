import styles from './Header.module.scss'
import { supabase } from '../../lib/supabaseClient'

export default function Header() {
  const signOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <header className={styles.header}>
      <div className={styles.navContainer}>
        <div className={styles.brand}>
          <div className={styles.brandName}>Check-In</div>
          <div className={styles.tagline}>Let’s Grow Together 🌱</div>
        </div>

        <nav className={styles.navLinks}>
          <a className={styles.navLink} href="/">Today</a>
          <a className={styles.navLink} href="/invite">Invite</a>
          <a className={styles.navLink} href="/settings">Settings</a>
          <button className={styles.navLink} onClick={signOut} type="button">Sign out</button>
        </nav>
      </div>
    </header>
  )
}
