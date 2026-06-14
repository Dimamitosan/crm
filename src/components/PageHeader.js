import styles from "./AppLayout.module.css";

export default function PageHeader({ title, subtitle }) {
  return (
    <div className={styles.pageHeader}>
      <div className={styles.titleWrap}>
        <span className={styles.titleBadge}>Рабочая панель</span>
        <h1 className={styles.pageTitle}>{title}</h1>
        {subtitle && <p className={styles.pageSubtitle}>{subtitle}</p>}
      </div>
    </div>
  );
}