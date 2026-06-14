"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Section.module.css";

export default function ItemsContent() {
  const [items, setItems] = useState([]);
  const [name, setName] = useState("");
  const [type, setType] = useState("PRODUCT");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("newest");

  async function loadItems() {
    try {
      const response = await fetch("/api/items");
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при загрузке позиций");
        return;
      }
      setItems(data.items || []);
    } catch {
      setError("Ошибка при загрузке позиций");
    }
  }

  useEffect(() => {
    async function initialLoad() {
      try {
        const response = await fetch("/api/items");
        const data = await response.json();
        if (!response.ok) {
          setError(data.error || "Ошибка при загрузке позиций");
          return;
        }
        setItems(data.items || []);
      } catch {
        setError("Ошибка при загрузке позиций");
      }
    }

    initialLoad();
  }, []);

  function resetForm() {
    setName("");
    setType("PRODUCT");
    setDescription("");
    setPrice("");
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
      const url = editingId ? `/api/items/${editingId}` : "/api/items";
      const method = editingId ? "PUT" : "POST";
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, type, description, price }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка при сохранении позиции");
        setLoading(false);
        return;
      }

      resetForm();
      setIsModalOpen(false);
      setLoading(false);
      loadItems();
    } catch {
      setError("Ошибка при сохранении позиции");
      setLoading(false);
    }
  }

  function handleEdit(item) {
    setName(item.name || "");
    setType(item.type || "PRODUCT");
    setDescription(item.description || "");
    setPrice(item.price?.toString() || "");
    setEditingId(item.id);
    setError("");
    setIsModalOpen(true);
  }

  async function handleDelete() {
    if (!window.confirm("Удалить позицию? Она будет убрана из всех связанных заказов.")) return;
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`/api/items/${editingId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при удалении позиции");
        setLoading(false);
        return;
      }
      closeModal();
      loadItems();
    } catch {
      setError("Ошибка при удалении позиции");
      setLoading(false);
    }
  }

  function getTypeLabel(itemType) {
    if (itemType === "PRODUCT") return "Товар";
    if (itemType === "SERVICE") return "Услуга";
    return itemType;
  }

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const nextItems = items.filter((item) => {
      const matchesSearch =
        !query ||
        [item.name, item.description]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      const matchesType = typeFilter === "ALL" || item.type === typeFilter;

      return matchesSearch && matchesType;
    });

    nextItems.sort((a, b) => {
      if (sortBy === "name_asc") return (a.name || "").localeCompare(b.name || "", "ru");
      if (sortBy === "price_desc") return Number(b.price || 0) - Number(a.price || 0);
      if (sortBy === "price_asc") return Number(a.price || 0) - Number(b.price || 0);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return nextItems;
  }, [items, search, sortBy, typeFilter]);

  return (
    <div className={styles.stack}>
      <div className={styles.block}>
        <div className={styles.toolbar}>
          <div>
            <h2 className={styles.blockTitle}>Список товаров и услуг</h2>
            <p className={styles.metaText}>Добавил поиск, фильтр по типу и несколько вариантов сортировки.</p>
          </div>
          <div className={styles.toolbarActions}>
            <button type="button" onClick={openCreateModal}>Добавить позицию</button>
          </div>
        </div>

        <div className={styles.filterRow}>
          <div className={styles.filterBox}>
            <label className={styles.label}>Поиск</label>
            <input className={styles.input} type="search" placeholder="Название или описание" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className={styles.filterBox}>
            <label className={styles.label}>Тип</label>
            <select className={styles.select} value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
              <option value="ALL">Все позиции</option>
              <option value="PRODUCT">Товары</option>
              <option value="SERVICE">Услуги</option>
            </select>
          </div>
          <div className={styles.filterBox}>
            <label className={styles.label}>Сортировка</label>
            <select className={styles.select} value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="name_asc">Название А-Я</option>
              <option value="price_desc">Цена по убыванию</option>
              <option value="price_asc">Цена по возрастанию</option>
            </select>
          </div>
        </div>

        {items.length === 0 ? (
          <p className={styles.empty}>Позиции пока не добавлены</p>
        ) : filteredItems.length === 0 ? (
          <p className={styles.empty}>По заданным параметрам ничего не найдено.</p>
        ) : (
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Название</th>
                  <th>Тип</th>
                  <th>Описание</th>
                  <th>Цена</th>
                  <th>Дата создания</th>
                  <th>Действия</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.name}</td>
                    <td><span className={styles.badge}>{getTypeLabel(item.type)}</span></td>
                    <td>{item.description || "-"}</td>
                    <td>{item.price?.toString()}</td>
                    <td>{new Date(item.createdAt).toLocaleString("ru-RU")}</td>
                    <td><button className={styles.secondaryButton} type="button" onClick={() => handleEdit(item)}>Редактировать</button></td>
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
                <h2 className={styles.blockTitle}>{editingId ? "Редактировать позицию" : "Добавить позицию"}</h2>
                {/* <p className={styles.metaText}>Форма открытия и редактирования вынесена во всплывающее окно.</p> */}
              </div>
              <button className={`${styles.secondaryButton} ${styles.modalClose}`} type="button" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label className={styles.label}>Название</label>
                  <input className={styles.input} type="text" value={name} onChange={(event) => setName(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Тип</label>
                  <select className={styles.select} value={type} onChange={(event) => setType(event.target.value)}>
                    <option value="PRODUCT">Товар</option>
                    <option value="SERVICE">Услуга</option>
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldWide}`}>
                  <label className={styles.label}>Описание</label>
                  <textarea className={styles.textarea} value={description} onChange={(event) => setDescription(event.target.value)} />
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Цена</label>
                  <input className={styles.input} type="number" step="0.01" value={price} onChange={(event) => setPrice(event.target.value)} />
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
