
"use client"

import * as React from "react"
import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts"
import { type Event } from "@/lib/data"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from "@/components/ui/chart"

const chartConfig = {
  Spiritual: {
    label: "Spiritual",
    color: "hsl(var(--chart-1))",
  },
  Cultural: {
    label: "Cultural",
    color: "hsl(var(--chart-2))",
  },
  Technical: {
    label: "Technical",
    color: "hsl(var(--chart-3))",
  },
} satisfies ChartConfig

type EventPopularityChartProps = {
  events: Event[]
}

export default function EventPopularityChart({ events }: EventPopularityChartProps) {
  const chartData = React.useMemo(() => {
    const categoryCounts = events.reduce((acc, event) => {
      acc[event.category] = (acc[event.category] || 0) + 1
      return acc
    }, {} as Record<string, number>)

    return Object.keys(categoryCounts).map(category => ({
      category,
      count: categoryCounts[category],
      fill: chartConfig[category as keyof typeof chartConfig]?.color || 'hsl(var(--chart-4))'
    }))
  }, [events])

  return (
    <ChartContainer
      config={chartConfig}
      className="mx-auto aspect-square h-[250px]"
    >
      <ResponsiveContainer>
        <PieChart>
          <ChartTooltip
            cursor={false}
            content={<ChartTooltipContent hideLabel />}
          />
          <Pie
            data={chartData}
            dataKey="count"
            nameKey="category"
            innerRadius={60}
            strokeWidth={5}
          >
             {chartData.map((entry) => (
                <Cell key={`cell-${entry.category}`} fill={entry.fill} />
            ))}
          </Pie>
           <ChartLegend
            content={<ChartLegendContent nameKey="category" />}
            className="-mt-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
          />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
