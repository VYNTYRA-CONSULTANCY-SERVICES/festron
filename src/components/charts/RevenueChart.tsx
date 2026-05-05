
"use client"

import * as React from "react"
import { Line, LineChart, CartesianGrid, XAxis, Tooltip, ResponsiveContainer } from "recharts"
import { type Event } from "@/lib/data"
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart"

const chartConfig = {
  revenue: {
    label: "Revenue",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig

type RevenueChartProps = {
  events: Event[]
  registrations: { eventId: string }[]
}

export default function RevenueChart({ events, registrations }: RevenueChartProps) {
  const chartData = React.useMemo(() => {
    const revenueByDate = events
      .filter(event => !event.isFree && new Date(event.date) >= new Date())
      .sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .reduce((acc, event) => {
        const date = new Date(event.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        const eventRegistrations = registrations.filter(r => r.eventId === event.id).length
        const revenue = (event.price || 0) * eventRegistrations
        
        if (!acc[date]) {
          acc[date] = 0
        }
        acc[date] += revenue
        
        return acc
      }, {} as Record<string, number>)

    let cumulativeRevenue = 0;
    return Object.keys(revenueByDate).map(date => {
        cumulativeRevenue += revenueByDate[date];
        return { date, revenue: cumulativeRevenue }
    });

  }, [events, registrations])

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer>
        <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border) / 0.5)" />
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            tickFormatter={(value) => value}
            className="text-xs"
          />
          <Tooltip
            cursor={false}
            content={<ChartTooltipContent 
                indicator="line"
                labelFormatter={(value, payload) => `Date: ${payload[0]?.payload.date}`}
                formatter={(value) => `₹${Number(value).toLocaleString('en-IN')}`}
            />}
          />
          <Line
            dataKey="revenue"
            type="monotone"
            stroke="var(--color-revenue)"
            strokeWidth={2}
            dot={{
              r: 4,
              fill: "var(--color-revenue)",
              stroke: "hsl(var(--background))",
              strokeWidth: 2,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
