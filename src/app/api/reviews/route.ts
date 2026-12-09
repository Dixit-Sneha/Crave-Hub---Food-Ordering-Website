import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { createReviewSchema } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const raw = await req.json();
    const { restaurantId, rating, comment } = createReviewSchema.parse(raw);

    const restaurant = await db.restaurant.findUnique({
      where: { id: restaurantId },
      select: { id: true },
    });
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    const result = await db.$transaction(async (tx) => {
      const review = await tx.review.create({
        data: {
          userId: session.user.id,
          restaurantId,
          rating,
          comment,
        },
        include: {
          user: { select: { name: true } },
        },
      });

      const agg = await tx.review.aggregate({
        where: { restaurantId },
        _avg: { rating: true },
      });

      const updatedRating =
        agg._avg.rating !== null ? Math.round(agg._avg.rating * 10) / 10 : rating;

      await tx.restaurant.update({
        where: { id: restaurantId },
        data: { rating: updatedRating },
      });

      return { review, updatedRating };
    });

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid review input", details: error.issues },
        { status: 400 }
      );
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Malformed JSON body" }, { status: 400 });
    }
    console.error("Create review error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
