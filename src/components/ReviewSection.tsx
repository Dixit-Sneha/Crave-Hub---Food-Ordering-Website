"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";

type ReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  userName: string;
};

export function ReviewSection({
  restaurantId,
  initialReviews,
}: {
  restaurantId: string;
  initialReviews: ReviewItem[];
}) {
  const { status } = useSession();
  const router = useRouter();
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, rating, comment }),
      });
      const data = (await res.json()) as {
        error?: string;
        review?: { id: string; rating: number; comment: string; createdAt: string; user?: { name?: string | null } };
      };
      if (!res.ok || !data.review) {
        setError(data.error || "Could not submit review.");
        return;
      }
      setReviews((prev) => [
        {
          id: data.review!.id,
          rating: data.review!.rating,
          comment: data.review!.comment,
          createdAt: data.review!.createdAt,
          userName: data.review!.user?.name || "Customer",
        },
        ...prev,
      ]);
      setComment("");
      setRating(5);
      router.refresh();
    } catch {
      setError("Network error submitting review.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section style={{ marginTop: "3rem" }}>
      <h3
        style={{
          fontSize: "1.75rem",
          marginBottom: "1.5rem",
          paddingBottom: "0.5rem",
          borderBottom: "2px solid var(--color-border)",
        }}
      >
        Customer Reviews ({reviews.length})
      </h3>

      {status === "authenticated" && (
        <form onSubmit={handleSubmit} className="glass-card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem", flexWrap: "wrap" }}>
            <label htmlFor="review-rating" className="form-label" style={{ marginBottom: 0 }}>
              Your Rating
            </label>
            <select
              id="review-rating"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="input-glass"
              style={{ width: "auto" }}
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>
                  {n} Star{n > 1 ? "s" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <textarea
              className="input-glass"
              rows={2}
              placeholder="Share your experience with this restaurant..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              minLength={3}
            />
          </div>
          {error && <span className="error-text" style={{ marginBottom: "0.75rem" }}>{error}</span>}
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Posting..." : "Post Review"}
          </button>
        </form>
      )}

      {reviews.length === 0 ? (
        <p style={{ color: "var(--color-text-muted)" }}>No reviews yet. Be the first to review this restaurant.</p>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {reviews.map((rev) => (
            <div key={rev.id} className="glass-card" style={{ padding: "1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <strong>{rev.userName}</strong>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem", color: "var(--color-accent)", fontWeight: 700 }}>
                  <Star size={16} fill="currentColor" /> {rev.rating}/5
                </span>
              </div>
              <p style={{ color: "var(--color-text-muted)", fontSize: "0.95rem" }}>{rev.comment}</p>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
