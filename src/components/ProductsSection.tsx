import { useEffect, useState } from "react";
import { Star, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/hooks/useCart";
import ProductDetailDialog from "@/components/ProductDetailDialog";

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  old_price: number | null;
  rating: number | null;
  reviews_count: number | null;
  badge: string | null;
  image_url: string | null;
  category: string;
  stock_quantity: number;
}

const fallbackProducts: Product[] = [
  {
    id: "1",
    name: "MacBook Air M2",
    description: "Apple M2 chip, 8GB RAM, 256GB SSD",
    price: 12500000,
    old_price: 14000000,
    rating: 4.9,
    reviews_count: 128,
    badge: "Yangi",
    image_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop",
    category: "laptops",
    stock_quantity: 10,
  },
  {
    id: "2",
    name: "iPhone 15 Pro Max",
    description: "A17 Pro chip, 256GB, Titanium",
    price: 15900000,
    old_price: null,
    rating: 4.8,
    reviews_count: 256,
    badge: "Top",
    image_url: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&h=300&fit=crop",
    category: "phones",
    stock_quantity: 15,
  },
  {
    id: "3",
    name: "Samsung Galaxy S24 Ultra",
    description: "Snapdragon 8 Gen 3, 12GB RAM",
    price: 13200000,
    old_price: 14500000,
    rating: 4.7,
    reviews_count: 98,
    badge: null,
    image_url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop",
    category: "phones",
    stock_quantity: 8,
  },
  {
    id: "4",
    name: "AirPods Pro 2",
    description: "Active Noise Cancellation, USB-C",
    price: 3200000,
    old_price: null,
    rating: 4.8,
    reviews_count: 312,
    badge: "Mashhur",
    image_url: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=400&h=300&fit=crop",
    category: "accessories",
    stock_quantity: 25,
  },
  {
    id: "5",
    name: "Lenovo ThinkPad X1",
    description: "Intel i7, 16GB RAM, 512GB SSD",
    price: 18500000,
    old_price: null,
    rating: 4.6,
    reviews_count: 67,
    badge: null,
    image_url: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=300&fit=crop",
    category: "laptops",
    stock_quantity: 5,
  },
  {
    id: "6",
    name: "iPad Pro M2 12.9\"",
    description: "M2 chip, 128GB, Liquid Retina XDR",
    price: 14800000,
    old_price: 16000000,
    rating: 4.9,
    reviews_count: 89,
    badge: "Chegirma",
    image_url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop",
    category: "tablets",
    stock_quantity: 12,
  },
];

const ProductsSection = () => {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, description, price, old_price, rating, reviews_count, badge, image_url, category, stock_quantity")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(6);
      if (data && data.length > 0) {
        setProducts(data as Product[]);
      }
    };
    fetchProducts();
  }, []);

  const formatPrice = (price: number) => price.toLocaleString("uz-UZ") + " so'm";

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setDialogOpen(true);
  };

  return (
    <>
      <section id="products" className="py-20 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-3">
              Mashhur mahsulotlar
            </h2>
            <p className="text-muted-foreground max-w-md mx-auto">
              Eng ko'p sotilgan va mijozlar tomonidan yuqori baholangan mahsulotlar
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((p) => (
              <div
                key={p.id}
                onClick={() => handleProductClick(p)}
                className="group bg-card rounded-xl border border-border overflow-hidden hover:border-primary/40 hover:shadow-lg transition-all duration-300 cursor-pointer"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  {p.image_url ? (
                    <img
                      src={p.image_url}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                      Rasm yo'q
                    </div>
                  )}
                  {p.badge && (
                    <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
                      {p.badge}
                    </Badge>
                  )}
                </div>

                <div className="p-5">
                  <h3 className="font-semibold text-card-foreground mb-2">{p.name}</h3>

                  <div className="flex items-center gap-1 mb-3">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="text-sm font-medium text-card-foreground">
                      {p.rating || 0}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      ({p.reviews_count || 0} izoh)
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-lg font-bold text-primary">
                        {formatPrice(p.price)}
                      </span>
                      {p.old_price && (
                        <span className="block text-sm text-muted-foreground line-through">
                          {formatPrice(p.old_price)}
                        </span>
                      )}
                    </div>
                    <Button
                      size="icon"
                      variant="outline"
                      className="border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground"
                      onClick={(e) => handleAddToCart(e, p)}
                    >
                      <ShoppingCart className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProductDetailDialog
        product={selectedProduct}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
};

export default ProductsSection;
