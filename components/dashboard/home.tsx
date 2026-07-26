'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, AlertTriangle, ShoppingCart, Pill } from 'lucide-react'

export function DashboardHome() {
  // Placeholder stats - will be replaced with real data
  const stats = [
    {
      title: 'Total Medicines',
      value: '0',
      description: 'Medicines in inventory',
      icon: Pill,
      color: 'bg-blue-500/10 text-blue-600',
    },
    {
      title: 'Low Stock Items',
      value: '0',
      description: 'Below minimum threshold',
      icon: TrendingUp,
      color: 'bg-orange-500/10 text-orange-600',
    },
    {
      title: 'Expiry Alerts',
      value: '0',
      description: 'Items expiring soon',
      icon: AlertTriangle,
      color: 'bg-red-500/10 text-red-600',
    },
    {
      title: 'Pending Orders',
      value: '0',
      description: 'Awaiting delivery',
      icon: ShoppingCart,
      color: 'bg-green-500/10 text-green-600',
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Welcome to MediStock AI</h1>
        <p className="text-muted-foreground mt-2">Manage your medicine inventory with intelligence and precision</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card key={stat.title} className="bg-card border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                  </div>
                  <div className={`p-2 rounded-lg ${stat.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Recent Activity */}
      <Card className="bg-card">
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Get started with MediStock AI</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button className="p-4 border rounded-lg hover:bg-muted transition-colors text-left">
              <p className="font-medium">Add New Medicine</p>
              <p className="text-sm text-muted-foreground">Start managing your inventory</p>
            </button>
            <button className="p-4 border rounded-lg hover:bg-muted transition-colors text-left">
              <p className="font-medium">View Reports</p>
              <p className="text-sm text-muted-foreground">Analyze inventory trends</p>
            </button>
            <button className="p-4 border rounded-lg hover:bg-muted transition-colors text-left">
              <p className="font-medium">Manage Suppliers</p>
              <p className="text-sm text-muted-foreground">Update supplier information</p>
            </button>
            <button className="p-4 border rounded-lg hover:bg-muted transition-colors text-left">
              <p className="font-medium">AI Insights</p>
              <p className="text-sm text-muted-foreground">Get smart recommendations</p>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
