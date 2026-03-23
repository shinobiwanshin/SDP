import { NextRequest, NextResponse } from "next/server";
import { db, products } from "@/db";
import { isAdmin } from "@/lib/admin";

export async function POST(request: NextRequest) {
  try {
    const isUserAdmin = await isAdmin();
    if (!isUserAdmin) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      title, slug, description, price, originalPrice, images, categoryId,
      stock, isLabCertified, benefits, zodiacCompatibility, productType,
      howToWearBestDay, howToWearBestTime, howToWearMantra
    } = body;

    if (!title || !slug || !price) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const newProduct = await db.insert(products).values({
      title,
      slug,
      description: description || null,
      price: price.toString(),
      originalPrice: originalPrice ? originalPrice.toString() : null,
      images: images && Array.isArray(images) ? images : [],
      categoryId: categoryId || null,
      stock: Number(stock) || 0,
      isLabCertified: !!isLabCertified,
      benefits: benefits && Array.isArray(benefits) ? benefits : [],
      zodiacCompatibility: zodiacCompatibility && Array.isArray(zodiacCompatibility) ? zodiacCompatibility : [],
      productType: productType || "product",
      howToWear: {
        bestDay: howToWearBestDay || "",
        bestTime: howToWearBestTime || "",
        mantra: howToWearMantra || ""
      }
    }).returning();

    return NextResponse.json({ product: newProduct[0] }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating product:", error);
    if (error.code === "23505") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
