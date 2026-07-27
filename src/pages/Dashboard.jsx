import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import { useNotification } from "../context/NotificationContext";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import { CategoryIcon } from "../lib/categoryIcons";
import {
  getDisplayCurrency,
  getCurrencySymbol,
  CURRENCY_KEY,
} from "../lib/currency";
import { checkAndProcessRecurring } from "../services/recurringService";
import {
  Calendar,
  Search,
  Download,
  ChevronLeft,
  ChevronRight,
  Plus,
  Loader2,
  Trash2,
  Pencil,
  Check,
  X,
  Wallet,
  TrendingUp,
  TrendingDown,
  CircleHelp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { Link } from "react-router-dom";

const DEFAULT_COLORS = [
  "#0f766e",
  "#0d9488",
  "#b91c4a",
  "#b45309",
  "#4f46e5",
  "#a21caf",
];

const TABS = [
  { id: "resumen", label: "Resumen" },
  { id: "ingresos", label: "Ingresos" },
  { id: "gastos", label: "Gastos" },
];

const MONTH_SHORT = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function shiftMonth(date, offset) {
  const d = new Date(date);
  d.setMonth(d.getMonth() + offset);
  return d;
}

function fmtCompact(n) {
  return n.toLocaleString(undefined, {
    notation: "compact",
    maximumFractionDigits: 1,
  });
}

function Delta({ value, goodWhenUp = true }) {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return (
      <span className="text-[11px] text-volu-muted">vs mes anterior</span>
    );
  }
  const up = value >= 0;
  const favorable = goodWhenUp ? up : !up;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${favorable ? "text-volu-emerald" : "text-volu-rose"}`}
    >
      <Icon className="w-3 h-3" />
      {up ? "+" : ""}
      {value.toFixed(1)}% vs mes ant.
    </span>
  );
}

function Hint({ text }) {
  return (
    <span className="relative inline-flex group/hint align-middle ml-1.5">
      <button
        type="button"
        className="text-volu-muted/70 hover:text-volu-emerald transition p-0.5 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-volu-emerald/40"
        aria-label={text}
      >
        <CircleHelp className="w-3.5 h-3.5" />
      </button>
      <span
        role="tooltip"
        className="pointer-events-none absolute left-0 top-full mt-1.5 z-30 w-56 sm:w-64 rounded-xl bg-volu-ink text-volu-paper text-[11px] leading-relaxed px-3 py-2.5 opacity-0 translate-y-1 group-hover/hint:opacity-100 group-hover/hint:translate-y-0 group-focus-within/hint:opacity-100 group-focus-within/hint:translate-y-0 transition shadow-[var(--volu-shadow)]"
      >
        {text}
      </span>
    </span>
  );
}

function SectionTitle({ children, hint }) {
  return (
    <div className="shrink-0 mb-1">
      <h3 className="font-display text-lg font-semibold inline-flex items-center flex-wrap">
        {children}
        {hint && <Hint text={hint} />}
      </h3>
    </div>
  );
}

const Dashboard = () => {
  const notify = useNotification();
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [budgetStatus, setBudgetStatus] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userName, setUserName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("resumen");
  const [confirmState, setConfirmState] = useState({ show: false, id: null });
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");
  const [displayCurrency, setDisplayCurrency] = useState(getDisplayCurrency());
  const [exchangeRate, setExchangeRate] = useState(1);
  const [editingTx, setEditingTx] = useState(null);
  const [editForm, setEditForm] = useState({
    amount: "",
    description: "",
    date: "",
    category_id: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);

  const currentMonthStr = monthKey(currentDate);
  const prevMonthStr = monthKey(shiftMonth(currentDate, -1));
  const bootstrappedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      await initializeFinance({ runRecurring: true });
      if (!cancelled) {
        detectUserLocation();
        fetchRates();
        bootstrappedRef.current = true;
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!bootstrappedRef.current) return;
    const monthTxs = transactions.filter((t) =>
      t.date.startsWith(monthKey(currentDate)),
    );
    fetchBudgetStatus(monthTxs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentDate, transactions]);

  useEffect(() => {
    if (!bootstrappedRef.current) return;
    fetchRates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [displayCurrency]);

  useEffect(() => {
    const onSettings = () => {
      setDisplayCurrency(getDisplayCurrency());
      initializeFinance({ runRecurring: false });
    };
    window.addEventListener("volu-settings-updated", onSettings);
    return () => window.removeEventListener("volu-settings-updated", onSettings);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const detectUserLocation = async () => {
    const saved = localStorage.getItem(CURRENCY_KEY);
    if (!saved || saved === "USD") {
      try {
        const res = await fetch("https://ipapi.co/currency/");
        const currency = await res.text();
        if (currency && currency.length === 3) {
          localStorage.setItem(CURRENCY_KEY, currency);
          setDisplayCurrency(currency);
        }
      } catch {
        /* ignore */
      }
    }
  };

  const fetchRates = async () => {
    if (displayCurrency === "COP") {
      setExchangeRate(1);
      return;
    }
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/COP`);
      const data = await res.json();
      if (data?.rates?.[displayCurrency]) {
        setExchangeRate(data.rates[displayCurrency]);
      }
    } catch {
      /* ignore */
    }
  };

  const handleSettingsUpdate = () => {
    notify.success("Actualizado");
    setDisplayCurrency(getDisplayCurrency());
    initializeFinance({ runRecurring: false });
  };

  const convert = (amount) => amount * exchangeRate;
  const symbol = getCurrencySymbol(displayCurrency);

  const fetchBudgetStatus = async (monthTxs) => {
    const { data: buds } = await supabase
      .from("budgets")
      .select(`*, categories(name, icon, color)`);

    if (!buds?.length) {
      setBudgetStatus([]);
      return;
    }

    const spendMap = {};
    monthTxs
      .filter((t) => t.categories?.type === "expense")
      .forEach((t) => {
        spendMap[t.category_id] =
          (spendMap[t.category_id] || 0) + parseFloat(t.amount);
      });

    const status = buds.map((b) => {
      const spent = spendMap[b.category_id] || 0;
      const limit = parseFloat(b.amount_limit) || 0;
      const pct = limit > 0 ? (spent / limit) * 100 : 0;
      let level = "ok";
      if (pct >= 100) level = "over";
      else if (pct >= 80) level = "warn";
      return {
        id: b.id,
        name: b.categories?.name || "Categoría",
        spent,
        limit,
        pct,
        level,
      };
    });

    status.sort((a, b) => b.pct - a.pct);
    setBudgetStatus(status);
  };

  const initializeFinance = async ({ runRecurring = false } = {}) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const metaName =
          user.user_metadata?.display_name || user.user_metadata?.full_name;
        setUserName(metaName || user.email.split("@")[0]);

        if (runRecurring) {
          const recurring = await checkAndProcessRecurring();
          if (recurring.processed > 0) {
            notify.info(
              `${recurring.processed} movimiento(s) recurrente(s) registrados`,
            );
          }
        }

        const { data: cats } = await supabase.from("categories").select("*");
        setCategories(cats || []);
        await fetchTransactions();
      }
    } catch {
      notify.error("Error cargando datos");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateName = async () => {
    if (!tempName.trim()) return setIsEditingName(false);
    await supabase.auth.updateUser({
      data: { full_name: tempName, display_name: tempName },
    });
    setUserName(tempName);
    setIsEditingName(false);
  };

  const fetchTransactions = async () => {
    const { data, error } = await supabase
      .from("transactions")
      .select(`*, categories (name, type, icon, color)`)
      .order("date", { ascending: false })
      .limit(1000);

    if (error) return;

    const all = data || [];
    setTransactions(all);
    await fetchBudgetStatus(
      all.filter((t) => t.date.startsWith(monthKey(currentDate))),
    );
  };

  const monthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(currentMonthStr)),
    [transactions, currentMonthStr],
  );

  const prevMonthTransactions = useMemo(
    () => transactions.filter((t) => t.date.startsWith(prevMonthStr)),
    [transactions, prevMonthStr],
  );

  const sumByType = (txs, type) =>
    txs
      .filter((t) => t.categories?.type === type)
      .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  const monthlyIncome = sumByType(monthTransactions, "income");
  const monthlyExpense = sumByType(monthTransactions, "expense");
  const monthlyBalance = monthlyIncome - monthlyExpense;
  const prevIncome = sumByType(prevMonthTransactions, "income");
  const prevExpense = sumByType(prevMonthTransactions, "expense");
  const prevBalance = prevIncome - prevExpense;

  const pctChange = (curr, prev) => {
    if (!prev && !curr) return null;
    if (!prev) return 100;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const savingsPct =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
      : null;

  // Last 12 months income vs expense — fills the chart like Figma
  const yearTrend = useMemo(() => {
    const end = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    return Array.from({ length: 12 }, (_, i) => {
      const d = new Date(end.getFullYear(), end.getMonth() - (11 - i), 1);
      const key = monthKey(d);
      const txs = transactions.filter((t) => t.date.startsWith(key));
      return {
        month: MONTH_SHORT[d.getMonth()],
        ingresos: convert(sumByType(txs, "income")),
        gastos: convert(sumByType(txs, "expense")),
      };
    });
  }, [transactions, currentDate, exchangeRate]);

  const expenseByCat = monthTransactions
    .filter((t) => t.categories?.type === "expense")
    .reduce((acc, t) => {
      const name = t.categories?.name || "Otros";
      acc[name] = (acc[name] || 0) + parseFloat(t.amount);
      return acc;
    }, {});

  const pieData = Object.keys(expenseByCat)
    .map((name) => ({
      name,
      value: convert(expenseByCat[name]),
    }))
    .sort((a, b) => b.value - a.value);

  const pieTotal = pieData.reduce((a, b) => a + b.value, 0) || 1;

  // Quarterly net margin % for current year (or last 4 quarters)
  const quarterBars = useMemo(() => {
    const year = currentDate.getFullYear();
    return [1, 2, 3, 4].map((q) => {
      const startM = (q - 1) * 3;
      let income = 0;
      let expense = 0;
      for (let m = startM; m < startM + 3; m++) {
        const key = `${year}-${String(m + 1).padStart(2, "0")}`;
        const txs = transactions.filter((t) => t.date.startsWith(key));
        income += sumByType(txs, "income");
        expense += sumByType(txs, "expense");
      }
      const margin = income > 0 ? ((income - expense) / income) * 100 : 0;
      return { q: `Q${q}`, margen: Math.round(margin) };
    });
  }, [transactions, currentDate]);

  const changeMonth = (offset) => setCurrentDate(shiftMonth(currentDate, offset));

  const monthTitle = currentDate.toLocaleString("es-ES", {
    month: "long",
    year: "numeric",
  });

  const requestDelete = (id) => setConfirmState({ show: true, id });

  const executeDelete = async () => {
    await supabase.from("transactions").delete().eq("id", confirmState.id);
    const newT = transactions.filter((t) => t.id !== confirmState.id);
    setTransactions(newT);
    setConfirmState({ show: false, id: null });
    notify.success("Eliminado");
    fetchBudgetStatus(newT.filter((t) => t.date.startsWith(currentMonthStr)));
  };

  const openEdit = (t) => {
    setEditingTx(t);
    setEditForm({
      amount: String(t.amount),
      description: t.description || "",
      date: t.date,
      category_id: t.category_id,
    });
  };

  const saveEdit = async () => {
    if (!editForm.amount || !editForm.category_id) {
      return notify.error("Monto y categoría requeridos");
    }
    setSavingEdit(true);
    try {
      const { error } = await supabase
        .from("transactions")
        .update({
          amount: parseFloat(editForm.amount),
          description: editForm.description,
          date: editForm.date,
          category_id: editForm.category_id,
        })
        .eq("id", editingTx.id);
      if (error) throw error;
      notify.success("Movimiento actualizado");
      setEditingTx(null);
      await fetchTransactions();
    } catch {
      notify.error("No se pudo actualizar");
    } finally {
      setSavingEdit(false);
    }
  };

  const exportCsv = () => {
    const rows = [
      ["fecha", "descripcion", "categoria", "tipo", "monto"],
      ...monthTransactions.map((t) => [
        t.date,
        `"${(t.description || "").replace(/"/g, '""')}"`,
        t.categories?.name || "",
        t.categories?.type || "",
        t.amount,
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `volu-${currentMonthStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success("CSV exportado");
  };

  const listToRender = monthTransactions.filter((t) => {
    if (activeTab === "ingresos" && t.categories?.type !== "income")
      return false;
    if (activeTab === "gastos" && t.categories?.type !== "expense") return false;
    const q = searchTerm.toLowerCase();
    if (!q) return true;
    return (
      (t.description || "").toLowerCase().includes(q) ||
      (t.categories?.name || "").toLowerCase().includes(q)
    );
  });

  const focusBudget = budgetStatus[0] || null;

  const kpis = [
    {
      label: "Ingresos",
      value: `${symbol}${fmtCompact(convert(monthlyIncome))}`,
      delta: pctChange(monthlyIncome, prevIncome),
      accent: "text-volu-emerald",
      hint: "Suma de todos los movimientos marcados como ingreso en el mes seleccionado.",
    },
    {
      label: "Gastos",
      value: `${symbol}${fmtCompact(convert(monthlyExpense))}`,
      delta: pctChange(monthlyExpense, prevExpense),
      accent: "text-volu-rose",
      goodWhenUp: false,
      hint: "Suma de todos los movimientos marcados como gasto en el mes seleccionado.",
    },
    {
      label: "Balance",
      value: `${symbol}${fmtCompact(convert(monthlyBalance))}`,
      delta: pctChange(monthlyBalance, prevBalance),
      hint: "Ingresos menos gastos del mes. Si es positivo, ese mes sobró dinero.",
    },
    {
      label: focusBudget ? "Presupuesto" : "Ahorro",
      value: focusBudget
        ? `${Math.round(focusBudget.pct)}%`
        : savingsPct !== null
          ? `${savingsPct}%`
          : "—",
      delta: null,
      sub: focusBudget ? focusBudget.name : "del ingreso del mes",
      hint: focusBudget
        ? `Porcentaje usado del límite “${focusBudget.name}”: gasto ÷ tope × 100. Muestra la categoría con mayor uso.`
        : "Porcentaje del ingreso que no se gastó: (ingresos − gastos) ÷ ingresos × 100.",
    },
  ];

  const card =
    "bg-volu-surface border border-volu-border rounded-2xl flex flex-col min-h-0 overflow-hidden";

  return (
    <PageShell
      wide
      userName={userName}
      onSettingsUpdate={handleSettingsUpdate}
      className="!max-w-none"
    >
      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar?"
        message="Se borrará permanentemente."
      />

      {loading ? (
        <div className="flex flex-1 items-center justify-center text-volu-muted">
          <Loader2 className="w-10 h-10 animate-spin text-volu-emerald" />
        </div>
      ) : (
        <div className="flex flex-col gap-5 md:gap-6 pb-4 w-full">
          {/* Top bar */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    type="text"
                    className="bg-volu-surface border border-volu-border rounded-lg px-3 py-1.5 text-xl font-display font-semibold outline-none focus:border-volu-emerald max-w-[180px]"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleUpdateName()}
                  />
                  <button
                    onClick={handleUpdateName}
                    className="p-2 bg-volu-emerald rounded-lg text-white"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setTempName(userName);
                    setIsEditingName(true);
                  }}
                  className="font-display text-2xl font-semibold capitalize truncate hover:opacity-80 text-left"
                >
                  {userName}
                </button>
              )}
              <div className="flex gap-1 p-1 bg-volu-surface border border-volu-border rounded-xl w-fit">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition ${
                      activeTab === tab.id
                        ? "bg-volu-emerald text-white"
                        : "text-volu-muted hover:text-volu-ink"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center bg-volu-surface border border-volu-border rounded-xl p-1">
                <button
                  onClick={() => changeMonth(-1)}
                  className="p-2 text-volu-muted hover:bg-volu-emerald-soft rounded-lg"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-3 font-mono text-xs capitalize min-w-[120px] text-center flex items-center justify-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-volu-muted" />
                  {monthTitle}
                </span>
                <button
                  onClick={() => changeMonth(1)}
                  className="p-2 text-volu-muted hover:bg-volu-emerald-soft rounded-lg"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event("volu-open-settings"))
                }
                className="px-3 py-2 rounded-xl bg-volu-surface border border-volu-border text-xs font-bold text-volu-emerald flex items-center gap-1.5"
              >
                <Wallet className="w-3.5 h-3.5" />
                {displayCurrency}
              </button>
              <Button size="sm" variant="secondary" onClick={exportCsv}>
                <Download className="w-3.5 h-3.5" /> CSV
              </Button>
            </div>
          </div>

          {/* KPI row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="bg-volu-surface border border-volu-border rounded-2xl px-5 py-5"
              >
                <p className="text-xs font-semibold text-volu-muted mb-3 inline-flex items-center">
                  {kpi.label}
                  <Hint text={kpi.hint} />
                </p>
                <p
                  className={`font-display text-3xl font-semibold tracking-tight truncate leading-none mb-3 ${kpi.accent || "text-volu-ink"}`}
                >
                  {kpi.value}
                </p>
                {kpi.sub ? (
                  <p className="text-xs text-volu-muted truncate">{kpi.sub}</p>
                ) : (
                  <Delta
                    value={kpi.delta}
                    goodWhenUp={kpi.goodWhenUp !== false}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Mid row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`${card} lg:col-span-2 p-5 min-h-[300px]`}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <SectionTitle hint="Totales de ingresos y gastos de cada mes, en los últimos 12 meses. Sirve para ver si gastas más o menos que lo que entra a lo largo del año.">
                  Ingresos vs Gastos
                </SectionTitle>
                <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wide pt-1">
                  <span className="flex items-center gap-1.5 text-volu-emerald">
                    <span className="w-2 h-2 rounded-full bg-volu-emerald" />
                    Ingresos
                  </span>
                  <span className="flex items-center gap-1.5 text-volu-rose">
                    <span className="w-2 h-2 rounded-full bg-volu-rose" />
                    Gastos
                  </span>
                </div>
              </div>
              <div className="h-[280px] md:h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={yearTrend}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient
                        id="fillIncome"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#0f766e"
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="95%"
                          stopColor="#0f766e"
                          stopOpacity={0}
                        />
                      </linearGradient>
                      <linearGradient
                        id="fillExpense"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#b91c4a"
                          stopOpacity={0.16}
                        />
                        <stop
                          offset="95%"
                          stopColor="#b91c4a"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#0c1f1710"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      stroke="#5b6b63"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#5b6b63"
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                      tickFormatter={(v) => fmtCompact(v)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid rgba(12,31,23,0.1)",
                        borderRadius: "12px",
                      }}
                      formatter={(value, name) => [
                        `${symbol} ${Number(value).toLocaleString()}`,
                        name === "ingresos" ? "Ingresos" : "Gastos",
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="ingresos"
                      stroke="#0f766e"
                      strokeWidth={2.25}
                      fill="url(#fillIncome)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="gastos"
                      stroke="#b91c4a"
                      strokeWidth={2.25}
                      fill="url(#fillExpense)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${card} p-5 min-h-[300px]`}>
              <SectionTitle hint="Cómo se reparte el gasto del mes seleccionado entre categorías. Cada % es: gasto de esa categoría ÷ gasto total del mes × 100.">
                Distribución de Gastos
              </SectionTitle>
              {pieData.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 border border-dashed border-volu-border rounded-xl bg-volu-paper/40 min-h-[200px]">
                  <p className="text-sm text-volu-muted">Sin gastos este mes</p>
                  <Link
                    to="/add"
                    className="text-xs font-semibold text-volu-emerald"
                  >
                    Añadir gasto
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-center gap-4 mt-2">
                  <div className="flex-1 w-full space-y-2.5 min-w-0">
                    {pieData.slice(0, 5).map((item, i) => (
                      <div
                        key={item.name}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                DEFAULT_COLORS[i % DEFAULT_COLORS.length],
                            }}
                          />
                          <span className="truncate font-medium">
                            {item.name}
                          </span>
                        </div>
                        <span className="font-mono text-volu-muted shrink-0">
                          {Math.round((item.value / pieTotal) * 100)}%
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="w-[150px] h-[150px] shrink-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          innerRadius={44}
                          outerRadius={68}
                          paddingAngle={3}
                          dataKey="value"
                          stroke="none"
                        >
                          {pieData.map((_, i) => (
                            <Cell
                              key={`cell-${i}`}
                              fill={DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(value) =>
                            `${symbol} ${Number(value).toLocaleString()}`
                          }
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className={`${card} p-5 min-h-[280px]`}>
              <SectionTitle hint="Porcentaje del ingreso que quedó después de gastar, en cada trimestre del año en curso. Se calcula: (ingresos − gastos) ÷ ingresos × 100. Un margen alto significa que ahorraste más esa temporada.">
                Margen por Trimestre
              </SectionTitle>
              <div className="h-[200px] w-full mt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={quarterBars}
                    margin={{ top: 8, right: 4, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#0c1f1710"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="q"
                      stroke="#5b6b63"
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke="#5b6b63"
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
                      width={32}
                      tickFormatter={(v) => `${v}%`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid rgba(12,31,23,0.1)",
                        borderRadius: "12px",
                      }}
                      formatter={(value) => [`${value}%`, "Margen"]}
                    />
                    <Bar
                      dataKey="margen"
                      fill="#0f766e"
                      radius={[8, 8, 0, 0]}
                      maxBarSize={40}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className={`${card} lg:col-span-2 min-h-[280px]`}>
              <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
                <SectionTitle hint="Movimientos del mes seleccionado (ingresos y gastos). Puedes filtrar con las pestañas Resumen / Ingresos / Gastos o buscar por texto.">
                  Últimas Transacciones
                </SectionTitle>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-volu-muted" />
                    <input
                      type="text"
                      placeholder="Buscar..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-volu-paper border border-volu-border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-volu-emerald w-28 md:w-36"
                    />
                  </div>
                  <Link
                    to="/add"
                    className="text-xs font-semibold text-volu-emerald whitespace-nowrap"
                  >
                    Nuevo
                  </Link>
                </div>
              </div>

              {listToRender.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 px-4 py-8">
                  <p className="text-sm text-volu-muted">Sin movimientos</p>
                  <Link to="/add">
                    <Button size="sm">
                      <Plus className="w-4 h-4" /> Registrar
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-volu-surface">
                      <tr className="text-[10px] uppercase tracking-wider text-volu-muted border-b border-volu-border">
                        <th className="px-4 py-2 font-bold">Fecha</th>
                        <th className="px-2 py-2 font-bold hidden sm:table-cell">
                          Descripción
                        </th>
                        <th className="px-2 py-2 font-bold">Categoría</th>
                        <th className="px-2 py-2 font-bold text-right">
                          Importe
                        </th>
                        <th className="px-3 py-2 font-bold w-16" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-volu-border">
                      {listToRender.slice(0, 8).map((t) => {
                        const isIncome = t.categories?.type === "income";
                        return (
                          <tr
                            key={t.id}
                            className="hover:bg-volu-paper/70 group"
                          >
                            <td className="px-4 py-2.5 font-mono text-xs text-volu-muted whitespace-nowrap">
                              {t.date}
                            </td>
                            <td className="px-2 py-2.5 hidden sm:table-cell">
                              <div className="flex items-center gap-2 min-w-0">
                                <div className="w-7 h-7 rounded-lg bg-volu-emerald-soft text-volu-emerald flex items-center justify-center shrink-0">
                                  <CategoryIcon
                                    iconKey={t.categories?.icon}
                                    name={t.categories?.name}
                                    className="w-3.5 h-3.5"
                                  />
                                </div>
                                <span className="truncate text-xs">
                                  {t.description || "—"}
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-2.5">
                              <span
                                className={`inline-flex text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                                  isIncome
                                    ? "bg-volu-emerald-soft text-volu-emerald"
                                    : "bg-rose-50 text-volu-rose"
                                }`}
                              >
                                {isIncome ? "Ingreso" : "Gasto"}
                              </span>
                            </td>
                            <td
                              className={`px-2 py-2.5 text-right font-mono text-xs font-bold whitespace-nowrap ${isIncome ? "text-volu-emerald" : "text-volu-rose"}`}
                            >
                              {isIncome ? "+" : "−"}{" "}
                              {convert(parseFloat(t.amount)).toLocaleString()}{" "}
                              {symbol}
                            </td>
                            <td className="px-2 py-2.5">
                              <div className="flex justify-end gap-0.5 opacity-40 group-hover:opacity-100">
                                <button
                                  onClick={() => openEdit(t)}
                                  className="p-1 text-volu-muted hover:text-volu-emerald"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => requestDelete(t.id)}
                                  className="p-1 text-volu-muted hover:text-volu-rose"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {editingTx && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm">
          <div className="bg-volu-surface border border-volu-border rounded-3xl p-6 w-full max-w-md shadow-[var(--volu-shadow)]">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-display text-xl font-semibold">
                Editar movimiento
              </h3>
              <button
                onClick={() => setEditingTx(null)}
                className="p-2 rounded-full hover:bg-volu-paper"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <input
                type="number"
                value={editForm.amount}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, amount: e.target.value }))
                }
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 outline-none focus:border-volu-emerald"
              />
              <input
                type="text"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, description: e.target.value }))
                }
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 outline-none focus:border-volu-emerald"
                placeholder="Descripción"
              />
              <input
                type="date"
                value={editForm.date}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, date: e.target.value }))
                }
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 outline-none focus:border-volu-emerald"
              />
              <select
                value={editForm.category_id}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, category_id: e.target.value }))
                }
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 outline-none focus:border-volu-emerald"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <Button
                className="w-full"
                onClick={saveEdit}
                disabled={savingEdit}
              >
                {savingEdit ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Guardar cambios"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default Dashboard;
