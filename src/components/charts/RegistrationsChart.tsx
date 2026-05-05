
"use client"

import * as React from "react"
import { Bar, BarChart, CartesianGrid, XAxis, Tooltip, ResponsiveContainer } from "recharts"
import { type Event } from "@/lib/data"
import { ChartConfig, ChartContainer, ChartTooltipContent } from "@/components/ui/chart"
import { Card } from "../ui/card"

const chartConfig = {
  registrations: {
    label: "Registrations",
    color: "hsl(var(--chart-2))",
  },
} satisfies ChartConfig

type RegistrationsChartProps = {
  events: Event[]
  registrations: { eventId: string }[]
}

export default function RegistrationsChart({ events, registrations }: RegistrationsChartProps) {
  const chartData = React.useMemo(() => {
    return events
        .filter(event => new Date(event.date) >= new Date()) // Only upcoming events
        .map(event => ({
            event: event.title,
            registrations: registrations.filter(r => r.eventId === event.id).length,
        }))
        .sort((a,b) => b.registrations - a.registrations);
  }, [events, registrations])

  if (chartData.length === 0) {
    return (
        <Card className="flex items-center justify-center h-[250px] border-dashed">
            <p className="text-muted-foreground">No data for upcoming events.</p>
        </Card>
    )
  }

  return (
    <ChartContainer config={chartConfig} className="h-[250px] w-full">
      <ResponsiveContainer>
        <BarChart 
            data={chartData} 
            margin={{ top: 5, right: 20, left: -10, bottom: 0 }}
            layout="vertical"
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="hsl(var(--border) / 0.5)" />
          <XAxis type="number" hide />
          <XAxis 
            dataKey="event"
            type="category"
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            className="text-xs"
            scale="band"
          />
          <Tooltip
            cursor={{fill: 'hsl(var(--accent))', radius: 4}}
            content={<ChartTooltipContent 
                indicator="dot" 
                formatter={(value, name, props) => `${props.payload.event}: ${value} registrations`}
                labelClassName="sr-only"
                />}
          />
          <Bar 
            dataKey="registrations" 
            fill="var(--color-registrations)" 
            radius={4} 
            layout="vertical"
        />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  )
}
