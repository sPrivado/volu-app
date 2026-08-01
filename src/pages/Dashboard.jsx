import { useState, useEffect, useMemo, useRef } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import OnboardingChecklist from "../components/OnboardingChecklist";
import { useNotification } from "../context/NotificationContext";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import { CategoryIcon } from "../lib/categoryIcons";
import {
  getDisplayCurrency,
  getCurrencySymbol,
  CURRENCY_KEY,
} from "../lib/currency";
import { checkAndProcessRecurring, countRecurringDueToday } from "../services/recurringService";
import { getUserDisplayName } from "../lib/userDisplayName";
import { ensureDefaultCategories } from "../lib/onboarding";
import { localISODate } from "../lib/localDate";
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
  Copy,
  CalendarRange,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Link } from "react-router-dom";

const CHART = {
  emerald: "#0f766e",
  rose: "#b91c4a",
  muted: "#6a7871",
  grid: "rgba(28,43,36,0.08)",
  border: "rgba(28,43,36,0.09)",
};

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

/** Full amount — clearer than compact "1,7 M" for money decisions */
function fmtMoney(n, symbol) {
  const abs = Math.abs(n).toLocaleString("es-CO", {
    maximumFractionDigits: 0,
  });
  if (n < 0) return `−${symbol}${abs}`;
  return `${symbol}${abs}`;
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
  const [categoryFilter, setCategoryFilter] = useState("");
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
    notes: "",
    date: "",
    category_id: "",
  });
  const [savingEdit, setSavingEdit] = useState(false);
  const [showYearSummary, setShowYearSummary] = useState(false);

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
        setUserName(getUserDisplayName(user));

        const seeded = await ensureDefaultCategories(supabase, user.id);
        if (seeded.seeded) {
          notify.info("Cargamos categorías sugeridas para que empieces ya");
        }

        if (runRecurring) {
          const recurring = await checkAndProcessRecurring();
          if (recurring.processed > 0) {
            notify.info(
              `${recurring.processed} movimiento(s) recurrente(s) registrados`,
            );
          }

          const tipKey = `volu_recurring_tip_${localISODate()}`;
          if (localStorage.getItem(tipKey) !== "1") {
            const dueToday = await countRecurringDueToday();
            if (dueToday > 0) {
              notify.info(
                `Hoy tocan ${dueToday} recurrente(s). Revisa en Recurrentes si algo no cuadra.`,
              );
              localStorage.setItem(tipKey, "1");
            }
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

  const viewingLiveMonth = currentMonthStr === monthKey(new Date());
  const prevMonthLabel = shiftMonth(currentDate, -1).toLocaleString("es-ES", {
    month: "long",
  });
  const showPrevMonthNudge =
    viewingLiveMonth &&
    monthTransactions.length === 0 &&
    prevMonthTransactions.length > 0;
  const monthJustStarted =
    viewingLiveMonth && monthTransactions.length === 0 && prevIncome + prevExpense > 0;

  const pctChange = (curr, prev) => {
    if (!prev && !curr) return null;
    if (!prev) return 100;
    // Avoid scary “−100% vs mes ant.” on day 1 of an empty month.
    if (monthJustStarted && curr === 0 && prev > 0) return null;
    return ((curr - prev) / Math.abs(prev)) * 100;
  };

  const savingsPct =
    monthlyIncome > 0
      ? Math.round(((monthlyIncome - monthlyExpense) / monthlyIncome) * 100)
      : null;

  // Last 12 months income vs expense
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

  const hasChartData = yearTrend.some((m) => m.ingresos > 0 || m.gastos > 0);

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
      notes: t.notes || "",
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
          notes: editForm.notes?.trim() || null,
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

  const duplicateTx = async (t) => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const today = localISODate();
      const baseDesc = t.description || t.categories?.name || "Movimiento";
      const description = / \(copia\)$/i.test(baseDesc)
        ? baseDesc
        : `${baseDesc} (copia)`;
      const { error } = await supabase.from("transactions").insert([
        {
          user_id: user.id,
          amount: t.amount,
          description,
          notes: t.notes || null,
          date: today,
          category_id: t.category_id,
        },
      ]);
      if (error) throw error;
      notify.success("Movimiento duplicado (hoy)");
      await fetchTransactions();
    } catch {
      notify.error("No se pudo duplicar");
    }
  };

  const exportCsv = () => {
    const rows = [
      ["fecha", "descripcion", "nota", "categoria", "tipo", "monto"],
      ...monthTransactions.map((t) => [
        t.date,
        `"${(t.description || "").replace(/"/g, '""')}"`,
        `"${(t.notes || "").replace(/"/g, '""')}"`,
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

  const yearKey = String(currentDate.getFullYear());
  const yearTransactions = useMemo(
    () => transactions.filter((t) => (t.date || "").startsWith(yearKey)),
    [transactions, yearKey],
  );
  const yearIncome = yearTransactions
    .filter((t) => t.categories?.type === "income")
    .reduce((s, t) => s + parseFloat(t.amount), 0);
  const yearExpense = yearTransactions
    .filter((t) => t.categories?.type === "expense")
    .reduce((s, t) => s + parseFloat(t.amount), 0);

  const exportCsvYear = () => {
    const rows = [
      ["fecha", "descripcion", "nota", "categoria", "tipo", "monto"],
      ...yearTransactions.map((t) => [
        t.date,
        `"${(t.description || "").replace(/"/g, '""')}"`,
        `"${(t.notes || "").replace(/"/g, '""')}"`,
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
    a.download = `volu-${yearKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success(`CSV ${yearKey} exportado`);
  };

  const categoryOptions = useMemo(() => {
    const map = new Map();
    for (const t of monthTransactions) {
      if (t.category_id && t.categories?.name) {
        map.set(t.category_id, t.categories.name);
      }
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "es"));
  }, [monthTransactions]);

  const listToRender = monthTransactions.filter((t) => {
    if (activeTab === "ingresos" && t.categories?.type !== "income")
      return false;
    if (activeTab === "gastos" && t.categories?.type !== "expense") return false;
    if (categoryFilter && t.category_id !== categoryFilter) return false;
    const q = searchTerm.toLowerCase();
    if (!q) return true;
    return (
      (t.description || "").toLowerCase().includes(q) ||
      (t.notes || "").toLowerCase().includes(q) ||
      (t.categories?.name || "").toLowerCase().includes(q)
    );
  });

  const isSearchMiss =
    (Boolean(searchTerm.trim()) || Boolean(categoryFilter)) &&
    listToRender.length === 0;
  const emptyFilterLabel = isSearchMiss
    ? searchTerm.trim()
      ? `Ningún resultado para “${searchTerm.trim()}”`
      : "Ningún movimiento con ese filtro"
    : activeTab === "ingresos"
      ? "Sin ingresos este mes"
      : activeTab === "gastos"
        ? "Sin gastos este mes"
        : "Sin movimientos este mes";
  const emptyTip =
    !isSearchMiss && activeTab === "resumen"
      ? showPrevMonthNudge
        ? `Si te pagaron a fin de ${prevMonthLabel}, ese ingreso está en el mes anterior — úsalo con ← arriba.`
        : "Tip: registra uno a mano o escanea un recibo en Agregar."
      : null;

  const focusBudget = budgetStatus[0] || null;
  const savingsAmount = monthlyIncome - monthlyExpense;

  const kpis = [
    {
      id: "ingresos",
      label: "Ingresos",
      value: fmtMoney(convert(monthlyIncome), symbol),
      delta: pctChange(monthlyIncome, prevIncome),
      sub: monthJustStarted ? "Mes nuevo — aún sin registrar" : undefined,
      accent: "text-volu-emerald",
      shell: "bg-emerald-50/80 border-volu-emerald/20",
      hint: "Suma de todos los movimientos marcados como ingreso en el mes seleccionado.",
    },
    {
      id: "gastos",
      label: "Gastos",
      value: fmtMoney(convert(monthlyExpense), symbol),
      delta: pctChange(monthlyExpense, prevExpense),
      sub: monthJustStarted ? "Mes nuevo — aún sin registrar" : undefined,
      accent: "text-volu-rose",
      shell: "bg-rose-50/80 border-volu-rose/20",
      goodWhenUp: false,
      hint: "Suma de todos los movimientos marcados como gasto en el mes seleccionado.",
    },
    {
      id: "balance",
      label: "Te queda",
      value: fmtMoney(convert(monthlyBalance), symbol),
      delta: pctChange(monthlyBalance, prevBalance),
      accent:
        monthlyBalance >= 0 ? "text-volu-emerald" : "text-volu-rose",
      shell: "bg-sky-50/90 border-sky-700/15",
      sub: "Ingresos − gastos del mes",
      hint: "Lo que sobró (o faltó) este mes: ingresos menos gastos.",
    },
    {
      id: "ahorro",
      label: focusBudget ? "Presupuesto" : "Ahorro",
      value: focusBudget
        ? fmtMoney(convert(focusBudget.spent), symbol)
        : monthlyIncome > 0
          ? fmtMoney(convert(Math.max(0, savingsAmount)), symbol)
          : "—",
      delta: null,
      accent: "text-volu-ink",
      shell: "bg-amber-50/80 border-amber-600/15",
      sub: focusBudget
        ? `${Math.round(focusBudget.pct)}% de ${fmtMoney(convert(focusBudget.limit), symbol)} · ${focusBudget.name}`
        : monthJustStarted
          ? `En ${prevMonthLabel} sí hubo movimiento`
          : savingsPct !== null
            ? `${savingsPct}% del ingreso del mes`
            : "Sin ingresos este mes",
      hint: focusBudget
        ? `Cuánto llevas gastado del límite “${focusBudget.name}”. El % es gasto ÷ tope.`
        : "Dinero que no gastaste este mes. El % es esa cantidad respecto al ingreso.",
    },
  ];

  const card =
    "bg-white border border-volu-border rounded-2xl flex flex-col min-h-0 overflow-hidden shadow-[0_1px_2px_rgba(28,43,36,0.04)]";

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
      <OnboardingChecklist />

      {loading ? (
        <div className="flex flex-1 items-center justify-center text-volu-muted">
          <Loader2 className="w-10 h-10 animate-spin text-volu-emerald" />
        </div>
      ) : (
        <div className="flex flex-col gap-5 md:gap-6 pb-4 w-full max-w-6xl mx-auto">
          {/* Header — mes como señal primaria */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-1 mb-1">
                <button
                  type="button"
                  onClick={() => changeMonth(-1)}
                  className="p-1.5 text-volu-muted hover:bg-volu-emerald-soft rounded-lg"
                  aria-label="Mes anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <p className="text-sm text-volu-ink/55 capitalize font-medium">
                  {monthTitle}
                </p>
                <button
                  type="button"
                  onClick={() => changeMonth(1)}
                  className="p-1.5 text-volu-muted hover:bg-volu-emerald-soft rounded-lg"
                  aria-label="Mes siguiente"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              {isEditingName ? (
                <div className="flex items-center gap-2">
                  <input
                    autoFocus
                    type="text"
                    className="bg-white border border-volu-border rounded-lg px-3 py-1.5 text-2xl font-display font-semibold outline-none focus:border-volu-emerald max-w-[200px]"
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
                  className="font-display text-2xl md:text-3xl font-semibold tracking-tight truncate hover:opacity-80 text-left"
                >
                  Resumen
                  <span className="text-volu-ink/35 font-medium">
                    {" "}
                    · {userName}
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() =>
                  window.dispatchEvent(new Event("volu-open-settings"))
                }
                className="px-3 py-2 rounded-xl bg-white border border-volu-border text-xs font-bold text-volu-emerald flex items-center gap-1.5"
              >
                <Wallet className="w-3.5 h-3.5" />
                {displayCurrency}
              </button>
              <Button
                size="sm"
                variant="secondary"
                onClick={exportCsv}
                title="Exporta solo el mes seleccionado"
              >
                <Download className="w-3.5 h-3.5" /> CSV del mes
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowYearSummary(true)}
                title={`Resumen ${yearKey}`}
              >
                <CalendarRange className="w-3.5 h-3.5" /> Año {yearKey}
              </Button>
              <Link to="/add" className="hidden sm:block">
                <Button size="sm" className="!px-4">
                  <Plus className="w-4 h-4" /> Nuevo
                </Button>
              </Link>
            </div>
          </div>

          {showPrevMonthNudge ? (
            <div className="rounded-2xl border border-volu-emerald/25 bg-volu-emerald-soft/60 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-volu-ink mb-0.5 capitalize">
                  ¿Te pagaron a fin de {prevMonthLabel}?
                </p>
                <p className="text-xs sm:text-sm text-volu-muted leading-relaxed">
                  Ese sueldo (y lo demás de{" "}
                  <span className="capitalize">{prevMonthLabel}</span>) sigue
                  en el mes anterior. Este mes empieza en cero hasta que
                  registres algo nuevo.
                  {prevIncome > 0 ? (
                    <>
                      {" "}
                      En <span className="capitalize">{prevMonthLabel}</span>{" "}
                      hubo{" "}
                      <span className="font-semibold text-volu-ink">
                        {fmtMoney(convert(prevIncome), symbol)}
                      </span>{" "}
                      de ingresos.
                    </>
                  ) : null}
                </p>
              </div>
              <Button
                type="button"
                size="sm"
                className="shrink-0 w-full sm:w-auto capitalize"
                onClick={() => changeMonth(-1)}
              >
                <ChevronLeft className="w-4 h-4" />
                Ver {prevMonthLabel}
              </Button>
            </div>
          ) : null}

          {/* KPIs — montos completos; “Te queda” destacado; ahorro en $ */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {kpis.map((kpi) => (
              <div
                key={kpi.id}
                className={`rounded-xl sm:rounded-2xl px-3.5 py-3.5 sm:px-5 sm:py-4 border ${kpi.shell}`}
              >
                <p className="text-[10px] sm:text-xs font-semibold text-volu-ink/55 mb-1.5 sm:mb-2 inline-flex items-center">
                  {kpi.label}
                  <Hint text={kpi.hint} />
                </p>
                <p
                  className={`font-display text-base sm:text-xl lg:text-2xl font-semibold tracking-tight leading-snug mb-1.5 sm:mb-2 tabular-nums ${
                    kpi.accent || "text-volu-ink"
                  }`}
                >
                  {kpi.value}
                </p>
                {kpi.sub ? (
                  <p className="text-[10px] sm:text-xs text-volu-muted truncate">
                    {kpi.sub}
                  </p>
                ) : (
                  <Delta
                    value={kpi.delta}
                    goodWhenUp={kpi.goodWhenUp !== false}
                  />
                )}
              </div>
            ))}
          </div>

          {/* Único gráfico — ancho completo */}
          <div className={`${card} p-4 sm:p-5`}>
            <div className="flex items-start justify-between gap-3 mb-3">
              <SectionTitle hint="Totales de ingresos y gastos de cada mes, en los últimos 12 meses. Sirve para ver si gastas más o menos que lo que entra a lo largo del año.">
                Ingresos vs Gastos
              </SectionTitle>
              <div className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-wide pt-1 shrink-0">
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
            {!hasChartData ? (
              <div className="h-[200px] md:h-[240px] flex flex-col items-center justify-center gap-2 border border-dashed border-volu-border rounded-xl bg-volu-paper/50">
                <Calendar className="w-8 h-8 text-volu-muted/50" />
                <p className="text-sm text-volu-muted text-center px-4">
                  Aún no hay historial para graficar
                </p>
                <Link to="/add">
                  <Button size="sm" variant="secondary">
                    <Plus className="w-4 h-4" /> Registrar el primero
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="h-[220px] md:h-[280px] w-full">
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
                          stopColor={CHART.emerald}
                          stopOpacity={0.22}
                        />
                        <stop
                          offset="95%"
                          stopColor={CHART.emerald}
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
                          stopColor={CHART.rose}
                          stopOpacity={0.16}
                        />
                        <stop
                          offset="95%"
                          stopColor={CHART.rose}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={CHART.grid}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="month"
                      stroke={CHART.muted}
                      fontSize={11}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      stroke={CHART.muted}
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
                      width={44}
                      tickFormatter={(v) => fmtCompact(v)}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: `1px solid ${CHART.border}`,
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
                      stroke={CHART.emerald}
                      strokeWidth={2.25}
                      fill="url(#fillIncome)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="gastos"
                      stroke={CHART.rose}
                      strokeWidth={2.25}
                      fill="url(#fillExpense)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Movimientos — ancho completo */}
          <div className={`${card}`}>
            <div className="flex flex-col gap-3 px-4 sm:px-5 pt-4 sm:pt-5 pb-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <SectionTitle hint="Movimientos del mes seleccionado. Las pestañas Resumen / Ingresos / Gastos solo filtran esta lista; no cambian los KPIs ni el gráfico.">
                  Movimientos
                </SectionTitle>
                <div className="flex items-center gap-2 flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2 w-3.5 h-3.5 text-volu-muted" />
                    <input
                      type="text"
                      placeholder="Buscar..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-volu-paper border border-volu-border rounded-lg pl-8 pr-3 py-1.5 text-xs outline-none focus:border-volu-emerald w-32 sm:w-40"
                    />
                  </div>
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    aria-label="Filtrar por categoría"
                    className="bg-volu-paper border border-volu-border rounded-lg px-2 py-1.5 text-xs outline-none focus:border-volu-emerald max-w-[10rem]"
                  >
                    <option value="">Todas las categorías</option>
                    {categoryOptions.map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <Link to="/add" className="hidden md:block">
                    <Button size="sm" variant="secondary">
                      <Plus className="w-3.5 h-3.5" /> Nuevo
                    </Button>
                  </Link>
                </div>
              </div>
              <div className="flex gap-1 p-1 bg-volu-paper border border-volu-border rounded-xl w-fit">
                {TABS.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition ${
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

            {listToRender.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 border-t border-volu-border">
                <p className="text-sm text-volu-muted">{emptyFilterLabel}</p>
                {emptyTip ? (
                  <p className="text-xs text-volu-muted/80 max-w-xs text-center">
                    {emptyTip}
                  </p>
                ) : null}
                {isSearchMiss ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setSearchTerm("");
                      setCategoryFilter("");
                    }}
                  >
                    Limpiar filtros
                  </Button>
                ) : (
                  <Link to="/add">
                    <Button size="sm">
                      <Plus className="w-4 h-4" /> Registrar
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <>
                {/* Móvil — filas tipo lista */}
                <ul className="md:hidden border-t border-volu-border divide-y divide-volu-border">
                  {listToRender.map((t) => {
                    const isIncome = t.categories?.type === "income";
                    return (
                      <li
                        key={t.id}
                        className="flex items-center gap-3 px-4 py-3"
                      >
                        <div className="w-9 h-9 rounded-xl bg-volu-emerald-soft text-volu-emerald flex items-center justify-center shrink-0">
                          <CategoryIcon
                            iconKey={t.categories?.icon}
                            name={t.categories?.name}
                            className="w-4 h-4"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">
                            {t.description || t.categories?.name || "—"}
                          </p>
                          <p className="text-[11px] text-volu-ink/50 truncate">
                            {t.categories?.name || "Sin categoría"} · {t.date}
                            {t.notes ? ` · ${t.notes}` : ""}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p
                            className={`font-mono text-sm font-semibold tabular-nums ${isIncome ? "text-volu-emerald" : "text-volu-rose"}`}
                          >
                            {isIncome ? "+" : "−"}
                            {symbol}
                            {convert(parseFloat(t.amount)).toLocaleString()}
                          </p>
                          <div className="flex justify-end gap-0.5 mt-0.5">
                            <button
                              onClick={() => duplicateTx(t)}
                              className="p-1 text-volu-muted hover:text-volu-emerald"
                              aria-label="Duplicar"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => openEdit(t)}
                              className="p-1 text-volu-muted hover:text-volu-emerald"
                              aria-label="Editar"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => requestDelete(t.id)}
                              className="p-1 text-volu-muted hover:text-volu-rose"
                              aria-label="Eliminar"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {/* Desktop — tabla con categoría real */}
                <div className="hidden md:block border-t border-volu-border overflow-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="sticky top-0 bg-white">
                      <tr className="text-[10px] uppercase tracking-wider text-volu-muted border-b border-volu-border">
                        <th className="px-5 py-2.5 font-bold">Fecha</th>
                        <th className="px-2 py-2.5 font-bold">Descripción</th>
                        <th className="px-2 py-2.5 font-bold">Categoría</th>
                        <th className="px-2 py-2.5 font-bold text-right">
                          Importe
                        </th>
                        <th className="px-4 py-2.5 font-bold w-16" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-volu-border">
                      {listToRender.map((t) => {
                        const isIncome = t.categories?.type === "income";
                        return (
                          <tr
                            key={t.id}
                            className="hover:bg-volu-paper/70 group"
                          >
                            <td className="px-5 py-3 font-mono text-xs text-volu-muted whitespace-nowrap">
                              {t.date}
                            </td>
                            <td className="px-2 py-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="w-8 h-8 rounded-lg bg-volu-emerald-soft text-volu-emerald flex items-center justify-center shrink-0">
                                  <CategoryIcon
                                    iconKey={t.categories?.icon}
                                    name={t.categories?.name}
                                    className="w-3.5 h-3.5"
                                  />
                                </div>
                                <span className="truncate font-medium">
                                  {t.description || "—"}
                                  {t.notes ? (
                                    <span className="block text-[11px] font-normal text-volu-muted truncate">
                                      {t.notes}
                                    </span>
                                  ) : null}
                                </span>
                              </div>
                            </td>
                            <td className="px-2 py-3">
                              <span className="text-xs text-volu-ink/70">
                                {t.categories?.name || "Sin categoría"}
                              </span>
                            </td>
                            <td
                              className={`px-2 py-3 text-right font-mono text-sm font-semibold whitespace-nowrap ${isIncome ? "text-volu-emerald" : "text-volu-rose"}`}
                            >
                              {isIncome ? "+" : "−"}
                              {symbol}
                              {convert(parseFloat(t.amount)).toLocaleString()}
                            </td>
                            <td className="px-3 py-3">
                              <div className="flex justify-end gap-0.5 opacity-40 group-hover:opacity-100">
                                <button
                                  onClick={() => duplicateTx(t)}
                                  className="p-1.5 text-volu-muted hover:text-volu-emerald"
                                  aria-label="Duplicar"
                                >
                                  <Copy className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => openEdit(t)}
                                  className="p-1.5 text-volu-muted hover:text-volu-emerald"
                                  aria-label="Editar"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => requestDelete(t.id)}
                                  className="p-1.5 text-volu-muted hover:text-volu-rose"
                                  aria-label="Eliminar"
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
              </>
            )}
          </div>
        </div>
      )}

      {showYearSummary && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm">
          <div className="bg-volu-surface border border-volu-border rounded-3xl p-6 w-full max-w-md shadow-[var(--volu-shadow)]">
            <div className="flex justify-between items-center mb-5">
              <h3 className="font-display text-xl font-semibold">
                Resumen {yearKey}
              </h3>
              <button
                onClick={() => setShowYearSummary(false)}
                className="p-2 rounded-full hover:bg-volu-paper"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-volu-muted">Ingresos</span>
                <span className="font-mono font-semibold text-volu-emerald">
                  {symbol}
                  {convert(yearIncome).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-volu-muted">Gastos</span>
                <span className="font-mono font-semibold text-volu-rose">
                  {symbol}
                  {convert(yearExpense).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between gap-4 border-t border-volu-border pt-3">
                <span className="text-volu-muted">Balance</span>
                <span
                  className={`font-mono font-semibold ${yearIncome - yearExpense >= 0 ? "text-volu-emerald" : "text-volu-rose"}`}
                >
                  {symbol}
                  {convert(yearIncome - yearExpense).toLocaleString()}
                </span>
              </div>
              <p className="text-xs text-volu-muted pt-1">
                {yearTransactions.length} movimiento(s) en {yearKey}
              </p>
              <Button className="w-full" onClick={exportCsvYear}>
                <Download className="w-4 h-4" /> CSV del año
              </Button>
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
              <textarea
                value={editForm.notes}
                onChange={(e) =>
                  setEditForm((f) => ({ ...f, notes: e.target.value }))
                }
                rows={2}
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 outline-none focus:border-volu-emerald resize-none text-sm"
                placeholder="Nota (opcional)"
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
