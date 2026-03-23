import { NextRequest, NextResponse } from "next/server";
import { db, reviews, products } from "@/db";
import { eq, desc, avg, count, sql, and } from "drizzle-orm";
import { auth, clerkClient } from "@clerk/nextjs/server";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const productId = searchParams.get("productId");

    if (!productId) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const MAX_LIMIT = 50;
    const limitParam = searchParams.get("limit");
    const pageParam = searchParams.get("page");
    const limit = limitParam
      ? Math.max(1, Math.min(parseInt(limitParam) || 10, MAX_LIMIT))
      : 10;
    const page = pageParam ? Math.max(1, parseInt(pageParam) || 1) : 1;
    const offset = (page - 1) * limit;

    // Fetch total reviews count for pagination
    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(reviews)
      .where(eq(reviews.productId, productId));
    
    const total = Number(totalResult?.count || 0);

    // Fetch reviews without joining users table
    const result = await db
      .select({
        id: reviews.id,
        userId: reviews.userId,
        rating: reviews.rating,
        title: reviews.title,
        content: reviews.content,
        isVerifiedPurchase: reviews.isVerifiedPurchase,
        createdAt: reviews.createdAt,
      })
      .from(reviews)
      .where(eq(reviews.productId, productId))
      .orderBy(desc(reviews.createdAt))
      .limit(limit)
      .offset(offset);

    // Fetch user details from Clerk
    const uniqueUserIds = Array.from(new Set(result.map((r) => r.userId)));
    let clerkUsersData: any[] = [];

    if (uniqueUserIds.length > 0) {
      const client = await clerkClient();
      const userList = await client.users.getUserList({
        userId: uniqueUserIds,
      });
      clerkUsersData = userList.data;
    }

    // Map Clerk users to reviews
    const reviewsWithUsers = result.map((review) => {
      const clerkUser = clerkUsersData.find((u) => u.id === review.userId);
      return {
        id: review.id,
        rating: review.rating,
        title: review.title,
        content: review.content,
        isVerifiedPurchase: review.isVerifiedPurchase,
        createdAt: review.createdAt,
        user: clerkUser
          ? {
              firstName: clerkUser.firstName,
              lastName: clerkUser.lastName,
              imageUrl: clerkUser.imageUrl,
            }
          : null,
      };
    });

    return NextResponse.json({
      reviews: reviewsWithUsers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching reviews:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, rating, title, content } = body;

    // rating is usually numeric, ensure it's coerced
    const numericRating = Number(rating);

    if (!productId || isNaN(numericRating) || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { error: "Missing required fields or invalid rating" },
        { status: 400 }
      );
    }

    // 2. Check if user already reviewed this product
    const [existingReview] = await db
        .select()
        .from(reviews)
        .where(and(eq(reviews.userId, userId), eq(reviews.productId, productId)));
    
    if (existingReview) {
        return NextResponse.json(
            { error: "You have already reviewed this product" },
            { status: 400 }
        );
    }

    // Optional: check if verified purchase here (we default to false for now, as anyone can review)
    const isVerifiedPurchase = false; 

    // 3. Insert the review
    const [newReview] = await db
      .insert(reviews)
      .values({
        userId,
        productId,
        rating: numericRating,
        title: title || "",
        content: content || "",
        isVerifiedPurchase,
      })
      .returning();

    // 4. Update the product's average rating and reviews count
    const [stats] = await db
        .select({
            avgRating: avg(reviews.rating),
            totalReviews: count(reviews.id)
        })
        .from(reviews)
        .where(eq(reviews.productId, productId));
    
    if (stats) {
        const newAvg = stats.avgRating ? Number(stats.avgRating).toFixed(1) : "0";
        const newCount = stats.totalReviews ? Number(stats.totalReviews) : 0;
        
        await db
            .update(products)
            .set({
                rating: newAvg,
                reviewsCount: newCount,
                updatedAt: new Date(),
            })
            .where(eq(products.id, productId));
    }

    return NextResponse.json(newReview, { status: 201 });
  } catch (error: any) {
    console.error("Error creating review:", error);
    
    // Check if error is due to unique constraint (user already reviewed)
    if (error.code === "23505") {
       return NextResponse.json({ error: "You have already reviewed this product" }, { status: 400 });
    }

    return NextResponse.json(
      { error: "Failed to create review" },
      { status: 500 }
    );
  }
}
