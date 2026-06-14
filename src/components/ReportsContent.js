"use client";

import { useState, useEffect } from "react";
import sectionStyles from "./Section.module.css";
import styles from "./ReportsContent.module.css";

const COLORS = [
  "#2f6fed",
  "#33b59b",
  "#f59e0b",
  "#8b5cf6",
  "#ef4444",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

function formatMoney(value) {
  return new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 0,
  }).format(value);
}

function StatCard({ label, value }) {
  return (
    <div className={styles.statCard}>
      <p className={styles.statLabel}>{label}</p>
      <p className={styles.statValue}>{value}</p>
    </div>
  );
}

// Donut pie chart rendered with SVG
function PieChart({ data }) {
  const total = data.reduce((s, d) => s + d.count, 0);

  if (total === 0) {
    return <p className={styles.emptyChart}>Нет данных о заказах</p>;
  }

  const cx = 110;
  const cy = 110;
  const r = 88;
  const ir = 52;

  // Build slices
  let startAngle = -Math.PI / 2;
  const slices = data.map((d, i) => {
    const fraction = d.count / total;
    const sweep = fraction * 2 * Math.PI;
    const endAngle = startAngle + sweep;
    const slice = {
      ...d,
      color: COLORS[i % COLORS.length],
      startAngle,
      endAngle,
      fraction,
    };
    startAngle = endAngle;
    return slice;
  });

  function arcPath(sa, ea) {
    // Handle full circle edge case (single slice)
    if (Math.abs(ea - sa) >= 2 * Math.PI - 0.001) {
      return [
        `M ${cx} ${cy - r}`,
        `A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}`,
        `Z`,
        `M ${cx} ${cy - ir}`,
        `A ${ir} ${ir} 0 1 0 ${cx - 0.01} ${cy - ir}`,
        `Z`,
      ].join(" ");
    }
    const x1 = cx + r * Math.cos(sa);
    const y1 = cy + r * Math.sin(sa);
    const x2 = cx + r * Math.cos(ea);
    const y2 = cy + r * Math.sin(ea);
    const ix1 = cx + ir * Math.cos(sa);
    const iy1 = cy + ir * Math.sin(sa);
    const ix2 = cx + ir * Math.cos(ea);
    const iy2 = cy + ir * Math.sin(ea);
    const large = ea - sa > Math.PI ? 1 : 0;
    return [
      `M ${x1} ${y1}`,
      `A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`,
      `L ${ix2} ${iy2}`,
      `A ${ir} ${ir} 0 ${large} 0 ${ix1} ${iy1}`,
      `Z`,
    ].join(" ");
  }

  return (
    <div className={styles.pieWrap}>
      <svg viewBox="0 0 220 220" width="220" height="220">
        {slices.map((s, i) => (
          <path key={i} d={arcPath(s.startAngle, s.endAngle)} fill={s.color} />
        ))}
        <text
          x={cx}
          y={cy - 10}
          textAnchor="middle"
          fontSize="30"
          fontWeight="700"
          fill="var(--text)"
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          fontSize="13"
          fill="var(--text-muted)"
        >
          заказов
        </text>
      </svg>

      <div className={styles.legend}>
        {slices.map((s, i) => (
          <div key={i} className={styles.legendItem}>
            <span
              className={styles.legendDot}
              style={{ backgroundColor: s.color }}
            />
            <span className={styles.legendLabel}>{s.statusName}</span>
            <span className={styles.legendMeta}>
              {s.count} ({Math.round(s.fraction * 100)}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// Bar chart for monthly revenue
function BarChart({ data }) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  // Nice round scale ceiling
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxRevenue)));
  const scaleCeil = Math.ceil(maxRevenue / magnitude) * magnitude;

  const TICKS = 5;
  const tickStep = scaleCeil / TICKS;

  const paddingLeft = 72;
  const paddingRight = 16;
  const paddingTop = 16;
  const paddingBottom = 44;
  const chartH = 220;
  const chartW = 560;
  const plotH = chartH - paddingTop - paddingBottom;
  const plotW = chartW - paddingLeft - paddingRight;

  const barCount = data.length;
  const barW = Math.floor((plotW / barCount) * 0.55);
  const barGap = plotW / barCount;

  function yPos(value) {
    return paddingTop + plotH - (value / scaleCeil) * plotH;
  }

  function shortMoney(v) {
    if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(1)}М`;
    if (v >= 1_000) return `${Math.round(v / 1_000)}К`;
    return String(Math.round(v));
  }

  const hasAnyRevenue = data.some((d) => d.revenue > 0);

  return (
    <div className={styles.barChartWrap}>
      {!hasAnyRevenue ? (
        <p className={styles.emptyChart}>Нет данных о выручке за этот период</p>
      ) : (
        <svg
          className={styles.barSvg}
          viewBox={`0 0 ${chartW} ${chartH}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Grid lines + y-axis labels */}
          {Array.from({ length: TICKS + 1 }, (_, i) => {
            const value = tickStep * i;
            const y = yPos(value);
            return (
              <g key={i}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={chartW - paddingRight}
                  y2={y}
                  stroke="var(--border)"
                  strokeWidth="1"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="11"
                  fill="var(--text-muted)"
                >
                  {shortMoney(value)}
                </text>
              </g>
            );
          })}

          {/* Bars */}
          {data.map((d, i) => {
            const barH = (d.revenue / scaleCeil) * plotH;
            const x = paddingLeft + i * barGap + (barGap - barW) / 2;
            const y = paddingTop + plotH - barH;

            return (
              <g key={i}>
                {d.revenue > 0 && (
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="6"
                    fill="#2f6fed"
                    opacity="0.85"
                  >
                    <title>
                      {d.label}: {formatMoney(d.revenue)} · {d.ordersCount} заказ(ов)
                    </title>
                  </rect>
                )}
                {/* x-axis label */}
                <text
                  x={x + barW / 2}
                  y={chartH - paddingBottom + 16}
                  textAnchor="middle"
                  fontSize="11"
                  fill="var(--text-muted)"
                >
                  {d.label}
                </text>
                {/* revenue label on top of bar */}
                {d.revenue > 0 && barH > 20 && (
                  <text
                    x={x + barW / 2}
                    y={y - 5}
                    textAnchor="middle"
                    fontSize="10"
                    fill="var(--primary-dark)"
                    fontWeight="600"
                  >
                    {shortMoney(d.revenue)}
                  </text>
                )}
              </g>
            );
          })}

          {/* x-axis baseline */}
          <line
            x1={paddingLeft}
            y1={paddingTop + plotH}
            x2={chartW - paddingRight}
            y2={paddingTop + plotH}
            stroke="var(--border-strong)"
            strokeWidth="1"
          />
        </svg>
      )}
    </div>
  );
}

export default function ReportsContent() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/reports")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError("Не удалось загрузить данные отчётов"))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className={sectionStyles.metaText}>Загрузка данных...</p>;
  }
  if (error) {
    return <p className={sectionStyles.error}>{error}</p>;
  }
  if (!data) return null;

  const { statusCounts, monthlyRevenue, summary } = data;

  return (
    <div className={styles.reportStack}>
      {/* Summary cards */}
      <div className={styles.statsGrid}>
        <StatCard label="Выручка (завершённые)" value={formatMoney(summary.totalRevenue)} />
        <StatCard label="Всего заказов" value={summary.totalOrders} />
        <StatCard label="Средний чек (завершённые)" value={formatMoney(summary.avgOrderValue)} />
      </div>

      {/* Charts */}
      <div className={styles.chartsRow}>
        <div className={sectionStyles.block}>
          <h2 className={sectionStyles.blockTitle}>Заказы по статусу</h2>
          <PieChart data={statusCounts} />
        </div>

        <div className={sectionStyles.block}>
          <h2 className={sectionStyles.blockTitle}>Выручка по месяцам</h2>
          <p className={sectionStyles.metaText} style={{ marginBottom: 16 }}>
            Учитываются только завершённые заказы
          </p>
          <BarChart data={monthlyRevenue} />
        </div>
      </div>
    </div>
  );
}
