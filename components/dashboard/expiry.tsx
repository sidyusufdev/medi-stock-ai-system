'use client'

import { useEffect, useState } from 'react'
import { AlertTriangle, Clock, CheckCircle, Archive } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getUserSettings } from '@/app/actions/auth'
import { dismissExpiryAlert, getExpiryAlerts, resolveExpiryAlert } from '@/app/actions/medicines'

interface ExpiryAlert {
  id: number
  medicineId: number
  medicineName: string
  expiryDate: string | null
  quantity: number
  daysUntilExpiry: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  status: 'active' | 'resolved' | 'dismissed'
  batchNumber?: string
}

export function ExpiryPage() {
  const [alerts, setAlerts] = useState<ExpiryAlert[]>([])
  const [filterSeverity, setFilterSeverity] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [actionError, setActionError] = useState('')

  const loadAlerts = async () => {
    setLoading(true)
    setActionError('')
    try {
      const settings = await getUserSettings()
      const rows = await getExpiryAlerts(settings.expiryAlertDays ?? 30)
      setAlerts(rows.map((row) => ({
        ...row,
        status: 'active',
      })))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAlerts().catch((error) => {
      console.error('Error loading expiry alerts:', error)
      setLoading(false)
    })
  }, [])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200'
      case 'medium':
        return 'bg-orange-50 text-orange-700 border-orange-200'
      case 'high':
        return 'bg-red-50 text-red-700 border-red-200'
      case 'critical':
        return 'bg-red-100 text-red-900 border-red-300'
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200'
    }
  }

  const getSeverityBadgeVariant = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'outline'
      case 'medium':
        return 'secondary'
      case 'high':
        return 'destructive'
      case 'critical':
        return 'destructive'
      default:
        return 'outline'
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set'
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const handleMarkResolved = async (medicineId: number) => {
    setActionError('')
    try {
      await resolveExpiryAlert(medicineId)
      await loadAlerts()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to resolve expiry alert')
    }
  }

  const handleDismiss = async (medicineId: number) => {
    setActionError('')
    try {
      await dismissExpiryAlert(medicineId)
      await loadAlerts()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to dismiss expiry alert')
    }
  }

  const filteredAlerts = alerts.filter((alert) => {
    if (filterSeverity === 'all') return alert.status === 'active'
    return alert.severity === filterSeverity && alert.status === 'active'
  })

  const criticalCount = alerts.filter((a) => a.severity === 'critical' && a.status === 'active')
    .length
  const highCount = alerts.filter((a) => a.severity === 'high' && a.status === 'active').length
  const mediumCount = alerts.filter((a) => a.severity === 'medium' && a.status === 'active')
    .length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Expiry Management</h1>
        <p className="text-muted-foreground">Monitor medicines approaching expiry dates</p>
      </div>

      {actionError && (
        <p className="text-sm text-red-600" role="alert">
          {actionError}
        </p>
      )}

      {/* Alert Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={criticalCount > 0 ? 'border-red-200 bg-red-50/50' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-900">Critical</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{criticalCount}</div>
            <p className="text-xs text-red-600/70 mt-1">Expiring within 7 days</p>
          </CardContent>
        </Card>

        <Card className={highCount > 0 ? 'border-orange-200 bg-orange-50/50' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-900">High</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{highCount}</div>
            <p className="text-xs text-orange-600/70 mt-1">Expiring within 30 days</p>
          </CardContent>
        </Card>

        <Card className={mediumCount > 0 ? 'border-yellow-200 bg-yellow-50/50' : ''}>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-yellow-900">Medium</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{mediumCount}</div>
            <p className="text-xs text-yellow-600/70 mt-1">Expiring within 60 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <select
          value={filterSeverity}
          onChange={(e) => setFilterSeverity(e.target.value)}
          className="px-3 py-2 border rounded-md bg-background text-foreground"
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      {/* Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle>Expiry Alerts</CardTitle>
          <CardDescription>{filteredAlerts.length} active alerts</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAlerts.length === 0 ? (
            <div className="text-center py-12">
              <CheckCircle className="w-12 h-12 mx-auto text-green-500 mb-4 opacity-50" />
              <p className="text-muted-foreground">No expiry alerts</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`border rounded-lg p-4 ${getSeverityColor(alert.severity)}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-semibold">{alert.medicineName}</p>
                        <p className="text-sm opacity-75">
                          {alert.quantity} units | Expires: {formatDate(alert.expiryDate)}
                        </p>
                      </div>
                    </div>
                    <Badge variant={getSeverityBadgeVariant(alert.severity)}>
                      {alert.daysUntilExpiry} days
                    </Badge>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleMarkResolved(alert.id)}
                      className="text-xs"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resolved
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDismiss(alert.id)}
                      className="text-xs"
                    >
                      <Archive className="w-3 h-3 mr-1" />
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-sm text-blue-900">Expiry Management Tips</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-blue-800">
          <ul className="space-y-2 list-disc list-inside">
            <li>Review critical items first - medicines expiring within 7 days</li>
            <li>Mark items as resolved once disposed of or transferred</li>
            <li>Use FIFO (First In, First Out) principle for inventory</li>
            <li>Consider bulk purchases for fast-moving medicines</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}
