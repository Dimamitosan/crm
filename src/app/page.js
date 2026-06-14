import Link from "next/link";
import styles from "./home.module.css";
import { redirect } from 'next/navigation'; 

const links = [
  { href: "/login", title: "Вход", text: "Быстрый доступ в рабочую панель магазина." },
  { href: "/register", title: "Регистрация", text: "Создание магазина и первого администратора." },
  { href: "/orders", title: "Заказы", text: "Оформление заказов, статусы и состав позиций." },
  { href: "/clients", title: "Клиенты", text: "Ведение клиентской базы и контактных данных." },
  { href: "/items", title: "Товары и услуги", text: "Каталог товаров и услуг с ценами." },
  { href: "/staff", title: "Сотрудники", text: "Управление ролями и доступом сотрудников." },
  { href: "/settings", title: "Настройки", text: "Статусы заказов и базовые параметры магазина." },
];

export default function HomePage() {
  redirect('/login');
  return (
    <main className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.topbar}>
          <div className={styles.brand}>
            <span className={styles.badge}>Дипломный MVP</span>
            <h1 className={styles.brandTitle}>Платформа управления малым бизнесом</h1>
            <p className={styles.brandText}>
              Единая система для работы с заказами, клиентами, товарами, статусами и ролями сотрудников.
            </p>
          </div>
        </div>

        <div className={styles.heroGrid}>
          <div className={styles.leadCard}>
            <h2 className={styles.leadTitle}>Всё основное уже готово для демонстрации и дальнейшей доработки.</h2>
            <p className={styles.leadText}>
              В проекте уже есть авторизация, роли, CRUD для справочников, работа с заказами и защищённые страницы. Сейчас это выглядит как единая система, а не как набор отдельных экранов.
            </p>

            <div className={styles.stats}>
              <div className={styles.stat}><span className={styles.statValue}>7</span><span className={styles.statLabel}>основных разделов</span></div>
              <div className={styles.stat}><span className={styles.statValue}>3</span><span className={styles.statLabel}>роли пользователей</span></div>
              <div className={styles.stat}><span className={styles.statValue}>MVP</span><span className={styles.statLabel}>готов к защите и развитию</span></div>
            </div>
          </div>

          <div className={styles.navCard}>
            <h2 className={styles.navTitle}>Основные страницы</h2>
            <ul className={styles.navList}>
              {links.map((link) => (
                <li key={link.href}>
                  <Link className={styles.navLink} href={link.href}>
                    <strong>{link.title}</strong>
                    <span>{link.text}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </main>
  );
}