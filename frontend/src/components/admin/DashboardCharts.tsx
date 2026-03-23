"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Line, LineChart } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";

export function DashboardCharts({ chartData }: { chartData: any[] }) {
  const chartConfig = {
    revenue: {
      label: "Revenue",
      color: "hsl(var(--primary))",
    },
    sales: {
      label: "Sales Count",
      color: "hsl(var(--orange-500))", // Fallback color
    },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      {/* Revenue Chart */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif">Revenue Over Time</CardTitle>
          <CardDescription>Daily revenue for the last 7 days</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full pb-4">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tickMargin={10}
                  fontSize={12}
                  className="fill-muted-foreground font-medium"
                />
                <YAxis
                   tickFormatter={(value) => `$${value}`}
                   axisLine={false}
                   tickLine={false}
                   fontSize={12}
                   className="fill-muted-foreground font-medium"
                   width={60}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="revenue" fill="var(--color-revenue)" radius={[4, 4, 0, 0]} barSize={34} />
              </BarChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Sales Count Line Chart */}
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="font-serif">Sales Volume</CardTitle>
          <CardDescription>Number of total sales for the last 7 days</CardDescription>
        </CardHeader>
        <CardContent className="h-[300px] w-full pb-4">
          <ChartContainer config={chartConfig} className="h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tickMargin={10}
                  fontSize={12}
                  className="fill-muted-foreground font-medium"
                />
                <YAxis
                   axisLine={false}
                   tickLine={false}
                   fontSize={12}
                   className="fill-muted-foreground font-medium"
                   width={40}
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line type="monotone" strokeWidth={3} dataKey="sales" stroke="var(--color-revenue)" dot={{ fill: "var(--color-revenue)", r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
