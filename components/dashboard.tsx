'use client'

import { useState, useEffect } from 'react'
import { LogOut, LayoutDashboard, Pill, TrendingUp, AlertTriangle, ShoppingCart, BarChart3, Settings, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sidebar, SidebarContent, SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarProvider } from '@/components/ui/sidebar'
import { DashboardHome } from '@/components/dashboard/home'
import { MedicinesPage } from '@/components/dashboard/medicines'
import { InventoryPage } from '@/components/dashboard/inventory'
import { ExpiryPage } from '@/components/dashboard/expiry'
import { ReportsPage } from '@/components/dashboard/reports'
import { AIInsightsPage } from '@/components/dashboard/ai-insights'
import { SettingsPage } from '@/components/dashboard/settings'
import { SuppliersPage } from '@/components/dashboard/suppliers'
import { authClient } from '@/lib/auth-client'
import { getUserRole, initializeUserAccount } from '@/app/actions/auth'
import { getExpiryAlerts, getLowStockMedicines } from '@/app/actions/medicines'

interface DashboardProps {
  user?: {
    id: string
    name?: string | null
    email?: string | null
    image?: string | null
  } | null
}

const fallbackUser = {
  id: 'guest-user',
  name: 'Guest User',
  email: 'guest@medistock.local',
}

export function Dashboard({ user: initialUser }: DashboardProps) {
  type DashboardPage = 'home' | 'medicines' | 'inventory' | 'expiry' | 'purchases' | 'reports' | 'ai' | 'settings'
  const [currentPage, setCurrentPage] = useState<DashboardPage>('home')
  const [addMedicineRequest, setAddMedicineRequest] = useState(0)
  const [user, setUser] = useState(initialUser ?? fallbackUser)
  const [loading, setLoading] = useState(!initialUser)
  const [role, setRole] = useState<'admin' | 'staff'>('admin')
  const [notifications, setNotifications] = useState({
    lowStock: 0,
    expiry: 0,
  })

  useEffect(() => {
    // If user is already provided via props, no need to fetch session
    if (initialUser) {
      setUser(initialUser)
      void initializeUserAccount()
        .then(() => getUserRole())
        .then((userRole) => setRole(userRole?.role === 'staff' ? 'staff' : 'admin'))
        .catch(() => setRole('admin'))
      setLoading(false)
      return
    }

    const fetchSession = async () => {
      try {
        const session = await authClient.getSession()
        if (session.data?.user) {
          setUser(session.data.user)
          void initializeUserAccount()
            .then(() => getUserRole())
            .then((userRole) => setRole(userRole?.role === 'staff' ? 'staff' : 'admin'))
            .catch(() => setRole('admin'))
        } else {
          setUser(fallbackUser)
        }
      } catch (error) {
        console.error('Failed to fetch session:', error)
        setUser(fallbackUser)
      } finally {
        setLoading(false)
      }
    }

    fetchSession()
  }, [initialUser])

  useEffect(() => {
    const savedTheme = localStorage.getItem('medistock-theme')
    if (savedTheme === 'dark') document.documentElement.classList.add('dark')
    if (savedTheme === 'light') document.documentElement.classList.remove('dark')

    Promise.all([getLowStockMedicines(), getExpiryAlerts(90)])
      .then(([lowStock, expiry]) => setNotifications({
        lowStock: lowStock.length,
        expiry: expiry.length,
      }))
      .catch((error) => console.error('Error loading notifications:', error))
  }, [])

  const handleLogout = async () => {
    try {
      await authClient.signOut()
    } catch (error) {
      console.error('Failed to sign out:', error)
    } finally {
      setUser(fallbackUser)
    }
  }

  const navItems = [
    { id: 'home', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'medicines', label: 'Medicines', icon: Pill },
    { id: 'inventory', label: 'Inventory', icon: TrendingUp },
    { id: 'expiry', label: 'Expiry Alerts', icon: AlertTriangle },
    { id: 'purchases', label: 'Suppliers', icon: ShoppingCart },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'ai', label: 'AI Insights', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-muted-foreground">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-gradient-to-br from-teal-50/40 via-white to-amber-50/30 dark:from-teal-950/20 dark:via-slate-950 dark:to-amber-950/20">
        {/* Sidebar */}
        <Sidebar className="border-r-0">
          <div className="px-4 py-6 border-b border-sidebar-border/50 bg-gradient-to-r from-teal-600/20 to-emerald-600/10">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                M
              </div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-teal-200 to-emerald-200 bg-clip-text text-transparent">MediStock AI</h1>
            </div>
            <p className="text-xs text-sidebar-foreground/70 ml-10">Medicine Inventory</p>
          </div>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-sidebar-foreground/60">Main</SidebarGroupLabel>
              <SidebarMenu>
                {navItems.slice(0, 3).map((item) => {
                  const Icon = item.icon
                  const isActive = currentPage === item.id
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setCurrentPage(item.id as DashboardPage)}
                        isActive={isActive}
                        className={
                          isActive
                            ? 'bg-gradient-to-r from-teal-500/30 to-emerald-500/20 text-sidebar-primary-foreground font-medium shadow-sm'
                            : 'text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                        }
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-teal-300' : ''}`} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-sidebar-foreground/60">Management</SidebarGroupLabel>
              <SidebarMenu>
                {navItems.slice(3, 7).map((item) => {
                  const Icon = item.icon
                  const isActive = currentPage === item.id
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setCurrentPage(item.id as DashboardPage)}
                        isActive={isActive}
                        className={
                          isActive
                            ? 'bg-gradient-to-r from-teal-500/30 to-emerald-500/20 text-sidebar-primary-foreground font-medium shadow-sm'
                            : 'text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                        }
                      >
                        <Icon className={`w-4 h-4 ${isActive ? 'text-teal-300' : ''}`} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-sidebar-foreground/60">Other</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setCurrentPage('settings')}
                    isActive={currentPage === 'settings'}
                    className={
                      currentPage === 'settings'
                        ? 'bg-gradient-to-r from-teal-500/30 to-emerald-500/20 text-sidebar-primary-foreground font-medium shadow-sm'
                        : 'text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                    }
                  >
                    <Settings className={`w-4 h-4 ${currentPage === 'settings' ? 'text-teal-300' : ''}`} />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="border-b border-border/50 bg-white/60 dark:bg-slate-950/60 backdrop-blur-md px-6 py-3 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <div className="w-1.5 h-8 rounded-full bg-gradient-to-b from-teal-400 to-emerald-500"></div>
              <h2 className="text-xl font-semibold bg-gradient-to-r from-teal-700 to-emerald-600 dark:from-teal-300 dark:to-emerald-300 bg-clip-text text-transparent">
                {navItems.find((item) => item.id === currentPage)?.label || 'Dashboard'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button variant="ghost" size="sm" className="relative h-9 w-9 p-0" aria-label="Notifications">
                      <Bell className="h-4 w-4" />
                      {(notifications.lowStock + notifications.expiry) > 0 && (
                        <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                          {notifications.lowStock + notifications.expiry}
                        </span>
                      )}
                    </Button>
                  }
                />
                <DropdownMenuContent align="end" className="w-72">
                  <DropdownMenuLabel>Inventory Notifications</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setCurrentPage('medicines')} className="items-start py-3">
                    <AlertTriangle className="mr-2 mt-0.5 h-4 w-4 text-amber-600" />
                    <div>
                      <p className="font-medium">Low stock</p>
                      <p className="text-xs text-muted-foreground">{notifications.lowStock} medicine(s) need restocking</p>
                    </div>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setCurrentPage('expiry')} className="items-start py-3">
                    <AlertTriangle className="mr-2 mt-0.5 h-4 w-4 text-red-600" />
                    <div>
                      <p className="font-medium">Expiry alerts</p>
                      <p className="text-xs text-muted-foreground">{notifications.expiry} medicine(s) expire within 90 days</p>
                    </div>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" className="relative w-8 h-8 rounded-full p-0 ring-2 ring-teal-500/20 hover:ring-teal-500/40 transition-all">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-gradient-to-br from-teal-400 to-emerald-500 text-white font-semibold">
                        {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                }
              />
              <DropdownMenuContent align="end" className="border-teal-200/50 dark:border-teal-800/50">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name || user.email}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    <p className="text-xs font-medium capitalize text-teal-700">{role} access</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer focus:text-red-700 focus:bg-red-50 dark:focus:bg-red-950/30">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            </div>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-auto p-6">
            {currentPage === 'home' && (
              <DashboardHome
                onNavigate={(page) => setCurrentPage(page)}
                onAddMedicine={() => {
                  setAddMedicineRequest((request) => request + 1)
                  setCurrentPage('medicines')
                }}
              />
            )}
            {currentPage === 'medicines' && <MedicinesPage addMedicineRequest={addMedicineRequest} readOnly={role === 'staff'} />}
            {currentPage === 'inventory' && <InventoryPage />}
            {currentPage === 'purchases' && <SuppliersPage readOnly={role === 'staff'} />}
            {currentPage === 'expiry' && <ExpiryPage />}
            {currentPage === 'reports' && <ReportsPage />}
            {currentPage === 'ai' && <AIInsightsPage />}
            {currentPage === 'settings' && <SettingsPage />}
          </main>
        </div>
      </div>
    </SidebarProvider>
  )
}
