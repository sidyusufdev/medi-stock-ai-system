'use client'

import { useEffect, useState } from 'react'
import { Save, Moon, Sun } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getSession, getUserSettings, saveUserSettings, updateProfileName } from '@/app/actions/auth'

export function SettingsPage() {
  const [settings, setSettings] = useState({
    theme: 'light',
    notifications: true,
    lowStockThreshold: 10,
    expiryAlertDays: 30,
    email: 'demo@example.com',
    storeName: 'My Pharmacy',
    name: 'User',
  })

  const [saved, setSaved] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  useEffect(() => {
    Promise.all([getUserSettings(), getSession()])
      .then(([savedSettings, session]) => {
        setSettings((current) => ({
          ...current,
          theme: savedSettings.theme === 'dark' ? 'dark' : 'light',
          notifications: savedSettings.notifications ?? true,
          lowStockThreshold: savedSettings.lowStockThreshold ?? 10,
          expiryAlertDays: savedSettings.expiryAlertDays ?? 30,
          email: session?.user?.email || current.email,
          name: session?.user?.name || current.name,
        }))
        document.documentElement.classList.toggle('dark', savedSettings.theme === 'dark')
      })
      .catch((error) => console.error('Error loading settings:', error))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    setSaveError('')
    try {
      await saveUserSettings({
        theme: settings.theme as 'light' | 'dark',
        notifications: settings.notifications,
        lowStockThreshold: settings.lowStockThreshold,
        expiryAlertDays: settings.expiryAlertDays,
      })
      await updateProfileName(settings.name)
      document.documentElement.classList.toggle('dark', settings.theme === 'dark')
      localStorage.setItem('medistock-theme', settings.theme)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save settings')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">Manage your account and system preferences</p>
      </div>

      {/* Account Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Account Settings</CardTitle>
          <CardDescription>Update your account information</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="profileName">Name</Label>
            <Input
              id="profileName"
              value={settings.name}
              onChange={(e) => setSettings((prev) => ({ ...prev, name: e.target.value }))}
              required
            />
          </div>
          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input id="email" type="email" value={settings.email} disabled className="bg-muted" />
          </div>

          <div>
            <Label htmlFor="storeName">Store/Pharmacy Name</Label>
            <Input
              id="storeName"
              value={settings.storeName}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  storeName: e.target.value,
                }))
              }
            />
          </div>
        </CardContent>
      </Card>

      {/* Theme Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Customize how MediStock looks</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Theme</Label>
            <div className="flex gap-3 mt-2">
              <Button
                variant={settings.theme === 'light' ? 'default' : 'outline'}
                onClick={() => {
                  setSettings((prev) => ({ ...prev, theme: 'light' }))
                  document.documentElement.classList.remove('dark')
                }}
                className="gap-2"
              >
                <Sun className="w-4 h-4" />
                Light
              </Button>
              <Button
                variant={settings.theme === 'dark' ? 'default' : 'outline'}
                onClick={() => {
                  setSettings((prev) => ({ ...prev, theme: 'dark' }))
                  document.documentElement.classList.add('dark')
                }}
                className="gap-2"
              >
                <Moon className="w-4 h-4" />
                Dark
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>Control alert and notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="notifications" className="text-base">
                Enable Notifications
              </Label>
              <p className="text-sm text-muted-foreground">Get alerts about stock and expiry</p>
            </div>
            <input
              id="notifications"
              type="checkbox"
              checked={settings.notifications}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  notifications: e.target.checked,
                }))
              }
              className="w-5 h-5"
            />
          </div>
        </CardContent>
      </Card>

      {/* Inventory Thresholds */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Thresholds</CardTitle>
          <CardDescription>Set alert thresholds for stock levels</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="lowStockThreshold">Low Stock Alert Threshold (units)</Label>
            <Input
              id="lowStockThreshold"
              type="number"
              value={settings.lowStockThreshold}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  lowStockThreshold: Number(e.target.value),
                }))
              }
              min="0"
              max="10000"
              step="1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Alert when stock falls below this level
            </p>
          </div>

          <div>
            <Label htmlFor="expiryAlertDays">Expiry Alert (days in advance)</Label>
            <Input
              id="expiryAlertDays"
              type="number"
              value={settings.expiryAlertDays}
              onChange={(e) =>
                setSettings((prev) => ({
                  ...prev,
                  expiryAlertDays: Number(e.target.value),
                }))
              }
              min="1"
              max="365"
              step="1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Alert when medicines will expire within this many days
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-900">Danger Zone</CardTitle>
          <CardDescription className="text-red-800">Irreversible actions</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="destructive" className="w-full">
            Delete Account
          </Button>
          <p className="text-xs text-red-700">
            This action cannot be undone. All your data will be permanently deleted.
          </p>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex gap-2">
        <Button onClick={handleSave} className="gap-2" size="lg" disabled={saving}>
          <Save className="w-4 h-4" />
          {saved ? 'Saved!' : 'Save Settings'}
        </Button>
      </div>
      {saveError && (
        <p className="text-sm text-red-600" role="alert">
          {saveError}
        </p>
      )}
    </div>
  )
}
