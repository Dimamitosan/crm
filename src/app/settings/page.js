import { getCurrentUser } from "@/lib/auth";
import { canAccessSettings } from "@/lib/permissions";
import Sidebar from "@/components/Sidebar";
import StatusesContent from "@/components/StatusesContent";
import PageHeader from "@/components/PageHeader";
import layoutStyles from "@/components/AppLayout.module.css";
import sectionStyles from "@/components/Section.module.css";

export default async function SettingsPage() {
  const user = await getCurrentUser();

  if (!user) {
    return (
      <main className={sectionStyles.statePage}>
        <div className={sectionStyles.stateCard}>
          <h1 className={sectionStyles.stateTitle}>Доступ запрещён</h1>
          <p className={sectionStyles.stateText}>Сначала войдите в систему.</p>
        </div>
      </main>
    );
  }

  if (!canAccessSettings(user.role)) {
    return (
      <main className={sectionStyles.statePage}>
        <div className={sectionStyles.stateCard}>
          <h1 className={sectionStyles.stateTitle}>Нет доступа</h1>
          <p className={sectionStyles.stateText}>Только администратор может просматривать настройки.</p>
        </div>
      </main>
    );
  }

  return (
    <div className={layoutStyles.shell}>
      <Sidebar user={user} />
      <main className={layoutStyles.contentArea}>
        <PageHeader title="Настройки" subtitle="Управление статусами заказов вашего магазина" />
        <StatusesContent />
      </main>
    </div>
  );
}