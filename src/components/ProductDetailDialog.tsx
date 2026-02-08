import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, ShoppingCart } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import CommentSection from "@/components/CommentSection";

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  old_price: number | null;
  rating: number | null;
  reviews_count: number | null;
  badge: string | null;
  image_url: string | null;
  category?: string;
  stock_quantity?: number;
}

interface Props {
  product: Product | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ProductDetailDialog = ({ product, open, onOpenChange }: Props) => {
  const { addItem } = useCart();

  if (!product) return null;

  const formatPrice = (price: number) => price.toLocaleString("uz-UZ") + " so'm";

  const handleAddToCart = () => {
    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{product.name}</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Image */}
          {product.image_url && (
            <div className="aspect-video rounded-lg overflow-hidden bg-muted">
              <img
                src={product.image_url}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Info */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              {product.badge && (
                <Badge className="bg-primary text-primary-foreground">{product.badge}</Badge>
              )}
              {product.category && (
                <Badge variant="secondary">{product.category}</Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 fill-primary text-primary" />
              <span className="text-sm font-medium text-foreground">
                {product.rating || 0}
              </span>
              <span className="text-sm text-muted-foreground">
                ({product.reviews_count || 0} izoh)
              </span>
            </div>

            {product.description && (
              <p className="text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            )}

            {product.stock_quantity !== undefined && (
              <p className="text-sm text-muted-foreground">
                Omborda: {product.stock_quantity} dona
              </p>
            )}

            <div className="flex items-center justify-between pt-2">
              <div>
                <span className="text-2xl font-bold text-primary">
                  {formatPrice(product.price)}
                </span>
                {product.old_price && (
                  <span className="block text-sm text-muted-foreground line-through">
                    {formatPrice(product.old_price)}
                  </span>
                )}
              </div>
              <Button onClick={handleAddToCart} size="lg">
                <ShoppingCart className="h-4 w-4 mr-2" />
                Savatchaga
              </Button>
            </div>
          </div>

          {/* Comments */}
          <div className="border-t border-border pt-4">
            <CommentSection productId={product.id} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProductDetailDialog;
