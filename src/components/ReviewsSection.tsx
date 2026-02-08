import { Star } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const reviews = [
  {
    name: "Aziz Karimov",
    initials: "AK",
    rating: 5,
    text: "Juda zo'r xizmat! Laptop buyurtma berdim, 2 kunda yetib keldi. Sifati a'lo darajada.",
    date: "2 kun oldin",
  },
  {
    name: "Nilufar Saidova",
    initials: "NS",
    rating: 5,
    text: "iPhone 15 Pro Max oldim, original va kafolat bilan. Narxi ham boshqa do'konlarga qaraganda arzonroq.",
    date: "1 hafta oldin",
  },
  {
    name: "Jasur Toshmatov",
    initials: "JT",
    rating: 4,
    text: "AirPods Pro 2 juda yaxshi sifatda. Yetkazib berish tez bo'ldi. Tavsiya qilaman!",
    date: "2 hafta oldin",
  },
];

const ReviewsSection = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-foreground mb-3">
            Mijozlar fikrlari
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Bizning xizmatimizdan foydalangan mijozlarimiz fikrlari
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {reviews.map((r) => (
            <div
              key={r.name}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-colors"
            >
              <div className="flex items-center gap-3 mb-4">
                <Avatar className="h-10 w-10 bg-primary/10">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm font-semibold">
                    {r.initials}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <div className="font-medium text-card-foreground text-sm">
                    {r.name}
                  </div>
                  <div className="text-xs text-muted-foreground">{r.date}</div>
                </div>
              </div>

              <div className="flex gap-0.5 mb-3">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-4 w-4 fill-primary text-primary"
                  />
                ))}
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {r.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ReviewsSection;
