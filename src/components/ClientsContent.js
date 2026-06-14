"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Section.module.css";

export default function ClientsContent() {
  const [clients, setClients] = useState([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [comment, setComment] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  async function loadClients() {
    try {
      const response = await fetch("/api/clients");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при загрузке клиентов");
        return;
      }
      setClients(data.clients || []);
    } catch {
      setError("Ошибка при загрузке клиентов");
    }
  }

  useEffect(() => {
    async function initialLoad() {
      try {
        const response = await fetch("/api/clients");
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Ошибка при загрузке клиентов");
          return;
        }
        setClients(data.clients || []);
      } catch {
        setError("Ошибка при загрузке клиентов");
      }
    }

    initialLoad();
  }, []);

  function resetForm() {
    setName("");
    setPhone("");
    setComment("");
    setEditingId(null);
  }

  function openCreateModal() {
    resetForm();
    setError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    resetForm();
    setError("");
    setIsModalOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = editingId ? `/api/clients/${editingId}` : "/api/clients";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone, comment }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка при сохранении клиента");
        setLoading(false);
        return;
      }

      resetForm();
      setIsModalOpen(false);
      setLoading(false);
      loadClients();
    } catch {
      setError("Ошибка при сохранении клиента");
      setLoading(false);
    }
  }

  function handleEdit(client) {
    setName(client.name || "");
    setPhone(client.phone || "");
    setComment(client.comment || "");
    setEditingId(client.id);
    setError("");
    setIsModalOpen(true);
  }

  async function handleDelete() {
    if (!window.confirm("Удалить клиента? Связанные заказы также будут удалены.")) return;
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/clients/${editingId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при удалении клиента");
        setLoading(false);
        return;
      }
      closeModal();
      loadClients();
    } catch {
      setError("Ошибка при удалении клиента");
      setLoading(false);
    }
  }

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();
    const nextClients = clients.filter((client) => {
      const matchesSearch =
        !query ||
        [client.name, client.phone, client.comment]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      return matchesSearch;
    });

    nextClients.sort((a, b) => {
      if (sortBy === "name_asc") return (a.name || "").localeCompare(b.name || "", "ru");
      if (sortBy === "name_desc") return (b.name || "").localeCompare(a.name || "", "ru");
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return nextClients;
  }, [clients, search, sortBy]);

  return (
    <div className={styles.stack}>
      <div className={styles.block}>
        <div className={styles.toolbar}>
          <div>
            <h2 className={styles.blockTitle}>Список клиентов</h2>
            <p className={styles.metaText}>Поиск, фильтры и сортировка доступны прямо над таблицей.</p>
          </div>
          <div className={styles.toolbarActions}>
            <button type="button" onClick={openCreateModal}>Добавить клиента</button>
          </div>
        </div>

        <div className={styles.filterRow}>
          <div className={styles.filterBox}>
            <label className={styles.label}>Поиск</label>
            <input className={styles.input} type="search" placeholder="Имя, телефон или комментарий" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className={styles.filterBox}>
            <label className={styles.label}>Сортировка</label>
            <select className={styles.select} value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="name_asc">Имя А-Я</option>
              <option value="name_desc">Имя Я-А</option>
            </select>
          </div>
        </div>

        {clients.length === 0 ? (
          <p className={styles.empty}>Клиентов пока нет</p>
        ) : filteredClients.length === 0 ? (
          <p className={styles.empty}>По заданным параметрам ничего не найдено.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Имя</th>
                  <th>Телефон</th>
                  <th>Комментарий</th>
                  <th>Дата создания</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td>{client.id}</td>
                    <td>{client.name}</td>
                    <td>{client.phone || "-"}</td>
                    <td>{client.comment || "-"}</td>
                    <td>{new Date(client.createdAt).toLocaleString("ru-RU")}</td>
                    <td><button className={styles.secondaryButton} type="button" onClick={() => handleEdit(client)}>Редактировать</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleWrap}>
                <h2 className={styles.blockTitle}>{editingId ? "Редактировать клиента" : "Добавить клиента"}</h2>
                {/* <p className={styles.metaText}>Форма открывается во всплывающем окне, чтобы список оставался на виду.</p> */}
              </div>
              <button className={`${styles.secondaryButton} ${styles.modalClose}`} type="button" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={`${styles.formGrid} ${styles.formGridSingle}`}>
                <div className={styles.field}>
                  <label className={styles.label}>Имя или наименование</label>
                  <input className={styles.input} type="text" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Телефон</label>
                  <input className={styles.input} type="tel" placeholder="+7 (999) 123-45-67" value={phone} onChange={(event) => setPhone(event.target.value)} />
                </div>
                <div className={`${styles.field} ${styles.fieldWide}`}>
                  <label className={styles.label}>Комментарий</label>
                  <textarea className={styles.textarea} value={comment} onChange={(event) => setComment(event.target.value)} />
                </div>
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.actions}>
                <button type="submit" disabled={loading}>{loading ? "Сохранение..." : editingId ? "Сохранить изменения" : "Добавить"}</button>
                {editingId ? (
                  <button className={styles.dangerButton} type="button" disabled={loading} onClick={handleDelete}>Удалить</button>
                ) : (
                  <button className={styles.secondaryButton} type="button" onClick={closeModal}>Отмена</button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
