import { ReactNode } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/admin";
import { UserButton } from "@clerk/nextjs";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const isUserAdmin = await isAdmin();
  
  if (!isUserAdmin) {
    redirect("/"); // Redirect unauthorized users
  }

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-card border-r border-border md:min-h-screen p-6 flex flex-col gap-6 shadow-sm z-10 relative">
        <div className="flex items-center gap-3 text-primary">
          <span className="material-symbols-outlined text-4xl">admin_panel_settings</span>
          <div>
              <h1 className="font-serif font-bold text-xl tracking-wider leading-tight">Admin</h1>
              <p className="text-[10px] uppercase font-black tracking-widest text-muted-foreground">Command Center</p>
          </div>
        </div>
        <nav className="flex-1 space-y-2 mt-4">
          <Link href="/admin" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm text-foreground/80 group">
            <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform">dashboard</span> Dashboard
          </Link>
          <Link href="/admin/products" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm text-foreground/80 group">
            <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform">inventory_2</span> Products
          </Link>
          <Link href="/admin/reports" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm text-foreground/80 group">
            <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform">description</span> Reports
          </Link>
          <Link href="/" className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-primary/5 hover:text-primary transition-all font-bold text-sm text-foreground/80 group">
            <span className="material-symbols-outlined text-[22px] group-hover:scale-110 transition-transform">home</span> Live Site
          </Link>
        </nav>
        <div className="mt-auto pt-6 border-t border-border flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Logged in</span>
            <UserButton afterSignOutUrl="/" />
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-12 max-w-[1600px] w-full mx-auto">
        {children}
      </main>
    </div>
  );
}
