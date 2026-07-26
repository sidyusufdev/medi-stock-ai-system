'use client'

import { useState } from 'react'
import { Calendar, TrendingDown, TrendingUp, Box } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'

interface InventoryLog {
  id: number
  medicineId: number
  medicineName: string
  type: 'purchase' | 'sale' | 'adjustment' | 'loss'
  quantity: number
  previousStock: number
  newStock: number
  reference?: string
  notes?: string
  createdAt: string
}

export function InventoryPage() {
  const [logs, setLogs] = useState<InventoryLog[]>([])
  const [filterType, setFilterType] = useState<string>('all')
  const [adjustmentForm, setAdjustmentForm] = useState({
    medicineId: '',
    type: 'adjustment' as const,
    quantity: '',
    notes: '',
  })

  const handleSubmitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    // This will be replaced with actual API call
    console.log('Adjustment:', adjustmentForm)
    setAdjustmentForm({ medicineId: '', type: 'adjustment', quantity: '', notes: '' })
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'purchase':
        return 'text-green-600 bg-green-50'
      case 'sale':
        return 'text-blue-600 bg-blue-50'
      case 'adjustment':
        return 'text-orange-600 bg-orange-50'
      case 'loss':
        return 'text-red-600 bg-red-50'
      default:
        return 'text-gray-600 bg-gray-50'
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'purchase':
        return <TrendingUp className="w-4 h-4" />
      case 'sale':
        return <TrendingDown className="w-4 h-4" />
      case 'adjustment':
        return <Box className="w-4 h-4" />
      case 'loss':
        return <TrendingDown className="w-4 h-4" />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Tracking</h1>
          <p className="text-muted-foreground">Monitor all inventory movements and adjustments</p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>Record Adjustment</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Inventory Adjustment</DialogTitle>
              <DialogDescription>Log a manual stock adjustment or loss</DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmitAdjustment} className="space-y-4">
              <div>
                <Label htmlFor="medicine">Medicine</Label>
                <select
                  id="medicine"
                  value={adjustmentForm.medicineId}
                  onChange={(e) =>
                    setAdjustmentForm((prev) => ({
                      ...prev,
                      medicineId: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
                  required
                >
                  <option value="">Select a medicine</option>
                  {/* Options will be populated from API */}
                </select>
              </div>

              <div>
                <Label htmlFor="type">Adjustment Type</Label>
                <select
                  id="type"
                  value={adjustmentForm.type}
                  onChange={(e) =>
                    setAdjustmentForm((prev) => ({
                      ...prev,
                      type: e.target.value as any,
                    }))
                  }
                  className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
                >
                  <option value="adjustment">Adjustment</option>
                  <option value="loss">Loss</option>
                </select>
              </div>

              <div>
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  value={adjustmentForm.quantity}
                  onChange={(e) =>
                    setAdjustmentForm((prev) => ({
                      ...prev,
                      quantity: e.target.value,
                    }))
                  }
                  min="1"
                  required
                />
              </div>

              <div>
                <Label htmlFor="notes">Notes</Label>
                <textarea
                  id="notes"
                  value={adjustmentForm.notes}
                  onChange={(e) =>
                    setAdjustmentForm((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                  placeholder="Optional notes..."
                  className="w-full px-3 py-2 border rounded-md bg-background text-foreground min-h-20 font-inherit resize-none"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" className="flex-1">
                  Record Adjustment
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border rounded-md bg-background text-foreground"
        >
          <option value="all">All Types</option>
          <option value="purchase">Purchase</option>
          <option value="sale">Sale</option>
          <option value="adjustment">Adjustment</option>
          <option value="loss">Loss</option>
        </select>
      </div>

      {/* Activity Log */}
      <Card>
        <CardHeader>
          <CardTitle>Inventory Activity</CardTitle>
          <CardDescription>Recent inventory movements and adjustments</CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground">No inventory movements yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getTypeColor(log.type)}`}>
                      {getTypeIcon(log.type)}
                    </div>
                    <div>
                      <p className="font-medium">{log.medicineName}</p>
                      <p className="text-sm text-muted-foreground">{log.notes}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">
                      {log.type === 'purchase' || log.type === 'adjustment' ? '+' : '-'}
                      {log.quantity}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {log.previousStock} → {log.newStock}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
