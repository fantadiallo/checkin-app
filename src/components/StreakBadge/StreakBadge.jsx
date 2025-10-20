import styles from './StreakBadge.module.scss'

/**
 * Displays the user's current shared streak.
 * @param {number} streak - number of consecutive days
 */
export default function StreakBadge({ streak }) {
  return (
    <div className={styles.badge}>
      <span className={styles.icon}>🔥</span>
      <span className={styles.text}>
        {streak} day{streak !== 1 ? 's' : ''} streak
      </span>
    </div>
  )
}
