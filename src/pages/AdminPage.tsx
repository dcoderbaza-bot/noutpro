import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Database } from "@/integrations/supabase/types";
import {
  Plus, Package, ShoppingCart, Users, MessageSquare,
  ArrowLeft, Trash2, Edit, Eye, EyeOff, Save, X, Upload
} from "lucide-react";

type OrderStatus = Database["public"]["Enums"]["order_status"];
type Product = Database["public"]["Tables"]["products"]["Row"];
type Order = Database["public"]["Tables"]["orders"]["Row"];
type Comment = Database["public"]["Tables"]["comments"]["Row"];
type Tab = "products" | "orders" | "users" | "comments";

const AdminPage = () => {
  const navigate = useNavigate();
  const { user, isAdmin, loading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);

  // Product form state
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productForm, setProductForm] = useState({
    name: "",
    description: "",
    price: "",
    old_price: "",
    category: "laptops",
    stock_quantity: "",
    badge: "",
    is_active: true,
  });
  const [imageFile, setImageFile] = useState<File | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin)) {
      navigate("/");
      toast.error("Admin panelga kirishga ruxsat yo'q");
    }
  }, [user, isAdmin, authLoading, navigate]);

  useEffect(() => {
    if (isAdmin) {
      if (activeTab === "products") fetchProducts();
      else if (activeTab === "orders") fetchOrders();
      else if (activeTab === "comments") fetchComments();
    }
  }, [activeTab, isAdmin]);

  const fetchProducts = async () => {
    setLoading(true);
    const { data } = await supabase.from("products").select("*").order("created_at", { ascending: false });
    setProducts((data as Product[]) || []);
    setLoading(false);
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data } = await supabase.from("orders").select("*").order("created_at", { ascending: false });
    setOrders((data as Order[]) || []);
    setLoading(false);
  };

  const fetchComments = async () => {
    setLoading(true);
    const { data } = await supabase.from("comments").select("*").order("created_at", { ascending: false });
    setComments((data as Comment[]) || []);
    setLoading(false);
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const fileName = `${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(fileName, file);
    if (error) {
      toast.error("Rasm yuklashda xatolik: " + error.message);
      return null;
    }
    const { data } = supabase.storage.from("product-images").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    let imageUrl = editingProduct?.image_url || null;
    if (imageFile) {
      imageUrl = await uploadImage(imageFile);
    }

    const productData = {
      name: productForm.name,
      description: productForm.description,
      price: parseInt(productForm.price) || 0,
      old_price: productForm.old_price ? parseInt(productForm.old_price) : null,
      category: productForm.category,
      stock_quantity: parseInt(productForm.stock_quantity) || 0,
      badge: productForm.badge || null,
      is_active: productForm.is_active,
      image_url: imageUrl,
    };

    if (editingProduct) {
      const { error } = await supabase
        .from("products")
        .update(productData)
        .eq("id", editingProduct.id);
      if (error) toast.error(error.message);
      else toast.success("Mahsulot yangilandi!");
    } else {
      const { error } = await supabase.from("products").insert(productData);
      if (error) toast.error(error.message);
      else toast.success("Mahsulot qo'shildi!");
    }

    resetForm();
    fetchProducts();
    setLoading(false);
  };

  const resetForm = () => {
    setShowForm(false);
    setEditingProduct(null);
    setProductForm({
      name: "", description: "", price: "", old_price: "",
      category: "laptops", stock_quantity: "", badge: "", is_active: true,
    });
    setImageFile(null);
  };

  const editProduct = (p: Product) => {
    setEditingProduct(p);
    setProductForm({
      name: p.name,
      description: p.description,
      price: p.price.toString(),
      old_price: p.old_price?.toString() || "",
      category: p.category,
      stock_quantity: p.stock_quantity.toString(),
      badge: p.badge || "",
      is_active: p.is_active,
    });
    setShowForm(true);
  };

  const deleteProduct = async (id: string) => {
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Mahsulot o'chirildi");
      fetchProducts();
    }
  };

  const updateOrderStatus = async (id: string, status: OrderStatus) => {
    const { error } = await supabase.from("orders").update({ status }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Buyurtma holati yangilandi");
      fetchOrders();
    }
  };

  const moderateComment = async (id: string, is_moderated: boolean) => {
    const { error } = await supabase.from("comments").update({ is_moderated }).eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success(is_moderated ? "Izoh tasdiqlandi" : "Izoh rad etildi");
      fetchComments();
    }
  };

  const deleteComment = async (id: string) => {
    const { error } = await supabase.from("comments").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Izoh o'chirildi");
      fetchComments();
    }
  };

  const formatPrice = (price: number) => price.toLocaleString("uz-UZ") + " so'm";

  if (authLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background"><p>Yuklanmoqda...</p></div>;
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: "products", label: "Mahsulotlar", icon: <Package className="h-4 w-4" /> },
    { key: "orders", label: "Buyurtmalar", icon: <ShoppingCart className="h-4 w-4" /> },
    { key: "comments", label: "Izohlar", icon: <MessageSquare className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-4">
        <div className="container mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate("/")} className="text-muted-foreground hover:text-primary">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h1 className="text-xl font-bold text-foreground">Admin Panel</h1>
            <Badge className="bg-primary text-primary-foreground">Admin</Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((t) => (
            <Button
              key={t.key}
              variant={activeTab === t.key ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTab(t.key)}
              className="flex items-center gap-2"
            >
              {t.icon}
              {t.label}
            </Button>
          ))}
        </div>

        {/* Products Tab */}
        {activeTab === "products" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-semibold text-foreground">
                Mahsulotlar ({products.length})
              </h2>
              <Button onClick={() => { resetForm(); setShowForm(true); }}>
                <Plus className="h-4 w-4 mr-2" />
                Yangi mahsulot
              </Button>
            </div>

            {/* Product Form */}
            {showForm && (
              <div className="bg-card border border-border rounded-xl p-6 mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-semibold text-card-foreground">
                    {editingProduct ? "Mahsulotni tahrirlash" : "Yangi mahsulot qo'shish"}
                  </h3>
                  <button onClick={resetForm} className="text-muted-foreground hover:text-foreground">
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <form onSubmit={handleProductSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Nomi</Label>
                    <Input
                      value={productForm.name}
                      onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                      required
                      placeholder="Mahsulot nomi"
                    />
                  </div>
                  <div>
                    <Label>Kategoriya</Label>
                    <Select value={productForm.category} onValueChange={(v) => setProductForm({ ...productForm, category: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="laptops">Laptoplar</SelectItem>
                        <SelectItem value="phones">Telefonlar</SelectItem>
                        <SelectItem value="accessories">Aksessuarlar</SelectItem>
                        <SelectItem value="tablets">Planshetlar</SelectItem>
                        <SelectItem value="other">Boshqa</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Narxi (so'm)</Label>
                    <Input
                      type="number"
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                      required
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label>Eski narx (ixtiyoriy)</Label>
                    <Input
                      type="number"
                      value={productForm.old_price}
                      onChange={(e) => setProductForm({ ...productForm, old_price: e.target.value })}
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label>Ombordagi miqdor</Label>
                    <Input
                      type="number"
                      value={productForm.stock_quantity}
                      onChange={(e) => setProductForm({ ...productForm, stock_quantity: e.target.value })}
                      required
                      placeholder="0"
                    />
                  </div>
                  <div>
                    <Label>Badge (ixtiyoriy)</Label>
                    <Input
                      value={productForm.badge}
                      onChange={(e) => setProductForm({ ...productForm, badge: e.target.value })}
                      placeholder="Yangi, Top, Chegirma"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Tavsif</Label>
                    <Textarea
                      value={productForm.description}
                      onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                      placeholder="Mahsulot haqida batafsil..."
                      rows={3}
                    />
                  </div>
                  <div>
                    <Label>Rasm</Label>
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                    />
                  </div>
                  <div className="flex items-end gap-4">
                    <Button type="submit" disabled={loading}>
                      <Save className="h-4 w-4 mr-2" />
                      {editingProduct ? "Yangilash" : "Qo'shish"}
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {/* Products list */}
            <div className="grid gap-4">
              {products.map((p) => (
                <div key={p.id} className="bg-card border border-border rounded-lg p-4 flex items-center gap-4">
                  {p.image_url && (
                    <img src={p.image_url} alt={p.name} className="w-16 h-16 object-cover rounded-lg" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-card-foreground truncate">{p.name}</h3>
                      {p.badge && <Badge variant="secondary" className="text-xs">{p.badge}</Badge>}
                      {!p.is_active && <Badge variant="destructive" className="text-xs">Nofaol</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {formatPrice(p.price)} • Omborda: {p.stock_quantity} • {p.category}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={() => editProduct(p)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => deleteProduct(p.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
              {products.length === 0 && !loading && (
                <p className="text-center text-muted-foreground py-8">Hali mahsulotlar yo'q</p>
              )}
            </div>
          </div>
        )}

        {/* Orders Tab */}
        {activeTab === "orders" && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Buyurtmalar ({orders.length})
            </h2>
            <div className="grid gap-4">
              {orders.map((o) => (
                <div key={o.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="font-medium text-card-foreground">
                        Buyurtma #{o.id.slice(0, 8)}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(o.created_at).toLocaleDateString("uz-UZ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">{formatPrice(o.total_amount)}</p>
                      <Select value={o.status} onValueChange={(v) => updateOrderStatus(o.id, v as OrderStatus)}>
                        <SelectTrigger className="w-40 mt-1">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Kutilmoqda</SelectItem>
                          <SelectItem value="processing">Jarayonda</SelectItem>
                          <SelectItem value="shipped">Yuborildi</SelectItem>
                          <SelectItem value="delivered">Yetkazildi</SelectItem>
                          <SelectItem value="cancelled">Bekor qilindi</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {o.notes && <p className="text-sm text-muted-foreground mt-2">{o.notes}</p>}
                </div>
              ))}
              {orders.length === 0 && !loading && (
                <p className="text-center text-muted-foreground py-8">Hali buyurtmalar yo'q</p>
              )}
            </div>
          </div>
        )}

        {/* Comments Tab */}
        {activeTab === "comments" && (
          <div>
            <h2 className="text-lg font-semibold text-foreground mb-6">
              Izohlar ({comments.length})
            </h2>
            <div className="grid gap-4">
              {comments.map((c) => (
                <div key={c.id} className="bg-card border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <Badge variant={c.is_moderated ? "default" : "secondary"}>
                          {c.is_moderated ? "Tasdiqlangan" : "Kutilmoqda"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(c.created_at).toLocaleDateString("uz-UZ")}
                        </span>
                      </div>
                      <p className="text-sm text-card-foreground">{c.text}</p>
                      <p className="text-xs text-muted-foreground mt-1">Rating: {c.rating}/5</p>
                    </div>
                    <div className="flex gap-2 ml-4">
                      {!c.is_moderated ? (
                        <Button variant="outline" size="icon" onClick={() => moderateComment(c.id, true)}>
                          <Eye className="h-4 w-4 text-primary" />
                        </Button>
                      ) : (
                        <Button variant="outline" size="icon" onClick={() => moderateComment(c.id, false)}>
                          <EyeOff className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="outline" size="icon" onClick={() => deleteComment(c.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
              {comments.length === 0 && !loading && (
                <p className="text-center text-muted-foreground py-8">Hali izohlar yo'q</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
