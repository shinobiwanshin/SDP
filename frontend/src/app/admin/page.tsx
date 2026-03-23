import { db, products, rashiReports, astrologyReports, orders } from "@/db";
import { count, desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { DashboardCharts } from "@/components/admin/DashboardCharts";

export default async function AdminDashboard() {
  const [productsCount] = await db.select({ value: count() }).from(products);
  const [rashiReportsCount] = await db.select({ value: count() }).from(rashiReports);
  const [astrologyReportsCount] = await db.select({ value: count() }).from(astrologyReports);
  const [ordersCount] = await db.select({ value: count() }).from(orders);

  // Fetch recent orders
  const recentOrdersData = await db
    .select({
      id: orders.id,
      total: orders.total,
      status: orders.status,
      createdAt: orders.createdAt,
      shippingAddress: orders.shippingAddress
    })
    .from(orders)
    .orderBy(desc(orders.createdAt))
    .limit(5);

  // Fetch all orders to build a revenue chart (we limit to 500 for demo)
  const allOrders = await db.select({ total: orders.total, createdAt: orders.createdAt, status: orders.status }).from(orders).orderBy(desc(orders.createdAt)).limit(500);
  
  // Create last 7 days chart data
  const chartData = [];
  let totalRevenue = 0;
  
  for (let i = 6; i >= 0; i--) {
     const date = new Date();
     date.setDate(date.getDate() - i);
     date.setHours(0,0,0,0);
     const nextDate = new Date(date);
     nextDate.setDate(nextDate.getDate() + 1);

     const dayOrders = allOrders.filter(o => {
        const d = new Date(o.createdAt);
        return d >= date && d < nextDate && o.status !== "cancelled" && o.status !== "refunded";
     });

     const revenue = dayOrders.reduce((sum, o) => sum + Number(o.total), 0);
     
     chartData.push({
        date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        revenue: revenue,
        sales: dayOrders.length
     });
     totalRevenue += revenue;
  }

  const validOrdersForTotal = allOrders.filter(o => o.status !== "cancelled" && o.status !== "refunded");
  const overallRevenue = validOrdersForTotal.reduce((a,b)=>a+Number(b.total), 0);

  const stats = [
    { label: "Total Revenue", value: `$${overallRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, icon: "payments", color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Active Products", value: productsCount.value, icon: "inventory_2", color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Total Orders", value: ordersCount.value, icon: "shopping_cart", color: "text-violet-500", bg: "bg-violet-500/10" },
    { label: "Total Reports", value: rashiReportsCount.value + astrologyReportsCount.value, icon: "auto_awesome", color: "text-orange-500", bg: "bg-orange-500/10" },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 pb-12">
      <div>
        <h2 className="text-3xl font-serif font-bold tracking-tight">Dashboard Overview</h2>
        <p className="text-muted-foreground mt-1">Monitor your store's performance, inventory, and recent sales activities in real-time.</p>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <Card key={idx} className="border-border shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="p-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{stat.label}</p>
                <p className="text-3xl font-black mt-1 leading-none tracking-tight">{stat.value}</p>
              </div>
              <div className={`size-14 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center shrink-0`}>
                <span className="material-symbols-outlined text-3xl">{stat.icon}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <DashboardCharts chartData={chartData} />

      {/* Recent Sales Table */}
      <h3 className="font-serif text-2xl font-bold mt-12 mb-4">Recent Sales</h3>
      <Card className="border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-bold tracking-widest">Order ID</th>
                <th className="px-6 py-4 font-bold tracking-widest">Customer</th>
                <th className="px-6 py-4 font-bold tracking-widest">Amount</th>
                <th className="px-6 py-4 font-bold tracking-widest">Status</th>
                <th className="px-6 py-4 font-bold tracking-widest">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {recentOrdersData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">
                    No orders found.
                  </td>
                </tr>
              ) : null}
              {recentOrdersData.map((order) => {
                let statusColor = "bg-primary/10 text-primary";
                if (order.status === "paid" || order.status === "delivered" || order.status === "confirmed") statusColor = "bg-emerald-500/10 text-emerald-500";
                if (order.status === "cancelled" || order.status === "refunded") statusColor = "bg-red-500/10 text-red-500";
                if (order.status === "pending" || order.status === "processing" || order.status === "shipped") statusColor = "bg-amber-500/10 text-amber-500";

                return (
                  <tr key={order.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-mono text-xs opacity-70">
                      {order.id.split('-')[0]}
                    </td>
                    <td className="px-6 py-4 font-medium text-foreground">
                       {order.shippingAddress?.name || "Anonymous Guest"}
                    </td>
                    <td className="px-6 py-4 font-bold tracking-wide">
                       ${Number(order.total).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-black tracking-widest uppercase ${statusColor}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-muted-foreground text-xs font-medium">
                      {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "numeric" })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      
    </div>
  );
}
