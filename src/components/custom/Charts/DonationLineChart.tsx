"use client";

import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';

interface LineChartData {
  name: string;
  count: number;
}

interface DonationLineChartProps {
  data: LineChartData[];
  title?: string;
  dataKey?: string;
  color?: string;
}

export default function DonationLineChart({ 
  data, 
  title = "Activity", 
  dataKey = "count",
  color = "#ef4444" // Default to red-500
}: DonationLineChartProps) {
  
  if (!data || data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400">
        <p className="text-sm font-medium">No trend data available.</p>
        <p className="text-xs">Activity will appear here over time.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full min-h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{
            top: 10,
            right: 10,
            left: -20, // Pull left to save space since YAxis labels take space
            bottom: 0,
          }}
        >
          <defs>
            <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis 
            dataKey="name" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            dy={10}
          />
          <YAxis 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 12, fill: '#6b7280' }}
            allowDecimals={false}
          />
          <Tooltip 
            contentStyle={{ 
              borderRadius: '12px', 
              border: 'none', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              fontWeight: 'bold'
            }}
            labelStyle={{ color: '#6b7280', fontWeight: 'normal', marginBottom: '4px' }}
          />
          <Area 
            type="monotone" 
            dataKey={dataKey} 
            name={title}
            stroke={color} 
            strokeWidth={3}
            fillOpacity={1} 
            fill="url(#colorGradient)" 
            animationDuration={1500}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
