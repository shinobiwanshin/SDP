import { NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin";

export async function GET() {
  try {
    const isUserAdmin = await isAdmin();
    return NextResponse.json({ isAdmin: isUserAdmin });
  } catch (error) {
    return NextResponse.json({ isAdmin: false });
  }
}
