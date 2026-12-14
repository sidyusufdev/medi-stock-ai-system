'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { TrendingUp, AlertTriangle, ShoppingCart, Pill, BarChart3, Plus } from 'lucide-react'
import { getUserSettings } from '@/app/actions/auth'
import { getExpiryAlerts, getLowStockMedicines, getMedicines } from '@/app/actions/medicines'

interface DashboardHomeProps {
  onNavigate: (page: 'medicines' | 'inventory' | 'expiry' | 'purchases' | 'reports' | 'ai' | 'settings') => void
  onAddMedicine: () => void
}

export function DashboardHome({ onNavigate, onAddMedicine }: DashboardHomeProps) {
  const [totalMedicines, setTotalMedicines] = useState(0)
  const [lowStockItems, setLowStockItems] = useState(0)
  const [expiryItems, setExpiryItems] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getMedicines(), getLowStockMedicines(), getUserSettings()])
      .then(async ([medicines, lowStock, settings]) => {
        const expiry = await getExpiryAlerts(settings.expiryAlertDays ?? 30)
        setTotalMedicines(medicines.length)
        setLowStockItems(lowStock.length)
        setExpiryItems(expiry.length)
      })
      .catch((error) => {
        console.error('Error loading dashboard summary:', error)
      })
      .finally(() => setLoading(false))
  }, [])

  const stats = [
    {
      title: 'Total Medicines',
      value: loading ? '...' : String(totalMedicines),
      description: 'Medicines in inventory',
      icon: Pill,
      gradient: 'from-blue-500 to-cyan-400',
      bgLight: 'bg-blue-50 dark:bg-blue-950/30',
      borderColor: 'border-blue-200 dark:border-blue-800',
    },
    {
      title: 'Low Stock Items',
      value: loading ? '...' : String(lowStockItems),
      description: 'Below minimum threshold',
      icon: TrendingUp,
      gradient: 'from-orange-500 to-amber-400',
      bgLight: 'bg-orange-50 dark:bg-orange-950/30',
      borderColor: 'border-orange-200 dark:border-orange-800',
    },
    {
      title: 'Expiry Alerts',
      value: loading ? '...' : String(expiryItems),
      description: 'Items expiring soon',
      icon: AlertTriangle,
      gradient: 'from-red-500 to-rose-400',
      bgLight: 'bg-red-50 dark:bg-red-950/30',
      borderColor: 'border-red-200 dark:border-red-800',
    },
    {
      title: 'Pending Orders',
      value: '0',
      description: 'Awaiting delivery',
      icon: ShoppingCart,
      gradient: 'from-emerald-500 to-teal-400',
      bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
      borderColor: 'border-emerald-200 dark:border-emerald-800',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl border border-teal-200/70 bg-gradient-to-r from-teal-600 via-emerald-600 to-cyan-600 px-5 py-6 text-white shadow-lg shadow-teal-900/10 sm:px-7">
        <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full border-[30px] border-white/10" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-teal-50">MediStock AI overview</p>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Welcome to your inventory</h1>
            <p className="mt-2 max-w-xl text-sm text-teal-50/90 sm:text-base">
              Keep medicine levels accurate and restock the right items at the right time.
            </p>
          </div>
          <Button
            onClick={onAddMedicine}
            className="w-full shrink-0 gap-2 border border-white/30 bg-white text-teal-700 shadow-md hover:bg-teal-50 sm:w-auto"
          >
            <Plus className="h-4 w-4" />
            Add Medicine
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <Card
              key={stat.title}
              className={`${stat.bgLight} ${stat.borderColor} border-2 overflow-hidden relative group hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300`}
            >
              {/* Gradient accent bar at top */}
              <div className={`h-1 w-full bg-gradient-to-r ${stat.gradient}`} />
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <p className="text-xs text-muted-foreground mt-1">{stat.description}</p>
                  </div>
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} text-white shadow-md group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card className="bg-card border overflow-hidden">
        <div className="h-1 w-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400" />
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          <CardDescription>Get started with MediStock AI</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button onClick={onAddMedicine} className="group p-4 border-2 border-blue-200/60 dark:border-blue-800/40 rounded-xl hover:border-blue-400 dark:hover:border-blue-600 bg-gradient-to-br from-blue-50/50 to-transparent dark:from-blue-950/20 dark:to-transparent hover:shadow-md hover:shadow-blue-500/10 transition-all duration-300 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <Pill className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Add New Medicine</p>
                  <p className="text-sm text-muted-foreground">Start managing your inventory</p>
                </div>
              </div>
            </button>
            <button onClick={() => onNavigate('reports')} className="group p-4 border-2 border-emerald-200/60 dark:border-emerald-800/40 rounded-xl hover:border-emerald-400 dark:hover:border-emerald-600 bg-gradient-to-br from-emerald-50/50 to-transparent dark:from-emerald-950/20 dark:to-transparent hover:shadow-md hover:shadow-emerald-500/10 transition-all duration-300 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-400 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">View Reports</p>
                  <p className="text-sm text-muted-foreground">Analyze inventory trends</p>
                </div>
              </div>
            </button>
            <button onClick={() => onNavigate('purchases')} className="group p-4 border-2 border-purple-200/60 dark:border-purple-800/40 rounded-xl hover:border-purple-400 dark:hover:border-purple-600 bg-gradient-to-br from-purple-50/50 to-transparent dark:from-purple-950/20 dark:to-transparent hover:shadow-md hover:shadow-purple-500/10 transition-all duration-300 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-violet-400 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <ShoppingCart className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Manage Suppliers</p>
                  <p className="text-sm text-muted-foreground">Update supplier information</p>
                </div>
              </div>
            </button>
            <button onClick={() => onNavigate('ai')} className="group p-4 border-2 border-amber-200/60 dark:border-amber-800/40 rounded-xl hover:border-amber-400 dark:hover:border-amber-600 bg-gradient-to-br from-amber-50/50 to-transparent dark:from-amber-950/20 dark:to-transparent hover:shadow-md hover:shadow-amber-500/10 transition-all duration-300 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-400 flex items-center justify-center text-white shadow-sm group-hover:scale-110 transition-transform duration-300">
                  <TrendingUp className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">AI Insights</p>
                  <p className="text-sm text-muted-foreground">Get smart recommendations</p>
                </div>
              </div>
            </button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
