import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { db } from "@/lib/db";
import Link from "next/link";
import { Star, Clock, Search } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function RestaurantsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const cuisine = typeof params.cuisine === "string" ? params.cuisine.trim() : undefined;
  const query = typeof params.q === "string" ? params.q.trim() : undefined;
  const sort = typeof params.sort === "string" ? params.sort.trim() : "rating";

  const where = {
    ...(cuisine ? { cuisine } : {}),
    ...(query
      ? {
          OR: [
            { name: { contains: query } },
            { cuisine: { contains: query } },
            { address: { contains: query } },
          ],
        }
      : {}),
  };

  const orderBy =
    sort === "fastest" ? ({ deliveryTime: "asc" } as const) : ({ rating: "desc" } as const);

  const restaurants = await db.restaurant.findMany({
    where,
    orderBy,
    include: { _count: { select: { menuItems: true } } },
  });

  const cuisines = await db.restaurant.findMany({
    select: { cuisine: true },
    distinct: ["cuisine"],
    orderBy: { cuisine: "asc" },
  });

  const buildFilterHref = (nextCuisine?: string, nextSort = sort) => {
    const sp = new URLSearchParams();
    if (nextCuisine) sp.set("cuisine", nextCuisine);
    if (query) sp.set("q", query);
    if (nextSort && nextSort !== "rating") sp.set("sort", nextSort);
    const qs = sp.toString();
    return qs ? `/restaurants?${qs}` : "/restaurants";
  };

  return (
    <main>
      <Navbar />
      <div className="container" style={{ padding: "3.5rem 0", minHeight: "65vh" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1.75rem",
          }}
        >
          <div>
            <h1 style={{ fontSize: "2.35rem", marginBottom: "0.25rem" }}>
              {query
                ? `Results for "${query}"`
                : cuisine
                  ? `${cuisine} Restaurants`
                  : "All Restaurants"}
            </h1>
            <p style={{ color: "var(--color-text-muted)" }}>
              {restaurants.length} {restaurants.length === 1 ? "kitchen" : "kitchens"} ready for fresh delivery
            </p>
          </div>

          <form
            action="/restaurants"
            method="GET"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              background: "#fff",
              border: "1px solid var(--color-border)",
              borderRadius: "999px",
              padding: "0.4rem 0.5rem 0.4rem 1rem",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            {cuisine && <input type="hidden" name="cuisine" value={cuisine} />}
            {sort !== "rating" && <input type="hidden" name="sort" value={sort} />}
            <Search size={17} color="var(--color-text-muted)" />
            <input
              type="text"
              name="q"
              defaultValue={query || ""}
              placeholder="Search restaurant or cuisine..."
              aria-label="Search restaurants or cuisines"
              style={{ border: "none", outline: "none", fontSize: "0.92rem", width: "210px" }}
            />
            <button type="submit" className="btn btn-primary" style={{ padding: "0.4rem 1rem", fontSize: "0.85rem" }}>
              Search
            </button>
          </form>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "2.5rem",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
            <Link
              href={buildFilterHref(undefined, sort)}
              className={`badge ${!cuisine ? "badge-success" : "btn-secondary"}`}
              style={{ padding: "0.45rem 0.95rem", fontSize: "0.85rem", textDecoration: "none" }}
            >
              All
            </Link>
            {cuisines.map((c) => (
              <Link
                key={c.cuisine}
                href={buildFilterHref(c.cuisine, sort)}
                className={`badge ${cuisine === c.cuisine ? "badge-success" : "btn-secondary"}`}
                style={{ padding: "0.45rem 0.95rem", fontSize: "0.85rem", textDecoration: "none" }}
              >
                {c.cuisine}
              </Link>
            ))}
          </div>

          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Link
              href={buildFilterHref(cuisine, "rating")}
              className={`btn ${sort === "rating" ? "btn-primary" : "btn-secondary"}`}
              style={{ padding: "0.35rem 0.85rem", fontSize: "0.82rem" }}
            >
              Top Rated
            </Link>
            <Link
              href={buildFilterHref(cuisine, "fastest")}
              className={`btn ${sort === "fastest" ? "btn-primary" : "btn-secondary"}`}
              style={{ padding: "0.35rem 0.85rem", fontSize: "0.82rem" }}
            >
              Fastest Delivery
            </Link>
          </div>
        </div>

        {restaurants.length === 0 ? (
          <div className="glass-card" style={{ textAlign: "center", padding: "4rem 1.5rem" }}>
            <p style={{ color: "var(--color-text-muted)", fontSize: "1.15rem", marginBottom: "1.25rem" }}>
              No restaurants found matching your filter.
            </p>
            <Link href="/restaurants" className="btn btn-primary">
              Show All Restaurants
            </Link>
          </div>
        ) : (
          <div className="grid-responsive">
            {restaurants.map((restaurant) => (
              <Link
                href={`/restaurants/${restaurant.slug}`}
                key={restaurant.id}
                className="glass-card"
                style={{ display: "block", textDecoration: "none", color: "inherit", overflow: "hidden" }}
              >
                <div
                  style={{
                    height: "200px",
                    backgroundImage: `url(${restaurant.coverImage})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    position: "relative",
                  }}
                >
                  {restaurant.isPremium && (
                    <span
                      className="badge"
                      style={{ position: "absolute", top: "1rem", right: "1rem", background: "var(--color-primary)", color: "white" }}
                    >
                      Premium
                    </span>
                  )}
                </div>
                <div style={{ padding: "1.5rem" }}>
                  <h3 style={{ fontSize: "1.25rem", marginBottom: "0.5rem" }}>{restaurant.name}</h3>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "1rem",
                      color: "var(--color-text-muted)",
                      fontSize: "0.875rem",
                      marginBottom: "0.5rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: "0.25rem", color: "var(--color-accent)", fontWeight: 600 }}>
                      <Star size={16} fill="currentColor" /> {restaurant.rating.toFixed(1)}
                    </span>
                    <span style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      <Clock size={16} /> {restaurant.deliveryTime} mins
                    </span>
                    <span>{restaurant.cuisine}</span>
                  </div>
                  <div style={{ fontSize: "0.82rem", color: "var(--color-text-muted)" }}>
                    {restaurant._count.menuItems} dishes available &rarr;
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </main>
  );
}
