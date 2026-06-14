import Link from "next/link";
import {
  canAccessClients,
  canAccessItems,
  canAccessOrders,
  canAccessReports,
  canAccessSettings,
  canAccessStaff,
} from "@/lib/permissions";
import LogoutButton from "./LogoutButton";
import styles from "./AppLayout.module.css";

export default function Sidebar({ user }) {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarTop}>
        <div className={styles.brandWrap}>
          <span className={styles.brandTag}>Small Business</span>
          <h2 className={styles.sidebarTitle}>Мой бизнес</h2>
          <p className={styles.sidebarText}>
            Управляйте клиентами, заказами и сотрудниками в одном пространстве.
          </p>
        </div>

        <div className={styles.userCard}>
          <p className={styles.userName}>{user.name}</p>
          <div className={styles.userMeta}>
            <p>{user.email}</p>
            <p>Роль: {getRoleLabel(user.role)}</p>
            <p>Магазин: {user.store?.name}</p>
          </div>
        </div>
      </div>

      <nav className={styles.nav}>
        {canAccessOrders(user.role) && <Link className={styles.navLink} href="/orders">Заказы</Link>}
        {canAccessClients(user.role) && <Link className={styles.navLink} href="/clients">Клиенты</Link>}
        {canAccessItems(user.role) && <Link className={styles.navLink} href="/items">Товары и услуги</Link>}
        {canAccessReports(user.role) && <Link className={styles.navLink} href="/reports">Отчёты</Link>}
        {canAccessStaff(user.role) && <Link className={styles.navLink} href="/staff">Сотрудники</Link>}
        {canAccessSettings(user.role) && <Link className={styles.navLink} href="/settings">Настройки</Link>}
      </nav>

      <div className={styles.logoutWrap}>
        <LogoutButton className={styles.logoutButton} />
      </div>
    </aside>
  );
}

function getRoleLabel(role) {
  if (role === "ADMIN") return "Администратор";
  if (role === "MANAGER") return "Менеджер";
  if (role === "WORKER") return "Сотрудник";
  return role;
}