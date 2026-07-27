'use client'

import { useState, useEffect } from 'react'
import { LogOut, LayoutDashboard, Pill, TrendingUp, AlertTriangle, ShoppingCart, BarChart3, Settings } from 'lucide-react'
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
import { authClient } from '@/lib/auth-client'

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
  const [currentPage, setCurrentPage] = useState<'home' | 'medicines' | 'inventory' | 'expiry' | 'purchases' | 'reports' | 'ai' | 'settings'>('home')
  const [user, setUser] = useState(initialUser ?? fallbackUser)
  const [loading, setLoading] = useState(!initialUser)

  useEffect(() => {
    // If user is already provided via props, no need to fetch session
    if (initialUser) {
      setUser(initialUser)
      setLoading(false)
      return
    }

    const fetchSession = async () => {
      try {
        const session = await authClient.getSession()
        if (session?.user) {
          setUser(session.user as any)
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
    { id: 'purchases', label: 'Purchases', icon: ShoppingCart },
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
      <div className="flex h-screen w-full bg-background">
        {/* Sidebar */}
        <Sidebar className="border-r">
          <div className="px-4 py-6 border-b">
            <h1 className="text-xl font-bold">MediStock AI</h1>
            <p className="text-xs text-muted-foreground">Medicine Inventory</p>
          </div>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Main</SidebarGroupLabel>
              <SidebarMenu>
                {navItems.slice(0, 3).map((item) => {
                  const Icon = item.icon
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setCurrentPage(item.id as any)}
                        isActive={currentPage === item.id}
                        className={currentPage === item.id ? 'bg-primary text-primary-foreground' : ''}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Management</SidebarGroupLabel>
              <SidebarMenu>
                {navItems.slice(3, 7).map((item) => {
                  const Icon = item.icon
                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => setCurrentPage(item.id as any)}
                        isActive={currentPage === item.id}
                        className={currentPage === item.id ? 'bg-primary text-primary-foreground' : ''}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  )
                })}
              </SidebarMenu>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel>Other</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    onClick={() => setCurrentPage('settings')}
                    isActive={currentPage === 'settings'}
                    className={currentPage === 'settings' ? 'bg-primary text-primary-foreground' : ''}
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Header */}
          <header className="border-b bg-card px-6 py-3 flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {navItems.find((item) => item.id === currentPage)?.label || 'Dashboard'}
            </h2>

            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" className="relative w-8 h-8 rounded-full p-0">
                    <Avatar className="w-8 h-8">
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {user.name?.charAt(0) || user.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name || user.email}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          {/* Content Area */}
          <main className="flex-1 overflow-auto p-6">
            {currentPage === 'home' && <DashboardHome />}
            {currentPage === 'medicines' && <MedicinesPage />}
            {currentPage === 'inventory' && <InventoryPage />}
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
