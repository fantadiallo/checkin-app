import styles from './Card.module.scss';

export default function Card({ title, children, actions }) {
  return (
    <div className={styles.card}>
      {title && <h2 className={styles.title}>{title}</h2>}
      <div className={styles.content}>{children}</div>

      {actions?.length > 0 && (
        <div className={styles.actions}>
          {actions.map((a, i) => (
            <button key={i} onClick={a.onClick}>{a.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
