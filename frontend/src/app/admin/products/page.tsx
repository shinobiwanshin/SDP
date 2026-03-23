import { db, products, categories } from "@/db";
import { eq, desc } from "drizzle-orm";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default async function AdminProductsPage() {
  const allProducts = await db
    .select({
      id: products.id,
      title: products.title,
      price: products.price,
      stock: products.stock,
      category: categories.name,
      createdAt: products.createdAt,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.createdAt));

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-serif font-bold tracking-tight">Products</h2>
          <p className="text-muted-foreground mt-1">Manage your store's inventory and catalog.</p>
        </div>
        <Link href="/admin/products/new">
          <Button className="gap-2 rounded-xl h-11 px-6 bg-primary text-primary-foreground font-bold shadow-md hover:shadow-lg transition-all active:scale-95">
            <span className="material-symbols-outlined text-sm">add</span> Add Product
          </Button>
        </Link>
      </div>

      <Card className="border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-bold tracking-widest">Product Title</th>
                <th className="px-6 py-4 font-bold tracking-widest">Category</th>
                <th className="px-6 py-4 font-bold tracking-widest">Price</th>
                <th className="px-6 py-4 font-bold tracking-widest">Stock</th>
                <th className="px-6 py-4 font-bold tracking-widest">Date Added</th>
                <th className="px-6 py-4 text-right font-bold tracking-widest">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {allProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">
                    No products found. Add your first product to get started.
                  </td>
                </tr>
              ) : null}
              {allProducts.map((p) => (
                <tr key={p.id} className="hover:bg-muted/10 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground">{p.title}</td>
                  <td className="px-6 py-4">
                     <span className="bg-primary/10 text-primary px-2 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase">{p.category || "Uncategorized"}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-foreground/80">${p.price}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase ${p.stock > 10 ? 'bg-green-500/10 text-green-500' : p.stock > 0 ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'}`}>
                      {p.stock} in stock
                    </span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{new Date(p.createdAt).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-lg text-muted-foreground hover:text-primary">
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
