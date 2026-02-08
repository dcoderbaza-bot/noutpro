import categoryLaptops from "@/assets/category-laptops.jpg";
import categoryPhones from "@/assets/category-phones.jpg";
import categoryAccessories from "@/assets/category-accessories.jpg";

const categories = [
  {
    title: "Laptoplar va kompyuterlar",
    description: "Eng so'nggi modellar va kuchli konfiguratsiyalar",
    image: categoryLaptops,
    count: 120,
  },
  {
    title: "Telefonlar va gadjetlar",
    description: "Smartfonlar, planshetlar va boshqa gadjetlar",
    image: categoryPhones,
    count: 250,
  },
  {
    title: "Original aksessuarlar",
    description: "Qoplar, zaryadlovchilar, quloqchinlar va boshqalar",
    image: categoryAccessories,
    count: 180,
  },
];

const CategoriesSection = () => {
  return (
    <section id="categories" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">Kategoriyalar</h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Bizning do'konimizda barcha turdagi texnika mahsulotlari mavjud
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map((cat) => (
            <div
              key={cat.title}
              className="group relative rounded-xl overflow-hidden cursor-pointer border border-border hover:border-primary/50 transition-all duration-300"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6">
                <h3 className="text-xl font-bold text-primary-foreground mb-1">{cat.title}</h3>
                <p className="text-sm text-primary-foreground/70 mb-2">{cat.description}</p>
                <span className="text-xs font-medium text-primary">
                  {cat.count}+ mahsulot →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CategoriesSection;
