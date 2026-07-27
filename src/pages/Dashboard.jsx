import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import ConfirmModal from "../components/ConfirmModal";
import SettingsModal from "../components/SettingsModal";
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
  Globe,
  CalendarDays,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { Link } from "react-router-dom";

const DEFAULT_COLORS = [
  "#059669",
  "#0d9488",
  "#e11d48",
  "#f59e0b",
  "#6366f1",
  "#ec4899",
];

const Dashboard = () => {
  const notify = useNotification();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userName, setUserName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [balanceView, setBalanceView] = useState("month");
  const [confirmState, setConfirmState] = useState({ show: false, id: null });
  const [showSettings, setShowSettings] = useState(false);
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

  useEffect(() => {
    initializeFinance();
    detectUserLocation();
    fetchRates();
  }, [currentDate, displayCurrency]);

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
    initializeFinance();
  };

  const convert = (amount) => amount * exchangeRate;
  const symbol = getCurrencySymbol(displayCurrency);

  const initializeFinance = async () => {
    try {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const metaName =
          user.user_metadata?.display_name || user.user_metadata?.full_name;
        setUserName(metaName || user.email.split("@")[0]);

        const recurring = await checkAndProcessRecurring();
        if (recurring.processed > 0) {
          notify.info(
            `${recurring.processed} movimiento(s) recurrente(s) registrados`,
          );
        }
        if (recurring.error) {
          console.warn("Recurrentes:", recurring.error);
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

    setTransactions(data || []);
    const currentMonthStr = currentDate.toISOString().slice(0, 7);
    setFilteredTransactions(
      (data || []).filter((t) => t.date.startsWith(currentMonthStr)),
    );
  };

  const globalIncome = transactions
    .filter((t) => t.categories?.type === "income")
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);
  const globalExpense = transactions
    .filter((t) => t.categories?.type === "expense")
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);
  const globalBalance = globalIncome - globalExpense;

  const monthlyIncome = filteredTransactions
    .filter((t) => t.categories?.type === "income")
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);
  const monthlyExpense = filteredTransactions
    .filter((t) => t.categories?.type === "expense")
    .reduce((acc, t) => acc + parseFloat(t.amount), 0);

  const displayBalance =
    balanceView === "global" ? globalBalance : monthlyIncome - monthlyExpense;

  const daysInMonth = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + 1,
    0,
  ).getDate();

  const areaData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dayTrans = filteredTransactions.filter(
      (t) => parseInt(t.date.split("-")[2], 10) === day,
    );
    const dayBalance = dayTrans.reduce(
      (acc, t) =>
        t.categories?.type === "income"
          ? acc + parseFloat(t.amount)
          : acc - parseFloat(t.amount),
      0,
    );
    return { day, balance: convert(dayBalance) };
  });

  const expenseByCat = filteredTransactions
    .filter((t) => t.categories?.type === "expense")
    .reduce((acc, t) => {
      const name = t.categories?.name || "Otros";
      acc[name] = (acc[name] || 0) + parseFloat(t.amount);
      return acc;
    }, {});

  const pieData = Object.keys(expenseByCat).map((name) => ({
    name,
    value: convert(expenseByCat[name]),
  }));

  const changeMonth = (offset) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(newDate.getMonth() + offset);
    setCurrentDate(newDate);
  };

  const monthTitle = currentDate.toLocaleString("es-ES", {
    month: "long",
    year: "numeric",
  });

  const requestDelete = (id) => setConfirmState({ show: true, id });

  const executeDelete = async () => {
    await supabase.from("transactions").delete().eq("id", confirmState.id);
    const newT = transactions.filter((t) => t.id !== confirmState.id);
    setTransactions(newT);
    setFilteredTransactions(
      newT.filter((t) =>
        t.date.startsWith(currentDate.toISOString().slice(0, 7)),
      ),
    );
    setConfirmState({ show: false, id: null });
    notify.success("Eliminado");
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
      ...filteredTransactions.map((t) => [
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
    a.download = `volu-${currentDate.toISOString().slice(0, 7)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify.success("CSV exportado");
  };

  const listToRender = transactions.filter(
    (t) =>
      (t.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.categories?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  return (
    <PageShell
      wide
      onOpenSettings={() => setShowSettings(true)}
      className="!max-w-7xl"
    >
      <ConfirmModal
        isOpen={confirmState.show}
        onClose={() => setConfirmState({ show: false, id: null })}
        onConfirm={executeDelete}
        title="¿Eliminar?"
        message="Se borrará permanentemente."
      />
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        onUpdate={handleSettingsUpdate}
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center h-[70vh] text-volu-muted">
          <Loader2 className="w-10 h-10 animate-spin mb-4 text-volu-emerald" />
        </div>
      ) : (
        <>
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-6">
            <div className="space-y-3 w-full">
              <div className="flex items-center gap-3 group">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      className="bg-volu-surface border border-volu-border rounded-xl px-4 py-2 text-3xl font-display font-semibold outline-none focus:border-volu-emerald"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleUpdateName()}
                    />
                    <button
                      onClick={handleUpdateName}
                      className="p-3 bg-volu-emerald rounded-xl text-white"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <h1 className="font-display text-4xl md:text-5xl font-semibold tracking-tight capitalize truncate">
                      Hola, {userName}
                    </h1>
                    <button
                      onClick={() => {
                        setTempName(userName);
                        setIsEditingName(true);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-volu-muted hover:text-volu-ink bg-volu-surface border border-volu-border rounded-lg"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
                <div className="flex items-center bg-volu-surface border border-volu-border rounded-2xl p-1 shrink-0">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 hover:bg-volu-emerald-soft rounded-lg text-volu-muted"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="px-4 font-mono text-xs min-w-[120px] text-center capitalize flex items-center justify-center gap-2">
                    <Calendar className="w-3 h-3 text-volu-muted" />
                    {monthTitle}
                  </div>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 hover:bg-volu-emerald-soft rounded-lg text-volu-muted"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <button
                  onClick={() => setShowSettings(true)}
                  className="px-3 py-2 rounded-xl bg-volu-surface border border-volu-border text-volu-muted text-xs font-bold flex items-center gap-2 hover:border-volu-emerald/40 shrink-0"
                >
                  <Wallet className="w-4 h-4" />
                  <span className="text-volu-emerald">{displayCurrency}</span>
                </button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={exportCsv}
                  className="shrink-0"
                >
                  <Download className="w-4 h-4" /> CSV
                </Button>
              </div>
            </div>

            <Link to="/add" className="hidden md:block">
              <Button size="lg">
                <Plus className="w-5 h-5" /> Nuevo
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-10">
            <div className="lg:col-span-1 space-y-4">
              <div className="p-8 rounded-[32px] bg-volu-ink text-volu-paper relative overflow-hidden">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] uppercase font-bold tracking-[0.2em] opacity-70 mt-1">
                    {balanceView === "global"
                      ? "Patrimonio total"
                      : "Balance mensual"}
                  </span>
                  <div className="flex bg-white/10 rounded-lg p-1 gap-1">
                    <button
                      onClick={() => setBalanceView("month")}
                      className={`p-1.5 rounded-md transition-all ${balanceView === "month" ? "bg-volu-emerald text-white" : "text-white/50 hover:text-white"}`}
                    >
                      <CalendarDays className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setBalanceView("global")}
                      className={`p-1.5 rounded-md transition-all ${balanceView === "global" ? "bg-volu-emerald text-white" : "text-white/50 hover:text-white"}`}
                    >
                      <Globe className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="font-display text-3xl font-semibold tracking-tight truncate animate-fade-in-up">
                  <span className="text-lg opacity-50 mr-1">{symbol}</span>
                  {convert(displayBalance).toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-5 rounded-3xl bg-volu-surface border border-volu-border">
                  <span className="text-[9px] text-volu-muted uppercase block mb-1">
                    Ingresos
                  </span>
                  <div className="text-lg font-mono text-volu-emerald truncate">
                    +
                    {convert(monthlyIncome).toLocaleString(undefined, {
                      notation: "compact",
                    })}
                  </div>
                </div>
                <div className="p-5 rounded-3xl bg-volu-surface border border-volu-border">
                  <span className="text-[9px] text-volu-muted uppercase block mb-1">
                    Gastos
                  </span>
                  <div className="text-lg font-mono text-volu-rose truncate">
                    -
                    {convert(monthlyExpense).toLocaleString(undefined, {
                      notation: "compact",
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 bg-volu-surface border border-volu-border p-8 rounded-[36px] flex flex-col min-w-0 shadow-[var(--volu-shadow)]">
              <h3 className="text-lg font-semibold mb-6">
                Tendencia ({monthTitle})
              </h3>
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={areaData}>
                    <defs>
                      <linearGradient
                        id="colorBalance"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor="#059669"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#059669"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#0c1f1712"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#5b6b63"
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid rgba(12,31,23,0.1)",
                        borderRadius: "12px",
                      }}
                      formatter={(value) =>
                        `${symbol} ${Number(value).toLocaleString()}`
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#059669"
                      strokeWidth={2.5}
                      fill="url(#colorBalance)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center px-1">
                <h3 className="text-xl font-semibold">Historial</h3>
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-volu-muted" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-volu-surface border border-volu-border rounded-2xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-volu-emerald w-44 md:w-56"
                  />
                </div>
              </div>
              <div className="bg-volu-surface border border-volu-border rounded-[28px] overflow-hidden overflow-x-auto">
                <table className="w-full text-left min-w-[560px]">
                  <tbody className="divide-y divide-volu-border">
                    {listToRender.map((t) => (
                      <tr key={t.id} className="group hover:bg-volu-paper/80">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-volu-emerald-soft text-volu-emerald flex items-center justify-center">
                              <CategoryIcon
                                iconKey={t.categories?.icon}
                                name={t.categories?.name}
                                className="w-4 h-4"
                              />
                            </div>
                            <div>
                              <p className="text-sm font-semibold">
                                {t.categories?.name}
                              </p>
                              <p className="text-[10px] text-volu-muted">
                                {t.date}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-sm text-volu-muted italic truncate max-w-[140px]">
                          {t.description}
                        </td>
                        <td
                          className={`px-4 py-4 text-right font-mono text-sm font-bold whitespace-nowrap ${t.categories?.type === "income" ? "text-volu-emerald" : "text-volu-ink"}`}
                        >
                          {t.categories?.type === "income" ? "+" : "−"} {symbol}{" "}
                          {convert(parseFloat(t.amount)).toLocaleString()}
                        </td>
                        <td className="px-3 py-4">
                          <div className="flex gap-1 opacity-70 group-hover:opacity-100">
                            <button
                              onClick={() => openEdit(t)}
                              className="p-2 text-volu-muted hover:text-volu-emerald"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => requestDelete(t.id)}
                              className="p-2 text-volu-muted hover:text-volu-rose"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {listToRender.length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-10 text-center text-volu-muted text-sm"
                        >
                          Sin movimientos.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-volu-surface border border-volu-border p-8 rounded-[32px] flex flex-col items-center">
              <h3 className="text-xs font-bold text-volu-muted uppercase tracking-widest mb-6">
                Gastos ({monthTitle})
              </h3>
              <div style={{ width: "100%", height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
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
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="w-full space-y-2 mt-2">
                {pieData.map((item, i) => (
                  <div
                    key={item.name}
                    className="flex justify-between items-center text-[10px] tracking-widest text-volu-muted uppercase"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor:
                            DEFAULT_COLORS[i % DEFAULT_COLORS.length],
                        }}
                      />
                      {item.name}
                    </div>
                    <span className="font-mono text-volu-ink">
                      {symbol}
                      {item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {editingTx && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm">
          <div className="bg-volu-surface border border-volu-border rounded-3xl p-6 w-full max-w-md shadow-[var(--volu-shadow)] animate-fade-in-up">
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
                placeholder="Monto"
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
