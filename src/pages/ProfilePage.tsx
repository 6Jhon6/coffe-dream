import { useEffect, useState, useCallback } from "react";
import { supabase } from "../../utils/supabase";
import { useAuth } from "../context/AuthContext";
import LoadingSpinner from "../components/LoadingSpinner";
import { User, Package, MapPin, Phone, Mail, Save } from "lucide-react";
import toast from "react-hot-toast";
import type { Order } from "../types";

export default function ProfilePage() {
  const { profile, user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setAddress(profile.address || "");
    }
  }, [profile]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("orders")
      .select("*, order_items(*, products(*))")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data) setOrders(data as unknown as Order[]);
        setOrdersLoading(false);
      });
  }, [user]);

  const handleSave = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!user) return;
      setSaving(true);
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName, phone, address })
        .eq("id", user.id);
      setSaving(false);
      if (error) {
        toast.error(error.message);
      } else {
        toast.success("Perfil actualizado");
      }
    },
    [user, fullName, phone, address],
  );

  if (!profile) return <LoadingSpinner className="h-96" />;

  const statusColors: Record<string, string> = {
    pending: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    confirmed: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    preparing: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    ready: "bg-green-500/10 text-green-400 border-green-500/20",
    delivered: "bg-stone-500/10 text-stone-400 border-stone-500/20",
    cancelled: "bg-red-500/10 text-red-400 border-red-500/20",
  };

  return (
    <div className="min-h-screen py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-amber-500/10 rounded-2xl">
            <User className="w-8 h-8 text-amber-400" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">Mi perfil</h1>
            <p className="text-stone-400 mt-1">
              Gestiona tu información personal
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSave}
          className="bg-stone-800/50 rounded-2xl border border-stone-700/50 p-6 space-y-5"
        >
          <div className="grid sm:grid-cols-2 gap-5">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-300 mb-2">
                <User className="w-4 h-4 text-amber-400" />
                Nombre completo
              </label>
              <input
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-300 mb-2">
                <Mail className="w-4 h-4 text-amber-400" />
                Email
              </label>
              <input
                value={user?.email || ""}
                readOnly
                className="w-full px-4 py-3 bg-stone-800/50 border border-stone-700 rounded-xl text-stone-500 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-stone-300 mb-2">
                <Phone className="w-4 h-4 text-amber-400" />
                Teléfono
              </label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                placeholder="+1 (555) 123-4567"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-stone-300 mb-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                Dirección
              </label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full px-4 py-3 bg-stone-800 border border-stone-700 rounded-xl text-white placeholder-stone-500 focus:outline-none focus:border-amber-500 transition-colors"
                rows={2}
                placeholder="123 Coffee Street, Brew City"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 px-6 py-3 rounded-xl font-semibold transition-all"
          >
            <Save className="w-4 h-4" />
            {saving ? "Guardando..." : "Guardar cambios"}
          </button>
        </form>

        <div>
          <div className="flex items-center gap-3 mb-6">
            <Package className="w-6 h-6 text-amber-400" />
            <h2 className="text-2xl font-bold text-white">
              Historial de pedidos
            </h2>
          </div>

          {ordersLoading ? (
            <LoadingSpinner className="h-32" />
          ) : orders.length === 0 ? (
            <div className="text-center py-12 bg-stone-800/30 rounded-2xl border border-stone-700/50">
              <Package className="w-12 h-12 text-stone-600 mx-auto mb-3" />
              <p className="text-stone-500">Aún no tienes pedidos</p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-stone-800/50 rounded-2xl border border-stone-700/50 p-5 space-y-3"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-sm text-stone-400">
                      {new Date(order.created_at).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span
                      className={`text-xs font-medium px-3 py-1 rounded-full border capitalize ${statusColors[order.status] || ""}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <div className="text-sm text-stone-400 space-y-1">
                    {order.order_items?.map((item) => (
                      <div key={item.id} className="flex justify-between">
                        <span>
                          {item.products?.name} x{item.quantity}
                        </span>
                        <span className="text-white">
                          S/ {(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-700">
                    <span className="text-sm text-stone-400 capitalize">
                      {order.delivery_method}
                    </span>
                    <span className="text-amber-400 font-bold">
                      S/ {order.total.toFixed(2)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
