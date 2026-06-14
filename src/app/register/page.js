"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../auth.module.css";

export default function RegisterPage() {
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ storeName, name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка регистрации");
        setLoading(false);
        return;
      }

      router.push("/orders");
      router.refresh();
    } catch (error) {
      setError("Произошла ошибка");
      setLoading(false);
    }
  }

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        {/* <section className={styles.hero}>
          <div><span className={styles.heroBadge}>Новый магазин</span></div>
          <div>
            <h1 className={styles.heroTitle}>Запустите систему управления за несколько минут</h1>
            <p className={styles.heroText}>
              Создайте магазин, получите стартовые статусы и начните вести клиентов, товары, сотрудников и заказы в едином интерфейсе.
            </p>
          </div>
          <ul className={styles.heroList}>
            <li>Автоматическое создание базовых статусов</li>
            <li>Роли для администратора, менеджера и сотрудника</li>
            <li>Готовая структура для дипломного MVP</li>
          </ul>
        </section> */}

        <section className={styles.panel}>
          <div className={styles.head}>
            <h2 className={styles.title}>Регистрация</h2>
            <p className={styles.subtitle}>Заполните данные магазина и администратора, чтобы начать работу.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label className={styles.label}>Название магазина</label>
              <input className={styles.input} type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Имя</label>
              <input className={styles.input} type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input className={styles.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Пароль</label>
              <input className={styles.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {error && <p className={styles.error}>{error}</p>}
            <button className={styles.submit} type="submit" disabled={loading}>{loading ? "Создаём аккаунт..." : "Зарегистрироваться"}</button>
          </form>

          <p className={styles.footer}>Уже есть аккаунт? <Link href="/login">Войти</Link></p>
        </section>
      </div>
    </main>
  );
}