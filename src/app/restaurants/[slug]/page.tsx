import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ReviewSection } from "@/components/ReviewSection";
import { Star, Clock, MapPin } from "lucide-react";
import { RestaurantMenuBrowser } from "./RestaurantMenuBrowser";

export const dynamic = "force-dynamic";

export default async function RestaurantDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await db.restaurant.findUnique({
    where: { slug },
    include: {
      menuItems: true,
      reviews: {
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
        take: 20,
      },
    },
  });

  if (!restaurant) return notFound();

  const serializedReviews = restaurant.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    userName: r.user?.name || "Customer",
  }));

  const serializedItems = restaurant.menuItems.map((m) => ({
    id: m.id,
    name: m.name,
    description: m.description,
    price: m.price,
    category: m.category,
    imageUrl: m.imageUrl,
    isVeg: m.isVeg,
    available: m.available,
  }));

  return (
    <main>
      <Navbar />

      {/* Header */}
      <div
        style={{
          height: "360px",
          backgroundImage: `linear-gradient(to top, rgba(0,0,0,0.82), rgba(0,0,0,0.22)), url(${restaurant.coverImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          display: "flex",
          alignItems: "flex-end",
          color: "white",
          paddingBottom: "2.75rem",
        }}
      >
        <div className="container">
          <div
            style={{
              display: "inline-block",
              background: "var(--color-primary)",
              color: "white",
              padding: "0.25rem 0.75rem",
              borderRadius: "4px",
              fontWeight: 600,
              fontSize: "0.875rem",
              marginBottom: "0.85rem",
            }}
          >
            {restaurant.cuisine}
          </div>
          <h1 style={{ fontSize: "clamp(2.25rem, 4vw, 3.4rem)", marginBottom: "0.85rem" }}>
            {restaurant.name}
          </h1>

          <div style={{ display: "flex", gap: "1.75rem", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1.05rem" }}>
              <Star fill="var(--color-accent)" color="var(--color-accent)" />
              <span style={{ fontWeight: 600 }}>{restaurant.rating.toFixed(1)}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1.05rem" }}>
              <Clock /> {restaurant.deliveryTime} mins
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "1.05rem" }}>
              <MapPin /> {restaurant.address}
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: "3rem 0 4rem 0" }}>
        <RestaurantMenuBrowser
          items={serializedItems}
          restaurantId={restaurant.id}
          restaurantName={restaurant.name}
          restaurantSlug={restaurant.slug}
        />

        <ReviewSection restaurantId={restaurant.id} initialReviews={serializedReviews} />
      </div>

      <Footer />
    </main>
  );
}
