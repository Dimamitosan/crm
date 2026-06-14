import { getCurrentUser } from "@/lib/auth";
import { canAccessItems } from "@/lib/permissions";
import Sidebar from "@/components/Sidebar";
import ItemsContent from "@/components/ItemsContent";
import PageHeader from "@/components/PageHeader";
import layoutStyles from "@/components/AppLayout.module.css";
import sectionStyles from "@/components/Section.module.css";

export default async function ItemsPage() {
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

  if (!canAccessItems(user.role)) {
    return (
      <main className={sectionStyles.statePage}>
        <div className={sectionStyles.stateCard}>
          <h1 className={sectionStyles.stateTitle}>Нет доступа</h1>
          <p className={sectionStyles.stateText}>У вас нет прав для просмотра товаров и услуг.</p>
        </div>
      </main>
    );
  }

  return (
    <div className={layoutStyles.shell}>
      <Sidebar user={user} />
      <main className={layoutStyles.contentArea}>
        <PageHeader title="Товары и услуги" subtitle="Каталог позиций магазина и управление ценами" />
        <ItemsContent />
      </main>
    </div>
  );
}