import { useState, useEffect, useRef, useMemo } from "react";
import { supabase } from "../services/supabase";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  Check,
  Loader2,
  X,
  Plus,
  Sparkles,
  DownloadCloud,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  ImageIcon,
} from "lucide-react";
import { useNotification } from "../context/NotificationContext";
import PageShell from "../components/ui/PageShell";
import Button from "../components/ui/Button";
import {
  CategoryIcon,
  ICON_MAP,
  SUGGESTED_CATS,
} from "../lib/categoryIcons";
import { sortCategoriesByUsage } from "../lib/categoryUsage";
import { takeReceiptPhoto } from "../lib/nativeCamera";
import {
  matchExpenseCategory,
  normalizeReceiptAmount,
} from "../lib/matchExpenseCategory";
import { consumePendingReceiptScan } from "../lib/pendingReceiptScan";
import { localISODate } from "../lib/localDate";

const AddTransaction = () => {
  const navigate = useNavigate();
  const notify = useNotification();
  const [searchParams] = useSearchParams();
  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const categoriesRef = useRef([]);
  const scanBootRef = useRef(false);
  const quickScan = searchParams.get("scan") === "1" || searchParams.get("scan") === "camera";

  const [txType, setTxType] = useState("expense"); // expense | income
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(localISODate());
  const [category, setCategory] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [categories, setCategories] = useState([]);
  const [usageTxs, setUsageTxs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [loadingDefaults, setLoadingDefaults] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [showScanSource, setShowScanSource] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatIcon, setNewCatIcon] = useState("help-circle");

  categoriesRef.current = categories;

  const rankedCategories = useMemo(
    () => sortCategoriesByUsage(categories, usageTxs),
    [categories, usageTxs],
  );

  const filteredCategories = rankedCategories.filter((c) => {
    const t = (c.type || "expense").toLowerCase();
    return t === txType || (txType === "expense" && !c.type);
  });

  const suggestedForType = SUGGESTED_CATS.filter((c) => c.type === txType);

  useEffect(() => {
    fetchCategories();
    fetchUsage();
  }, []);

  useEffect(() => {
    // Clear selection when switching gasto/ingreso if category doesn't match
    if (!category) return;
    const selected = categories.find((c) => c.id === category);
    if (!selected) return;
    const t = (selected.type || "expense").toLowerCase();
    if (t !== txType) setCategory("");
  }, [txType, category, categories]);

  useEffect(() => {
    if (!quickScan || scanBootRef.current) return;
    if (!categories.length) return;
    scanBootRef.current = true;

    const pending = consumePendingReceiptScan();
    if (pending?.base64) {
      analyzeReceipt(pending.base64, pending.mimeType);
      return;
    }

    const t = window.setTimeout(() => {
      openCameraDirect();
    }, 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- boot once when cats ready
  }, [quickScan, categories.length]);

  const fetchCategories = async () => {
    const { data } = await supabase.from("categories").select("*");
    if (data) setCategories(data);
    if (data && data.length === 0) {
      notify.info("Tip: carga las categorías por defecto para empezar rápido.");
    }
  };

  const fetchUsage = async () => {
    const { data } = await supabase
      .from("transactions")
      .select("category_id")
      .limit(500);
    setUsageTxs(data || []);
  };

  const handleLoadDefaults = async () => {
    setLoadingDefaults(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const defaults = SUGGESTED_CATS.filter((c) => c.type === txType)
        .slice(0, 8)
        .map((c) => ({
          user_id: user.id,
          name: c.name,
          type: c.type || "expense",
          icon: c.iconKey,
        }));
      if (defaults.length === 0) throw new Error("Sin sugerencias");
      const { error } = await supabase.from("categories").insert(defaults);
      if (error) throw error;
      notify.success(
        txType === "income"
          ? "Categorías de ingreso cargadas"
          : "Categorías de gasto cargadas",
      );
      fetchCategories();
    } catch {
      notify.error("No se pudieron cargar");
    } finally {
      setLoadingDefaults(false);
    }
  };

  const pickSuggestion = (sug) => {
    setNewCatName(sug.name);
    setNewCatIcon(sug.iconKey);
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return notify.error("Nombre requerido");
    setLoading(true);
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("categories")
        .insert([
          {
            user_id: user.id,
            name: newCatName.trim(),
            type: txType,
            icon: newCatIcon,
          },
        ])
        .select()
        .single();
      if (error) throw error;
      setCategories((prev) => [...prev, data]);
      setCategory(data.id);
      setShowCatModal(false);
      setNewCatName("");
      notify.success("Categoría creada");
    } catch {
      notify.error("Error al crear");
    } finally {
      setLoading(false);
    }
  };

  const saveExpense = async ({
    amount: amt,
    category_id,
    description: desc,
    date: dateVal,
    notes: notesVal = null,
  }) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Sesión requerida");
    const payload = {
      user_id: user.id,
      amount: parseFloat(amt),
      description: desc || "Sin descripción",
      notes: notesVal,
      date: dateVal,
      category_id,
    };
    if (!payload.amount || !payload.category_id) {
      throw new Error("Falta el monto o la categoría");
    }
    const { error } = await supabase.from("transactions").insert([payload]);
    if (error) throw error;
  };

  const analyzeReceipt = async (base64Data, mimeType) => {
    setAnalyzing(true);
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) throw new Error("Sesión requerida");

      const { data, error } = await supabase.functions.invoke("analyze-receipt", {
        body: { imageBase64: base64Data, mimeType },
      });

      if (error) {
        let detail = error.message || "";
        try {
          if (error.context && typeof error.context.json === "function") {
            const body = await error.context.json();
            if (body?.error) detail = body.error;
          }
        } catch {
          /* ignore parse errors */
        }

        const status = error.context?.status;
        if (
          status === 429 ||
          detail.includes("429") ||
          detail.includes("saturada") ||
          detail.includes("límite")
        ) {
          throw new Error(
            "El escaneo está saturado o llegaste al límite diario. Espera un minuto o registra el gasto a mano.",
          );
        }
        if (
          detail.includes("Failed to send") ||
          detail.includes("not found") ||
          status === 404
        ) {
          throw new Error(
            "El escaneo no está disponible ahora. Registra el gasto a mano.",
          );
        }
        throw new Error(
          detail || "No pudimos escanear el recibo. Intenta de nuevo.",
        );
      }
      if (data?.error) throw new Error(data.error);

      const amt = normalizeReceiptAmount(data.total);
      const desc = data.descripcion || "";
      const dateVal = data.fecha || date;
      const catId = matchExpenseCategory(
        data.categoria_sugerida,
        categoriesRef.current,
        desc,
      );

      setTxType("expense");
      if (amt) setAmount(amt);
      if (desc) setDescription(desc);
      if (data.fecha) setDate(data.fecha);
      if (catId) setCategory(catId);

      if (quickScan && amt && catId) {
        await saveExpense({
          amount: amt,
          category_id: catId,
          description: desc,
          date: dateVal,
        });
        notify.success("Recibo escaneado y guardado");
        navigate("/dashboard");
        return;
      }

      if (!amt) {
        notify.info("No leí el monto. Complétalo y elige categoría.");
      } else if (!catId) {
        notify.info("Datos listos. Elige una categoría y guarda.");
      } else {
        notify.success("¡Datos extraídos! Revisa y guarda.");
      }
    } catch (error) {
      notify.error(error.message || "No pude leer la imagen. Intenta otra vez.");
    } finally {
      setAnalyzing(false);
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const mime = (file.type || "").toLowerCase();
    if (mime && !allowed.includes(mime) && !mime.startsWith("image/")) {
      notify.error("Formato no soportado. Usa JPG, PNG o WebP.");
      e.target.value = "";
      return;
    }

    try {
      const base64Data = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result;
          if (typeof result !== "string") {
            reject(new Error("No se pudo leer la imagen"));
            return;
          }
          resolve(result.split(",")[1]);
        };
        reader.onerror = () => reject(new Error("Error leyendo archivo"));
        reader.readAsDataURL(file);
      });
      await analyzeReceipt(base64Data, mime || "image/jpeg");
    } catch (error) {
      notify.error(error.message || "No pude leer la imagen. Intenta otra vez.");
      e.target.value = "";
    }
  };

  const openCameraDirect = async () => {
    if (analyzing) return;
    const native = await takeReceiptPhoto();
    if (native?.base64) {
      await analyzeReceipt(native.base64, native.mimeType || "image/jpeg");
      return;
    }
    cameraInputRef.current?.click();
  };

  const openScanPicker = () => {
    if (analyzing) return;
    setShowScanSource(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !category) {
      return notify.error(
        !amount && !category
          ? "Falta el monto y la categoría"
          : !amount
            ? "Falta el monto"
            : "Elige una categoría",
      );
    }

    const selected = categories.find((c) => c.id === category);
    if (
      selected &&
      (selected.type || "expense").toLowerCase() !== txType
    ) {
      return notify.error(
        `Elige una categoría de ${txType === "income" ? "ingreso" : "gasto"}`,
      );
    }

    setLoading(true);
    try {
      await saveExpense({
        amount,
        category_id: category,
        description,
        date,
        notes: notes.trim() || null,
      });

      if (isRecurring) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        const dayOfMonth = new Date(date + "T00:00:00").getDate();
        const { error: recError } = await supabase
          .from("recurring_transactions")
          .insert([
            {
              user_id: user.id,
              amount: parseFloat(amount),
              description: description || "Sin descripción",
              category_id: category,
              day_of_month: dayOfMonth,
              last_processed_date: date,
            },
          ]);
        if (recError) {
          notify.error(
            "El movimiento se guardó, pero no se pudo programar el recurrente.",
          );
        } else {
          notify.info(
            txType === "income"
              ? "Se programó como ingreso mensual"
              : "Se programó como pago mensual",
          );
        }
      }

      notify.success("¡Guardado!");
      navigate("/dashboard");
    } catch (error) {
      notify.error(error.message || "Error al guardar");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate(-1)}
            className="p-2 bg-volu-surface border border-volu-border rounded-full hover:bg-volu-emerald-soft transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="font-display text-2xl font-semibold">
            Nuevo movimiento
          </h1>
        </div>

        {quickScan && analyzing ? (
          <div className="mb-6 rounded-2xl border border-volu-emerald/30 bg-volu-emerald-soft/40 px-4 py-3 text-sm text-volu-ink flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-volu-emerald shrink-0" />
            Leyendo el recibo y guardándolo…
          </div>
        ) : null}

        <div className="bg-volu-surface border border-volu-border rounded-[28px] p-6 shadow-[var(--volu-shadow)]">
          <div className="mb-6 grid grid-cols-2 gap-2 p-1 bg-volu-paper rounded-2xl border border-volu-border">
            <button
              type="button"
              onClick={() => setTxType("expense")}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition ${
                txType === "expense"
                  ? "bg-volu-surface text-volu-rose shadow-sm border border-rose-100"
                  : "text-volu-muted hover:text-volu-ink"
              }`}
            >
              <TrendingDown className="w-4 h-4" />
              Gasto
            </button>
            <button
              type="button"
              onClick={() => setTxType("income")}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition ${
                txType === "income"
                  ? "bg-volu-surface text-volu-emerald shadow-sm border border-volu-emerald/20"
                  : "text-volu-muted hover:text-volu-ink"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              Ingreso
            </button>
          </div>

          <div className="mb-8">
            <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-1 mb-2 block">
              Monto
            </label>
            <div className="relative">
              <span
                className={`absolute left-4 top-1/2 -translate-y-1/2 text-2xl ${txType === "income" ? "text-volu-emerald" : "text-volu-rose"}`}
              >
                {txType === "income" ? "+" : "−"}
              </span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-volu-paper border border-volu-border rounded-2xl py-6 pl-12 pr-6 text-4xl font-mono text-volu-ink outline-none focus:border-volu-emerald transition"
                placeholder="0"
                autoFocus
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-2 ml-1">
              <label className="text-xs text-volu-muted font-bold uppercase tracking-widest">
                Categoría de {txType === "income" ? "ingreso" : "gasto"}
              </label>
              <button
                type="button"
                onClick={() => setShowCatModal(true)}
                className="text-[10px] bg-volu-emerald-soft text-volu-emerald px-2 py-1 rounded-lg border border-volu-emerald/20 hover:bg-emerald-100 transition flex items-center gap-1 font-semibold"
              >
                <Plus className="w-3 h-3" /> Crear
              </button>
            </div>
            {usageTxs.length > 0 ? (
              <p className="text-[10px] text-volu-muted mb-2 ml-1">
                Primero las que más usas
              </p>
            ) : null}

            <div className="grid grid-cols-3 gap-2">
              {filteredCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-2 transition ${category === cat.id ? "bg-volu-emerald text-white border-volu-emerald" : "bg-volu-paper border-volu-border text-volu-muted hover:border-volu-emerald/40"}`}
                >
                  <CategoryIcon iconKey={cat.icon} name={cat.name} />
                  <span className="text-[10px] font-medium truncate w-full text-center">
                    {cat.name}
                  </span>
                </button>
              ))}

              {filteredCategories.length === 0 && (
                <div className="col-span-3 py-6 px-4 border border-dashed border-volu-border rounded-2xl bg-volu-paper flex flex-col items-center gap-3">
                  <p className="text-xs text-volu-muted text-center">
                    No hay categorías de{" "}
                    {txType === "income" ? "ingreso" : "gasto"}. Carga las
                    básicas.
                  </p>
                  <Button
                    size="sm"
                    onClick={handleLoadDefaults}
                    disabled={loadingDefaults}
                  >
                    {loadingDefaults ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <DownloadCloud className="w-3 h-3" />
                    )}
                    Cargar predeterminadas
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <div>
              <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-1 mb-2 block">
                Descripción
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-sm outline-none focus:border-volu-emerald"
                placeholder={
                  txType === "income"
                    ? "¿De dónde viene este ingreso?"
                    : "¿En qué gastaste?"
                }
              />
            </div>

            <div>
              <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-1 mb-2 block">
                Nota (opcional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-sm outline-none focus:border-volu-emerald resize-none"
                placeholder="Detalle extra que quieras recordar"
              />
            </div>

            <div className="flex gap-4">
              <div className="flex-1">
                <label className="text-xs text-volu-muted font-bold uppercase tracking-widest ml-1 mb-2 block">
                  Fecha
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-volu-paper border border-volu-border rounded-xl p-4 text-sm outline-none focus:border-volu-emerald"
                />
              </div>
              <div className="flex items-end pb-1">
                <button
                  type="button"
                  onClick={() => setIsRecurring(!isRecurring)}
                  className={`px-4 py-3 rounded-xl border flex items-center gap-2 text-sm transition h-[52px] ${isRecurring ? "bg-volu-emerald-soft border-volu-emerald text-volu-emerald" : "bg-volu-paper border-volu-border text-volu-muted"}`}
                  aria-pressed={isRecurring}
                  title="Registrar este movimiento solo cada mes"
                >
                  <RefreshCw className="w-4 h-4" />
                  {isRecurring ? "Cada mes" : "Repetir mes"}
                </button>
              </div>
            </div>
            {isRecurring ? (
              <p className="text-xs text-volu-muted -mt-1 leading-relaxed">
                Se guardará hoy y se repetirá solo el día{" "}
                {new Date(date + "T00:00:00").getDate()} de cada mes. Lo
                administras en Recurrentes.
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-3">
            <Button onClick={handleSubmit} disabled={loading} className="w-full py-4">
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Check className="w-5 h-5" />
              )}
              Guardar {txType === "income" ? "ingreso" : "gasto"}
            </Button>

            {txType === "expense" && (
              <div className="flex flex-col gap-2">
                <input
                  type="file"
                  ref={cameraInputRef}
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <input
                  type="file"
                  ref={galleryInputRef}
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={handleImageUpload}
                />
                <Button
                  variant="secondary"
                  className="w-full py-4"
                  onClick={openCameraDirect}
                  disabled={analyzing}
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analizando...
                    </>
                  ) : (
                    <>
                      <Camera className="w-5 h-5" /> Escanear con IA
                    </>
                  )}
                </Button>
                <button
                  type="button"
                  onClick={openScanPicker}
                  disabled={analyzing}
                  className="text-xs text-volu-muted hover:text-volu-emerald font-medium py-2"
                >
                  ¿Galería u otras opciones?
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showScanSource && (
        <div className="fixed inset-0 z-60 flex items-end sm:items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm">
          <div
            className="bg-volu-surface border border-volu-border rounded-3xl p-5 w-full max-w-sm shadow-[var(--volu-shadow)]"
            role="dialog"
            aria-labelledby="scan-source-title"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 id="scan-source-title" className="font-display text-lg font-semibold">
                Escanear recibo
              </h3>
              <button
                type="button"
                onClick={() => setShowScanSource(false)}
                className="p-2 rounded-full hover:bg-volu-paper min-h-11 min-w-11 inline-flex items-center justify-center"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                className="w-full !min-h-12"
                onClick={() => {
                  cameraInputRef.current?.click();
                  setShowScanSource(false);
                }}
              >
                <Camera className="w-5 h-5" /> Tomar foto
              </Button>
              <Button
                variant="secondary"
                className="w-full !min-h-12"
                onClick={() => {
                  galleryInputRef.current?.click();
                  setShowScanSource(false);
                }}
              >
                <ImageIcon className="w-5 h-5" /> Elegir de galería
              </Button>
            </div>
          </div>
        </div>
      )}

      {showCatModal && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-volu-ink/40 backdrop-blur-sm animate-fade-in">
          <div className="bg-volu-surface border border-volu-border rounded-3xl p-6 w-full max-w-sm shadow-[var(--volu-shadow)] max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">
                Nueva categoría de {txType === "income" ? "ingreso" : "gasto"}
              </h3>
              <button
                onClick={() => setShowCatModal(false)}
                className="p-2 bg-volu-paper rounded-full hover:bg-volu-emerald-soft"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-volu-muted uppercase ml-1">
                  Nombre
                </label>
                <input
                  autoFocus
                  type="text"
                  className="w-full bg-volu-paper border border-volu-border rounded-xl p-3 mt-2 focus:border-volu-emerald outline-none"
                  placeholder="Ej: Taxi, Café..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                />
              </div>

              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-3 h-3 text-volu-emerald" />
                  <label className="text-xs font-bold text-volu-muted uppercase">
                    Sugerencias
                  </label>
                </div>
                <div className="flex flex-wrap gap-2">
                  {suggestedForType.map((sug) => (
                    <button
                      key={sug.name}
                      type="button"
                      onClick={() => pickSuggestion(sug)}
                      className="px-3 py-2 rounded-lg bg-volu-paper hover:bg-volu-emerald-soft border border-volu-border text-xs transition flex items-center gap-2"
                    >
                      <CategoryIcon
                        iconKey={sug.iconKey}
                        className="w-3.5 h-3.5"
                      />
                      {sug.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-volu-muted uppercase ml-1">
                  Icono
                </label>
                <div className="flex gap-2 mt-2 overflow-x-auto pb-2 scrollbar-hide">
                  {Object.keys(ICON_MAP).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setNewCatIcon(key)}
                      className={`w-10 h-10 rounded-lg flex items-center justify-center border transition shrink-0 ${newCatIcon === key ? "bg-volu-emerald-soft border-volu-emerald text-volu-emerald" : "bg-volu-paper border-volu-border"}`}
                    >
                      <CategoryIcon iconKey={key} className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>

              <Button
                onClick={handleCreateCategory}
                disabled={loading}
                className="w-full"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  "Crear categoría"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
};

export default AddTransaction;
