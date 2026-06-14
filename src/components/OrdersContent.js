"use client";

import { useEffect, useMemo, useState } from "react";
import styles from "./Section.module.css";

export default function OrdersContent() {
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [items, setItems] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [clientId, setClientId] = useState("");
  const [statusId, setStatusId] = useState("");
  const [comment, setComment] = useState("");
  const [selectedItems, setSelectedItems] = useState([{ itemId: "", quantity: 1 }]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadData() {
    try {
      setError("");
      const [ordersRes, clientsRes, itemsRes, statusesRes] = await Promise.all([
        fetch("/api/orders"),
        fetch("/api/clients"),
        fetch("/api/items"),
        fetch("/api/statuses"),
      ]);

      const ordersData = await ordersRes.json();
      const clientsData = await clientsRes.json();
      const itemsData = await itemsRes.json();
      const statusesData = await statusesRes.json();

      if (!ordersRes.ok) {
        setError(ordersData.error || "Ошибка при загрузке заказов");
        return;
      }
      if (!clientsRes.ok) {
        setError(clientsData.error || "Ошибка при загрузке клиентов");
        return;
      }
      if (!itemsRes.ok) {
        setError(itemsData.error || "Ошибка при загрузке позиций");
        return;
      }
      if (!statusesRes.ok) {
        setError(statusesData.error || "Ошибка при загрузке статусов");
        return;
      }

      setOrders(ordersData.orders || []);
      setClients(clientsData.clients || []);
      setItems(itemsData.items || []);
      setStatuses(statusesData.statuses || []);
      if (statusesData.statuses?.length > 0 && !statusId) {
        setStatusId(String(statusesData.statuses[0].id));
      }
    } catch {
      setError("Ошибка при загрузке данных");
    }
  }

  useEffect(() => {
    async function initialLoad() {
      try {
        const [ordersRes, clientsRes, itemsRes, statusesRes] = await Promise.all([
          fetch("/api/orders"),
          fetch("/api/clients"),
          fetch("/api/items"),
          fetch("/api/statuses"),
        ]);

        const ordersData = await ordersRes.json();
        const clientsData = await clientsRes.json();
        const itemsData = await itemsRes.json();
        const statusesData = await statusesRes.json();

        if (!ordersRes.ok) {
          setError(ordersData.error || "Ошибка при загрузке заказов");
          return;
        }
        if (!clientsRes.ok) {
          setError(clientsData.error || "Ошибка при загрузке клиентов");
          return;
        }
        if (!itemsRes.ok) {
          setError(itemsData.error || "Ошибка при загрузке позиций");
          return;
        }
        if (!statusesRes.ok) {
          setError(statusesData.error || "Ошибка при загрузке статусов");
          return;
        }

        setOrders(ordersData.orders || []);
        setClients(clientsData.clients || []);
        setItems(itemsData.items || []);
        setStatuses(statusesData.statuses || []);
        if (statusesData.statuses?.length > 0) {
          setStatusId((current) => current || String(statusesData.statuses[0].id));
        }
      } catch {
        setError("Ошибка при загрузке данных");
      }
    }

    initialLoad();
  }, []);

  function resetForm() {
    setClientId("");
    setComment("");
    setSelectedItems([{ itemId: "", quantity: 1 }]);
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

  function handleItemChange(index, field, value) {
    const updated = [...selectedItems];
    updated[index][field] = value;
    setSelectedItems(updated);
  }

  function addItemRow() {
    setSelectedItems([...selectedItems, { itemId: "", quantity: 1 }]);
  }

  function removeItemRow(index) {
    const updated = selectedItems.filter((_, itemIndex) => itemIndex !== index);
    setSelectedItems(updated.length ? updated : [{ itemId: "", quantity: 1 }]);
  }

  function calculatePreviewTotal() {
    let total = 0;
    for (const row of selectedItems) {
      const item = items.find((entry) => String(entry.id) === String(row.itemId));
      const quantity = Number(row.quantity);
      if (item && quantity > 0) {
        total += Number(item.price) * quantity;
      }
    }
    return total;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientId, statusId, comment, items: selectedItems }),
      });
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Ошибка при создании заказа");
        setLoading(false);
        return;
      }

      resetForm();
      setIsModalOpen(false);
      setLoading(false);
      loadData();
    } catch {
      setError("Ошибка при создании заказа");
      setLoading(false);
    }
  }

  async function handleStatusChange(orderId, newStatusId) {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ statusId: newStatusId }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Ошибка при изменении статуса");
        return;
      }
      loadData();
    } catch {
      setError("Ошибка при изменении статуса");
    }
  }

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    const nextOrders = orders.filter((order) => {
      const matchesStatus = !statusFilter || String(order.statusId) === String(statusFilter);
      const searchValues = [
        String(order.storeOrderNumber),
        order.client?.name,
        order.comment,
        order.user?.name,
        ...(order.orderItems || []).map((orderItem) => orderItem.item?.name),
      ]
        .filter(Boolean)
        .map((value) => value.toLowerCase());
      const matchesSearch = !query || searchValues.some((value) => value.includes(query));

      return matchesStatus && matchesSearch;
    });

    nextOrders.sort((a, b) => {
      if (sortBy === "amount_desc") return Number(b.totalAmount || 0) - Number(a.totalAmount || 0);
      if (sortBy === "amount_asc") return Number(a.totalAmount || 0) - Number(b.totalAmount || 0);
      if (sortBy === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    return nextOrders;
  }, [orders, search, sortBy, statusFilter]);

  return (
    <div className={styles.stack}>
      <div className={styles.block}>
        <div className={styles.toolbar}>
          <div>
            <h2 className={styles.blockTitle}>Список заказов</h2>
            <p className={styles.metaText}>Поиск и отбор работают по клиенту, статусу, сумме, комментарию и позициям заказа.</p>
          </div>
          <div className={styles.toolbarActions}>
            <button type="button" onClick={openCreateModal}>Создать заказ</button>
          </div>
        </div>

        <div className={styles.filterRow}>
          <div className={styles.filterBox}>
            <label className={styles.label}>Поиск</label>
            <input className={styles.input} type="search" placeholder="ID, клиент, позиция или комментарий" value={search} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className={styles.filterBox}>
            <label className={styles.label}>Фильтр по статусу</label>
            <select className={styles.select} value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">Все статусы</option>
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>{status.name}</option>
              ))}
            </select>
          </div>
          <div className={styles.filterBox}>
            <label className={styles.label}>Сортировка</label>
            <select className={styles.select} value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Сначала новые</option>
              <option value="oldest">Сначала старые</option>
              <option value="amount_desc">Сумма по убыванию</option>
              <option value="amount_asc">Сумма по возрастанию</option>
            </select>
          </div>
        </div>

        {orders.length === 0 ? (
          <p className={styles.empty}>Заказов пока нет</p>
        ) : filteredOrders.length === 0 ? (
          <p className={styles.empty}>Подходящие заказы не найдены.</p>
        ) : (
          <div className={styles.orderGrid}>
            {filteredOrders.map((order) => (
              <div key={order.id} className={styles.block}>
                <div className={styles.orderTop}>
                  <div className={styles.orderMeta}>
                    <h3 className={styles.orderTitle}>Заказ #{order.storeOrderNumber}</h3>
                    <p>Клиент: <strong>{order.client?.name}</strong></p>
                    <p>Создал: <strong>{order.user?.name}</strong></p>
                    <p>Сумма: <strong>{Number(order.totalAmount).toFixed(2)}</strong></p>
                    <p>Комментарий: {order.comment || "-"}</p>
                  </div>
                  <div className={styles.orderStatusBox}>
                    <label className={styles.label}>Статус</label>
                    <select className={styles.select} value={order.statusId} onChange={(event) => handleStatusChange(order.id, event.target.value)}>
                      {statuses.map((status) => (
                        <option key={status.id} value={status.id}>{status.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className={styles.orderMeta}>
                  <strong>Состав заказа:</strong>
                  <ul className={styles.orderItemsList}>
                    {order.orderItems.map((orderItem) => (
                      <li key={orderItem.id}>
                        {orderItem.item?.name} - {orderItem.quantity} шт. x {Number(orderItem.price).toFixed(2)} = {Number(orderItem.amount).toFixed(2)}
                      </li>
                    ))}
                  </ul>
                </div>

                <p className={styles.helper}>Дата: {new Date(order.createdAt).toLocaleString("ru-RU")}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(event) => event.stopPropagation()}>
            <div className={styles.modalHeader}>
              <div className={styles.modalTitleWrap}>
                <h2 className={styles.blockTitle}>Создать заказ</h2>
                {/* <p className={styles.metaText}>Форма заказа открывается в модальном окне и не уводит со страницы списка.</p> */}
              </div>
              <button className={`${styles.secondaryButton} ${styles.modalClose}`} type="button" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className={styles.formGrid}>
                <div className={styles.field}>
                  <label className={styles.label}>Клиент</label>
                  <select className={styles.select} value={clientId} onChange={(event) => setClientId(event.target.value)}>
                    <option value="">Выберите клиента</option>
                    {clients.map((client) => (
                      <option key={client.id} value={client.id}>{client.name}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.field}>
                  <label className={styles.label}>Статус</label>
                  <select className={styles.select} value={statusId} onChange={(event) => setStatusId(event.target.value)}>
                    <option value="">Выберите статус</option>
                    {statuses.map((status) => (
                      <option key={status.id} value={status.id}>{status.name}</option>
                    ))}
                  </select>
                </div>
                <div className={`${styles.field} ${styles.fieldWide}`}>
                  <label className={styles.label}>Комментарий</label>
                  <textarea className={styles.textarea} value={comment} onChange={(event) => setComment(event.target.value)} />
                </div>
              </div>

              <div className={`${styles.block} ${styles.blockMuted}`}>
                <h3 className={styles.blockTitle}>Позиции заказа</h3>
                <div className={styles.itemRows}>
                  {selectedItems.map((row, index) => (
                    <div key={index} className={styles.itemRow}>
                      <select className={styles.select} value={row.itemId} onChange={(event) => handleItemChange(index, "itemId", event.target.value)}>
                        <option value="">Выберите позицию</option>
                        {items.map((item) => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({item.price?.toString()})
                          </option>
                        ))}
                      </select>
                      <input className={styles.input} type="number" min="1" value={row.quantity} onChange={(event) => handleItemChange(index, "quantity", event.target.value)} />
                      <button className={styles.secondaryButton} type="button" onClick={() => removeItemRow(index)}>Удалить</button>
                    </div>
                  ))}
                </div>
                <div className={styles.actions}>
                  <button className={styles.secondaryButton} type="button" onClick={addItemRow}>Добавить позицию</button>
                </div>
              </div>

              <p className={styles.summary}>Предварительная сумма: <strong>{calculatePreviewTotal().toFixed(2)}</strong></p>
              {error && <p className={styles.error}>{error}</p>}

              <div className={styles.actions}>
                <button type="submit" disabled={loading}>{loading ? "Сохранение..." : "Создать заказ"}</button>
                <button className={styles.secondaryButton} type="button" onClick={closeModal}>Отмена</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
