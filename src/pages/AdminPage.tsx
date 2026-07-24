import { useEffect, useState, useCallback, useRef } from "react";
import { supabase } from "../../utils/supabase";
import type { Product, Category, Profile, Order } from "../types";
import LoadingSpinner from "../components/LoadingSpinner";
import toast from "react-hot-toast";
import {
  Plus,
  Edit,
  Trash2,
  X,
  Save,
  Users,
  ShoppingBag,
  TrendingUp,
  DollarSign,
  CalendarDays,
  PackageCheck,
  Search,
} from "lucide-react";

interface ProductForm {
  name: string;
  description: string;
  price: string;
  image_url: string;
  category_id: string;
  stock: string;
  featured: boolean;
}

interface DailySalesSummary {
  date: string;
  sales: number;
  orders: number;
}

const emptyForm: ProductForm = {
  name: "",
  description: "",
  price: "",
  image_url: "",
  category_id: "",
  stock: "0",
  featured: false,
};

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [salesReport, setSalesReport] = useState<DailySalesSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef("");

  const loadData = useCallback(() => {
    setLoading(true);

    Promise.all([
      supabase
        .from("products")
        .select("*, categories(*)")
        .order("created_at", { ascending: false }),
      supabase.from("categories").select("*").order("name"),
      supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("orders")
        .select("*, order_items(*, products(*))")
        .order("created_at", { ascending: false }),
    ]).then(
      ([productsResult, categoriesResult, profilesResult, ordersResult]) => {
        if (productsResult.data)
          setProducts(productsResult.data as unknown as Product[]);
        if (categoriesResult.data)
          setCategories(categoriesResult.data as Category[]);
        if (profilesResult.data) setUsers(profilesResult.data as Profile[]);

        const orderList = ordersResult.data as Order[] | null;
        if (orderList) {
          setOrders(orderList);

          const reportMap = new Map<string, DailySalesSummary>();

          orderList.forEach((order) => {
            if (order.status === "cancelled") return;

            const day = new Date(order.created_at).toISOString().split("T")[0];
            const summary = reportMap.get(day) ?? {
              date: day,
              sales: 0,
              orders: 0,
            };
            summary.sales += Number(order.total || 0);
            summary.orders += 1;
            reportMap.set(day, summary);
          });

          const report = Array.from(reportMap.values()).sort((a, b) =>
            a.date.localeCompare(b.date),
          );
          setSalesReport(report);
        }

        setLoading(false);
      },
    );
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const totalRevenue = orders.reduce(
    (sum, order) =>
      sum + (order.status === "cancelled" ? 0 : Number(order.total || 0)),
    0,
  );
  const completedOrders = orders.filter((order) =>
    ["delivered", "ready", "confirmed"].includes(order.status),
  ).length;
  const maxDailySales = Math.max(...salesReport.map((day) => day.sales), 1);
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      p.categories?.name?.toLowerCase().includes(q) ||
      p.price.toString().includes(q)
    );
  });

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    preparing: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    ready: "bg-green-500/10 text-green-400 border-green-500/20",
    delivered: "bg-stone-500/10 text-stone-400 border-stone-500/20",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  function openCreate() {
    setForm(emptyForm);
    setEditingId(null);
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setForm({
      name: product.name,
      description: product.description || "",
      price: product.price.toString(),
      image_url: product.image_url || "",
      category_id: product.category_id || "",
      stock: product.stock.toString(),
      featured: product.featured,
    });
    setImageFile(null);
    setImagePreview(product.image_url || "");
    setEditingId(product.id);
    setShowForm(true);
  }

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] || null;
    if (file) {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;
      setImageFile(file);
      setImagePreview(url);
    }
  }

  function closeForm() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = "";
    }
    setShowForm(false);
  }

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("¿Seguro que quieres eliminar este producto?")) return;
    await supabase.from("products").delete().eq("id", id);
    loadData();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    let imageUrl = form.image_url || null;

    if (imageFile) {
      setUploading(true);
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${fileExt}`;
      const filePath = `products/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(filePath, imageFile);

      if (uploadError) {
        toast.error(uploadError.message);
        setSubmitting(false);
        setUploading(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(filePath);

      imageUrl = urlData.publicUrl;
      setUploading(false);
    }

    const payload = {
      name: form.name,
      description: form.description || null,
      price: parseFloat(form.price),
      image_url: imageUrl,
      category_id: form.category_id || null,
      stock: parseInt(form.stock) || 0,
      featured: form.featured,
    };

    const { error } = editingId
      ? await supabase.from("products").update(payload).eq("id", editingId)
      : await supabase.from("products").insert(payload);

    if (error) {
      toast.error(error.message);
      setSubmitting(false);
      return;
    }

    toast.success(editingId ? "Producto actualizado" : "Producto creado");
    setSubmitting(false);
    closeForm();
    loadData();
  }

  if (loading) return <LoadingSpinner className="h-96" />;

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">
              Panel de administración
            </h1>
            <p className="text-stone-400 mt-1">
              Gestiona productos, supervisa usuarios y revisa la actividad de
              ventas
            </p>
          </div>
          <button
            onClick={openCreate}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-stone-950 px-5 py-3 rounded-xl font-semibold transition-all"
          >
            <Plus className="w-5 h-5" />
            Agregar producto
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-8">
          <div className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-5">
            <div className="flex items-center justify-between text-stone-400">
              <span>Productos</span>
              <PackageCheck className="w-5 h-5 text-amber-400" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-white">
              {products.length}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-5">
            <div className="flex items-center justify-between text-stone-400">
              <span>Usuarios</span>
              <Users className="w-5 h-5 text-amber-400" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-white">
              {users.length}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-5">
            <div className="flex items-center justify-between text-stone-400">
              <span>Pedidos</span>
              <ShoppingBag className="w-5 h-5 text-amber-400" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-white">
              {orders.length}
            </p>
          </div>
          <div className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-5">
            <div className="flex items-center justify-between text-stone-400">
              <span>Ingresos</span>
              <DollarSign className="w-5 h-5 text-amber-400" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-white">
              S/ {totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
            <div className="bg-stone-900 rounded-2xl border border-stone-700 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-stone-800">
                <h2 className="text-xl font-semibold text-white">
                  {editingId ? "Editar producto" : "Nuevo producto"}
                </h2>
                <button
                  onClick={closeForm}
                  className="p-2 text-stone-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-medium text-stone-300 mb-2">
                    Nombre
                  </label>
                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-300 mb-2">
                    Descripción
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-300 mb-2">
                      Precio
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={form.price}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, price: e.target.value }))
                      }
                      className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-300 mb-2">
                      Stock
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.stock}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, stock: e.target.value }))
                      }
                      className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-300 mb-2">
                    Imagen
                  </label>
                  <div className="flex items-start gap-4">
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-20 h-20 rounded-lg object-cover border border-stone-700 shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-stone-300 hover:text-white transition-colors text-left"
                      >
                        {imageFile ? imageFile.name : "Elegir imagen..."}
                      </button>
                      {imageFile && (
                        <button
                          type="button"
                          onClick={() => {
                            if (objectUrlRef.current) {
                              URL.revokeObjectURL(objectUrlRef.current);
                              objectUrlRef.current = "";
                            }
                            setImageFile(null);
                            setImagePreview(editingId ? form.image_url : "");
                          }}
                          className="mt-2 text-sm text-red-400 hover:text-red-300"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-stone-300 mb-2">
                    Categoría
                  </label>
                  <select
                    value={form.category_id}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category_id: e.target.value }))
                    }
                    className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Sin categoría</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center gap-3 text-stone-300">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, featured: e.target.checked }))
                    }
                    className="w-4 h-4 rounded border-stone-700 bg-stone-800 text-amber-500 focus:ring-amber-500"
                  />
                  Producto destacado
                </label>

                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-semibold rounded-xl transition-all"
                >
                  <Save className="w-5 h-5" />
                  {uploading
                    ? "Subiendo imagen..."
                    : submitting
                      ? "Guardando..."
                      : editingId
                        ? "Actualizar producto"
                        : "Crear producto"}
                </button>
              </form>
            </div>
          </div>
        )}

        <div className="grid gap-8 xl:grid-cols-[1.35fr,0.9fr]">
          <div className="space-y-8">
            <section className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Reporte de ventas por día
                  </h2>
                  <p className="text-sm text-stone-400 mt-1">
                    Ingresos y cantidad de pedidos por día
                  </p>
                </div>
                <div className="flex items-center gap-2 text-amber-400">
                  <TrendingUp className="w-5 h-5" />
                  <span className="font-medium">
                    {completedOrders} completados
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {salesReport.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-stone-700 py-10 text-center text-stone-500">
                    Aún no hay ventas
                  </div>
                ) : (
                  salesReport.map((day) => (
                    <div
                      key={day.date}
                      className="rounded-xl border border-stone-700/70 bg-stone-900/60 p-4"
                    >
                      <div className="flex items-center justify-between text-sm text-stone-400">
                        <span className="flex items-center gap-2 text-white">
                          <CalendarDays className="w-4 h-4 text-amber-400" />
                          {new Date(day.date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        <span>${day.sales.toFixed(2)}</span>
                      </div>
                      <div className="mt-3 h-2 rounded-full bg-stone-800 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400"
                          style={{
                            width: `${(day.sales / maxDailySales) * 100}%`,
                          }}
                        />
                      </div>
                      <div className="mt-2 text-sm text-stone-500">
                        {day.orders} pedido{day.orders === 1 ? "" : "s"}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            <section className="rounded-2xl border border-stone-700/50 bg-stone-800/30 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-5 border-b border-stone-700/60">
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Gestión de productos
                  </h2>
                  <p className="text-sm text-stone-400 mt-1">
                    Edita y elimina artículos del catálogo
                  </p>
                </div>
              </div>

              <div className="px-6 py-3 border-b border-stone-700/60">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar productos por nombre, categoría o precio..."
                    className="w-full pl-10 pr-4 py-2.5 bg-stone-800 border border-stone-700 rounded-xl text-white text-sm focus:outline-none focus:border-amber-500 placeholder-stone-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-stone-700">
                      <th className="text-left p-4 text-stone-400 font-medium text-sm">
                        Producto
                      </th>
                      <th className="text-left p-4 text-stone-400 font-medium text-sm hidden md:table-cell">
                        Categoría
                      </th>
                      <th className="text-left p-4 text-stone-400 font-medium text-sm">
                        Precio
                      </th>
                      <th className="text-left p-4 text-stone-400 font-medium text-sm hidden sm:table-cell">
                        Stock
                      </th>
                      <th className="text-right p-4 text-stone-400 font-medium text-sm">
                        Acciones
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-stone-800 hover:bg-stone-800/50 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.image_url || ""}
                              alt={p.name}
                              className="w-10 h-10 rounded-lg object-cover"
                            />
                            <span className="text-white font-medium">
                              {p.name}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-stone-400 hidden md:table-cell">
                          {p.categories?.name || "-"}
                        </td>
                        <td className="p-4 text-amber-400 font-semibold">
                          S/ {p.price.toFixed(2)}
                        </td>
                        <td className="p-4 text-stone-400 hidden sm:table-cell">
                          {p.stock}
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEdit(p)}
                              className="p-2 text-stone-400 hover:text-amber-400 transition-colors"
                              aria-label="Editar producto"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(p.id)}
                              className="p-2 text-stone-400 hover:text-red-400 transition-colors"
                              aria-label="Eliminar producto"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length === 0 && (
                <div className="text-center py-16 text-stone-500">
                  <p className="text-lg">
                    {products.length === 0
                      ? "Aún no hay productos"
                      : "No hay productos que coincidan con tu búsqueda"}
                  </p>
                  {products.length === 0 && (
                    <button
                      onClick={openCreate}
                      className="mt-4 text-amber-400 hover:text-amber-300 font-medium"
                    >
                      Crea tu primer producto
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>

          <div className="space-y-8">
            <section className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-6">
              <div className="flex items-center gap-3 mb-5">
                <Users className="w-6 h-6 text-amber-400" />
                <div>
                  <h2 className="text-xl font-semibold text-white">Usuarios</h2>
                  <p className="text-sm text-stone-400 mt-1">
                    Cuentas registradas y roles
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {users.map((user) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-xl border border-stone-700/70 bg-stone-900/60 px-4 py-3"
                  >
                    <div>
                      <p className="text-white font-medium">
                        {user.full_name || user.email || "Usuario sin nombre"}
                      </p>
                      <p className="text-sm text-stone-400">
                        {user.email || "Sin correo registrado"}
                      </p>
                    </div>
                    <span className="rounded-full border border-stone-600 px-3 py-1 text-xs font-medium uppercase tracking-wide text-stone-300">
                      {user.role}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-2xl border border-stone-700/50 bg-stone-800/30 p-6">
              <div className="flex items-center gap-3 mb-5">
                <ShoppingBag className="w-6 h-6 text-amber-400" />
                <div>
                  <h2 className="text-xl font-semibold text-white">
                    Compras recientes
                  </h2>
                  <p className="text-sm text-stone-400 mt-1">
                    Últimos pedidos y artículos comprados
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {orders.slice(0, 6).map((order) => {
                  const customer = users.find(
                    (user) => user.id === order.user_id,
                  );
                  const itemSummary = order.order_items
                    ?.slice(0, 2)
                    .map((item) => item.products?.name)
                    .filter(Boolean)
                    .join(", ");

                  return (
                    <div
                      key={order.id}
                      className="rounded-xl border border-stone-700/70 bg-stone-900/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-white font-medium">
                            {customer?.full_name ||
                              customer?.email ||
                              "Cliente"}
                          </p>
                          <p className="text-sm text-stone-400">
                            {new Date(order.created_at).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-medium capitalize ${statusColors[order.status] || ""}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-stone-400">
                        {itemSummary || "Sin artículos registrados"}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-stone-700/70 pt-3 text-sm">
                        <span className="text-stone-500">
                          {order.order_items?.length || 0} artículo(s)
                        </span>
                        <span className="text-amber-400 font-semibold">
                          ${Number(order.total || 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
