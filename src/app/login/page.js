"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../auth.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка входа");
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
          <div><span className={styles.heroBadge}>Авторизация</span></div>
          <div>
            <h1 className={styles.heroTitle}>Управляйте бизнесом из одного окна</h1>
            <p className={styles.heroText}>
              Войдите в систему, чтобы работать с заказами, клиентами, товарами и сотрудниками вашего магазина.
            </p>
          </div>
          <ul className={styles.heroList}>
            <li>Контроль заказов и их статусов</li>
            <li>Работа с клиентской базой</li>
            <li>Единое пространство для команды</li>
          </ul>
        </section> */}

        <section className={styles.panel}>
          <div className={styles.head}>
            <h2 className={styles.title}>Вход</h2>
            <p className={styles.subtitle}>Введите email и пароль, чтобы открыть рабочую панель.</p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input className={styles.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Пароль</label>
              <input className={styles.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>

            {error && <p className={styles.error}>{error}</p>}
            <button className={styles.submit} type="submit" disabled={loading}>{loading ? "Входим..." : "Войти"}</button>
          </form>

          <p className={styles.footer}>Нет аккаунта? <Link href="/register">Зарегистрироваться</Link></p>
        </section>
      </div>
    </main>
  );
}