"use client";

import { useEffect, useState } from "react";
import styles from "./Section.module.css";

export default function StatusesContent() {
  const [statuses, setStatuses] = useState([]);
  const [name, setName] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadStatuses() {
    try {
      const response = await fetch("/api/statuses");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при загрузке статусов");
        return;
      }
      setStatuses(data.statuses || []);
    } catch (error) {
      setError("Ошибка при загрузке статусов");
    }
  }

  useEffect(() => { loadStatuses(); }, []);

  function resetForm() {
    setName("");
    setEditingId(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const url = editingId ? `/api/statuses/${editingId}` : "/api/statuses";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка при сохранении статуса");
        setLoading(false);
        return;
      }

      resetForm();
      setLoading(false);
      loadStatuses();
    } catch (error) {
      setError("Ошибка при сохранении статуса");
      setLoading(false);
    }
  }

  function handleEdit(status) {
    setName(status.name || "");
    setEditingId(status.id);
    setError("");
  }

  function handleCancelEdit() {
    resetForm();
    setError("");
  }

  async function handleDelete(statusId) {
    const isConfirmed = window.confirm("Удалить этот статус?");
    if (!isConfirmed) {
      return;
    }

    setError("");

    try {
      const response = await fetch(`/api/statuses/${statusId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при удалении статуса");
        return;
      }
      if (editingId === statusId) {
        resetForm();
      }
      await loadStatuses();
    } catch (error) {
      setError("Ошибка при удалении статуса");
    }
  }

  return (
    <div className={styles.stack}>
      <form onSubmit={handleSubmit} className={styles.block}>
        <h2 className={styles.blockTitle}>{editingId ? "Редактировать статус" : "Добавить статус"}</h2>
        <div className={`${styles.formGrid} ${styles.formGridSingle}`}>
          <div className={styles.field}><label className={styles.label}>Название статуса</label><input className={styles.input} type="text" value={name} onChange={(e) => setName(e.target.value)} /></div>
        </div>
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.actions}>
          <button type="submit" disabled={loading}>{loading ? "Сохранение..." : editingId ? "Сохранить изменения" : "Добавить"}</button>
          {editingId && <button className={styles.secondaryButton} type="button" onClick={handleCancelEdit}>Отмена</button>}
        </div>
      </form>

      <div className={styles.block}>
        <h2 className={styles.blockTitle}>Список статусов</h2>
        {statuses.length === 0 ? <p className={styles.empty}>Статусы пока не добавлены</p> : (
          <div className={styles.tableWrap}><table className={styles.table}><thead><tr><th>ID</th><th>Название</th><th>Действия</th></tr></thead><tbody>
            {statuses.map((status) => (
              <tr key={status.id}><td>{status.id}</td><td>{status.name}</td><td><div className={styles.actionsInline}><button className={styles.secondaryButton} type="button" onClick={() => handleEdit(status)}>Редактировать</button><button className={styles.dangerButton} type="button" onClick={() => handleDelete(status.id)}>Удалить</button></div></td></tr>
            ))}
          </tbody></table></div>
        )}
      </div>
    </div>
  );
}