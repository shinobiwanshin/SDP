import { db, categories } from "@/db";
import { CreateProductForm } from "@/components/admin/CreateProductForm";

export default async function NewProductPage() {
  const allCategories = await db.select().from(categories);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-3xl font-serif font-bold tracking-tight">Add New Product</h2>
        <p className="text-muted-foreground mt-1">Fill out the details below to add a new spiritual item to the catalog.</p>
      </div>
      
      <CreateProductForm categories={allCategories} />
    </div>
  );
}
