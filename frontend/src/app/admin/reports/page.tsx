import { db, astrologyReports } from "@/db";
import { desc } from "drizzle-orm";
import { Card } from "@/components/ui/card";

export default async function AdminReportsPage() {
  const allReports = await db
    .select({
      id: astrologyReports.id,
      userId: astrologyReports.userId,
      reportType: astrologyReports.reportType,
      createdAt: astrologyReports.createdAt,
    })
    .from(astrologyReports)
    .orderBy(desc(astrologyReports.createdAt))
    .limit(20);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
      <div>
        <h2 className="text-3xl font-serif font-bold tracking-tight">Recent Reports</h2>
        <p className="text-muted-foreground mt-1">View the latest astrology and compatibility reports generated.</p>
      </div>
      
      <Card className="border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border">
              <tr>
                <th className="px-6 py-4 font-bold tracking-widest">Report ID</th>
                <th className="px-6 py-4 font-bold tracking-widest">User ID</th>
                <th className="px-6 py-4 font-bold tracking-widest">Type</th>
                <th className="px-6 py-4 font-bold tracking-widest">Date Generated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {allReports.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                    No reports generated yet.
                  </td>
                </tr>
              ) : null}
              {allReports.map((r) => (
                <tr key={r.id} className="hover:bg-muted/10 transition-colors">
                  <td className="px-6 py-4 font-medium text-foreground text-xs opacity-70 break-all max-w-[150px]">{r.id}</td>
                  <td className="px-6 py-4 font-medium text-xs opacity-70 break-all max-w-[150px]">{r.userId}</td>
                  <td className="px-6 py-4">
                     <span className="bg-orange-500/10 text-orange-500 px-2 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase">{r.reportType}</span>
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{new Date(r.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
