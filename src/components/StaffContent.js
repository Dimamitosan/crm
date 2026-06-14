"use client";

import { useEffect, useState } from "react";
import styles from "./Section.module.css";

function getRoleLabel(role) {
  if (role === "ADMIN") return "Администратор";
  if (role === "MANAGER") return "Менеджер";
  if (role === "WORKER") return "Сотрудник";
  return role;
}

export default function StaffContent() {
  const [users, setUsers] = useState([]);
  const [currentUserId, setCurrentUserId] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("MANAGER");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  async function loadUsers() {
    try {
      const response = await fetch("/api/users");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при загрузке сотрудников");
        return;
      }
      setUsers(data.users || []);
      setCurrentUserId(data.currentUserId || null);
    } catch {
      setError("Ошибка при загрузке сотрудников");
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  function resetForm() {
    setName("");
    setEmail("");
    setPassword("");
    setRole("MANAGER");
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
    setLoading(false);
    setIsModalOpen(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const isEditing = Boolean(editingId);
      const response = await fetch(isEditing ? `/api/users/${editingId}` : "/api/users", {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка при сохранении сотрудника");
        setLoading(false);
        return;
      }

      resetForm();
      setLoading(false);
      setIsModalOpen(false);
      await loadUsers();
    } catch {
      setError("Ошибка при сохранении сотрудника");
      setLoading(false);
    }
  }

  function handleEdit(user) {
    setName(user.name || "");
    setEmail(user.email || "");
    setPassword("");
    setRole(user.role || "MANAGER");
    setEditingId(user.id);
    setError("");
    setIsModalOpen(true);
  }

  async function handleDelete(userId) {
    if (!window.confirm("Удалить этого сотрудника?")) return;
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при удалении сотрудника");
        setLoading(false);
        return;
      }
      closeModal();
      await loadUsers();
    } catch {
      setError("Ошибка при удалении сотрудника");
      setLoading(false);
    }
  }

  return (
    <div className={styles.stack}>
      <div className={styles.block}>
        <div className={styles.toolbar}>
          <div>
            <h2 className={styles.blockTitle}>Список сотрудников</h2>
            {/* <p className={styles.metaText}>Добавление и редактирование открываются во всплывающем окне, чтобы список оставался на виду.</p> */}
          </div>
          <div className={styles.toolbarActions}>
            <button type="button" onClick={openCreateModal}>Добавить сотрудника</button>
          </div>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        {users.length === 0 ? (
          <p className={styles.empty}>Сотрудников пока нет</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Имя</th>
                  <th>Email</th>
                  <th>Роль</th>
                  <th>Дата создания</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const canManageRow = user.role !== "ADMIN" && user.id !== currentUserId;
                  return (
                    <tr key={user.id}>
                      <td>{user.id}</td>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td><span className={styles.badge}>{getRoleLabel(user.role)}</span></td>
                      <td>{new Date(user.createdAt).toLocaleString("ru-RU")}</td>
                      <td>
                        {canManageRow ? (
                          <div className={styles.actionsInline}>
                            <button className={styles.secondaryButton} type="button" onClick={() => handleEdit(user)}>Редактировать</button>
                            <button className={styles.dangerButton} type="button" onClick={() => handleDelete(user.id)}>Удалить</button>
                          </div>
                        ) : (
                          <span className={styles.helper}>{user.role === "ADMIN" ? "Основной администратор" : "Текущий пользователь"}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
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
                <h2 className={styles.blockTitle}>{editingId ? "Редактировать сотрудника" : "Добавить сотрудника"}</h2>
                {/* <p className={styles.metaText}>Форма открывается во всплывающем окне и не растягивает страницу сотрудников.</p> */}
              </div>
              <button className={`${styles.secondaryButton} ${styles.modalClose}`} type="button" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label className={styles.label}>Имя</label>
                  <input className={styles.input} type="text" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Email</label>
                  <input className={styles.input} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Пароль{editingId ? " (оставьте пустым, чтобы не менять)" : ""}</label>
                  <input className={styles.input} type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Роль</label>
                  <select className={styles.select} value={role} onChange={(event) => setRole(event.target.value)}>
                    <option value="MANAGER">MANAGER</option>
                    <option value="WORKER">WORKER</option>
                  </select>
                </div>
              </div>

              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.actions}>
                <button type="submit" disabled={loading}>{loading ? "Сохранение..." : editingId ? "Сохранить изменения" : "Добавить"}</button>
                {editingId ? (
                  <button className={styles.dangerButton} type="button" disabled={loading} onClick={() => handleDelete(editingId)}>Удалить</button>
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
