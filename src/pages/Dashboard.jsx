import { useState, useEffect } from "react";
import { supabase } from "../services/supabase";
import Navbar from "../components/Navbar";
import ConfirmModal from "../components/ConfirmModal";
import SettingsModal from "../components/SettingsModal";
import { useNotification } from "../context/NotificationContext";
import {
  TrendingUp,
  TrendingDown,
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

const Dashboard = () => {
  const notify = useNotification();
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [userName, setUserName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const [balanceView, setBalanceView] = useState("month");

  const [confirmState, setConfirmState] = useState({ show: false, id: null });
  const [showSettings, setShowSettings] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState("");

  const [displayCurrency, setDisplayCurrency] = useState(
    localStorage.getItem("volu_display_currency") || "COP",
  );
  const [exchangeRate, setExchangeRate] = useState(1);

  const currencySymbols = { USD: "$", EUR: "€", COP: "$", MXN: "$" };
  const DEFAULT_COLORS = [
    "#10b981",
    "#3b82f6",
    "#f43f5e",
    "#f59e0b",
    "#8b5cf6",
    "#ec4899",
  ];

  useEffect(() => {
    initializeFinance();
    detectUserLocation();
    fetchRates();
  }, [currentDate, displayCurrency]);

  const detectUserLocation = async () => {
    const saved = localStorage.getItem("volu_display_currency");
    if (!saved || saved === "USD") {
      try {
        const res = await fetch("https://ipapi.co/currency/");
        const currency = await res.text();
        if (currency && currency.length === 3) {
          localStorage.setItem("volu_display_currency", currency);
          setDisplayCurrency(currency);
        }
      } catch (e) {
        console.error("Error IP", e);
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
      if (data && data.rates && data.rates[displayCurrency]) {
        setExchangeRate(data.rates[displayCurrency]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSettingsUpdate = () => {
    notify.success("Actualizado");
    setDisplayCurrency(localStorage.getItem("volu_display_currency") || "COP");
    initializeFinance();
  };

  const convert = (amount) => amount * exchangeRate;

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

    if (error) {
      console.error(error);
      return;
    }

    setTransactions(data || []);

    const currentMonthStr = currentDate.toISOString().slice(0, 7);
    const monthlyData = (data || []).filter((t) =>
      t.date.startsWith(currentMonthStr),
    );
    setFilteredTransactions(monthlyData);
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

  const areaData = Array.from(
    {
      length: new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1,
        0,
      ).getDate(),
    },
    (_, i) => {
      const day = i + 1;
      const dayTrans = filteredTransactions.filter(
        (t) => parseInt(t.date.split("-")[2]) === day,
      );
      const dayBalance = dayTrans.reduce(
        (acc, t) =>
          t.categories?.type === "income"
            ? acc + parseFloat(t.amount)
            : acc - parseFloat(t.amount),
        0,
      );
      return { day, balance: convert(dayBalance) };
    },
  );

  const pieData = Object.keys(
    filteredTransactions
      .filter((t) => t.categories?.type === "expense")
      .reduce((acc, t) => {
        const name = t.categories?.name || "Otros";
        acc[name] = (acc[name] || 0) + parseFloat(t.amount);
        return acc;
      }, {}),
  ).map((name) => ({
    name,
    value: convert(
      filteredTransactions
        .filter((t) => t.categories?.name === name)
        .reduce((sum, r) => sum + parseFloat(r.amount), 0),
    ),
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

  const listToRender = transactions.filter(
    (t) =>
      (t.description || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.categories?.name || "")
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans pb-24 md:pb-20 relative selection:bg-white/20 overflow-x-hidden">
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] bg-white/[0.02] rounded-full blur-[120px]"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <Navbar onOpenSettings={() => setShowSettings(true)} />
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
        <div className="flex flex-col items-center justify-center h-[80vh] text-zinc-500 relative z-10">
          <Loader2 className="w-12 h-12 animate-spin mb-4 text-white/20" />
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-4 md:px-6 pt-20 md:pt-12 relative z-10 animate-fade-in-up">
          <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-6">
            <div className="space-y-2 md:space-y-4 w-full">
              <div className="flex items-center gap-3 group">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input
                      autoFocus
                      type="text"
                      className="bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-3xl font-medium text-white outline-none"
                      value={tempName}
                      onChange={(e) => setTempName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleUpdateName()}
                    />
                    <button
                      onClick={handleUpdateName}
                      className="p-3 bg-emerald-500 rounded-xl text-black"
                    >
                      <Check />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <h1 className="text-4xl md:text-5xl font-medium text-white tracking-tight capitalize truncate">
                      Hola, {userName}
                    </h1>
                    <button
                      onClick={() => {
                        setTempName(userName);
                        setIsEditingName(true);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-2 text-zinc-500 hover:text-white bg-white/5 rounded-lg"
                    >
                      <Pencil className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 md:gap-4 overflow-x-auto pb-2 scrollbar-hide w-full">
                <div className="flex items-center bg-[#0A0A0A] border border-white/10 rounded-2xl p-1 shadow-lg shrink-0">
                  <button
                    onClick={() => changeMonth(-1)}
                    className="p-2 hover:bg-white/10 rounded-lg text-zinc-400"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <div className="px-4 font-mono text-xs min-w-[120px] text-center capitalize flex items-center justify-center gap-2 text-zinc-200">
                    <Calendar className="w-3 h-3 text-zinc-600" />
                    {monthTitle}
                  </div>
                  <button
                    onClick={() => changeMonth(1)}
                    className="p-2 hover:bg-white/10 rounded-lg text-zinc-400"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
                <div
                  onClick={() => setShowSettings(true)}
                  className="px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-zinc-400 text-xs font-bold flex items-center gap-2 cursor-pointer hover:bg-white/10 shrink-0 transition"
                >
                  <Wallet className="w-4 h-4 text-zinc-500" />
                  <span
                    className={
                      displayCurrency === "COP"
                        ? "text-emerald-500"
                        : "text-indigo-400"
                    }
                  >
                    {displayCurrency}
                  </span>
                </div>
              </div>
            </div>

            <Link
              to="/add"
              className="hidden md:flex px-8 py-4 rounded-[24px] bg-white text-black text-sm font-bold hover:bg-zinc-200 transition flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.15)]"
            >
              <Plus className="w-5 h-5" /> Nuevo
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-12">
            <div className="lg:col-span-1 space-y-4">
              <div className="p-8 rounded-[32px] bg-gradient-to-br from-zinc-900 to-black border border-white/10 relative overflow-hidden group">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-[0.2em] mt-1">
                    {balanceView === "global"
                      ? "Patrimonio Total"
                      : "Balance Mensual"}
                  </span>
                  <div className="flex bg-white/10 rounded-lg p-1 gap-1">
                    <button
                      onClick={() => setBalanceView("month")}
                      className={`p-1.5 rounded-md transition-all ${balanceView === "month" ? "bg-white text-black shadow-md" : "text-zinc-400 hover:text-white"}`}
                      title="Ver mes actual"
                    >
                      <CalendarDays className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => setBalanceView("global")}
                      className={`p-1.5 rounded-md transition-all ${balanceView === "global" ? "bg-white text-black shadow-md" : "text-zinc-400 hover:text-white"}`}
                      title="Ver total histórico"
                    >
                      <Globe className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="text-3xl font-mono text-white tracking-tighter truncate transition-all key={balanceView}">
                  <span className="text-lg text-zinc-600 mr-1">
                    {currencySymbols[displayCurrency]}
                  </span>
                  {convert(displayBalance).toLocaleString(undefined, {
                    maximumFractionDigits: 0,
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-6 rounded-[28px] bg-[#0A0A0A]/60 border border-white/5">
                  <span className="text-[9px] text-zinc-500 uppercase block mb-1">
                    Ingresos (Mes)
                  </span>
                  <div className="text-lg font-mono text-emerald-400 truncate">
                    +
                    {convert(monthlyIncome).toLocaleString(undefined, {
                      notation: "compact",
                    })}
                  </div>
                </div>
                <div className="p-6 rounded-[28px] bg-[#0A0A0A]/60 border border-white/5">
                  <span className="text-[9px] text-zinc-500 uppercase block mb-1">
                    Gastos (Mes)
                  </span>
                  <div className="text-lg font-mono text-rose-400 truncate">
                    -
                    {convert(monthlyExpense).toLocaleString(undefined, {
                      notation: "compact",
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-3 bg-[#0A0A0A]/40 backdrop-blur-xl border border-white/10 p-10 rounded-[40px] flex flex-col min-w-0">
              <h3 className="text-lg font-medium text-white mb-8">
                Tendencia ({monthTitle})
              </h3>
              {/* CONTENEDOR CON TAMAÑO FIJO FORZADO */}
              <div style={{ width: "100%", height: 300 }}>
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
                        <stop offset="5%" stopColor="#fff" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#fff" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#ffffff05"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="day"
                      stroke="#52525b"
                      fontSize={10}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#000",
                        border: "1px solid #333",
                        borderRadius: "12px",
                      }}
                      formatter={(value) =>
                        `${currencySymbols[displayCurrency]} ${value.toLocaleString()}`
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="balance"
                      stroke="#fff"
                      strokeWidth={2}
                      fill="url(#colorBalance)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 pb-24">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex justify-between items-center px-2">
                <h3 className="text-xl font-medium">Historial Global</h3>
                <div className="relative group">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-600" />
                  <input
                    type="text"
                    placeholder="Buscar..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="bg-white/5 border border-white/10 rounded-2xl pl-10 pr-4 py-2.5 text-sm outline-none focus:border-white/30 transition w-48 focus:w-64"
                  />
                </div>
              </div>
              <div className="bg-[#0A0A0A]/40 border border-white/10 rounded-[32px] overflow-hidden backdrop-blur-md overflow-x-auto">
                <table className="w-full text-left min-w-[600px] md:min-w-0">
                  <tbody className="divide-y divide-white/5">
                    {listToRender.map((t) => (
                      <tr
                        key={t.id}
                        className="group hover:bg-white/[0.03] transition"
                      >
                        <td className="px-6 py-4 flex items-center gap-4">
                          <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-white/5 flex items-center justify-center text-lg">
                            {t.categories?.icon || "📄"}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-zinc-200">
                              {t.categories?.name}
                            </p>
                            <p className="text-[10px] text-zinc-500">
                              {t.date}
                            </p>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-500 italic truncate max-w-[150px]">
                          {t.description}
                        </td>
                        <td
                          className={`px-6 py-4 text-right font-mono text-sm font-bold whitespace-nowrap ${t.categories?.type === "income" ? "text-emerald-400" : "text-white"}`}
                        >
                          {t.categories?.type === "income" ? "+" : "-"}{" "}
                          {currencySymbols[displayCurrency]}{" "}
                          {convert(parseFloat(t.amount)).toLocaleString()}
                        </td>
                        <td className="px-4 py-4 w-10">
                          <button
                            onClick={() => requestDelete(t.id)}
                            className="text-zinc-700 hover:text-rose-500 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {listToRender.length === 0 && (
                      <tr>
                        <td
                          colSpan="4"
                          className="px-6 py-8 text-center text-zinc-500 text-sm"
                        >
                          Sin movimientos.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#0A0A0A]/40 border border-white/10 p-8 rounded-[40px] backdrop-blur-md flex flex-col items-center min-w-0">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-8">
                Gastos ({monthTitle})
              </h3>
              {/* CONTENEDOR CON TAMAÑO FIJO FORZADO */}
              <div style={{ width: "100%", height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      innerRadius={70}
                      outerRadius={90}
                      paddingAngle={6}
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
              <div className="w-full space-y-3 mt-4">
                {pieData.map((item, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center text-[10px] tracking-widest text-zinc-500 uppercase"
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full"
                        style={{
                          backgroundColor:
                            DEFAULT_COLORS[i % DEFAULT_COLORS.length],
                        }}
                      ></div>{" "}
                      {item.name}
                    </div>
                    <span className="font-mono text-zinc-200">
                      ${item.value.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      )}
    </div>
  );
};

export default Dashboard;
