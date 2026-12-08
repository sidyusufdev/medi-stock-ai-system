'use client'

import { useEffect, useState } from 'react'
import { Calendar, TrendingDown, TrendingUp, Box, PackagePlus, RotateCcw } from 'lucide-react'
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
import { getInventoryLogs, getMedicines, getReorderSuggestions, undoInventoryLog, updateMedicineStock } from '@/app/actions/medicines'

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
  const [medicines, setMedicines] = useState<Array<{ id: number; name: string }>>([])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const [reorderSuggestions, setReorderSuggestions] = useState<Array<{
    id: number
    name: string
    currentStock: number
    minStock: number
    reorderQuantity: number
  }>>([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [undoingId, setUndoingId] = useState<number | null>(null)
  const [adjustmentForm, setAdjustmentForm] = useState({
    medicineId: '',
    type: 'purchase' as 'purchase' | 'sale' | 'adjustment' | 'loss',
    quantity: '',
    notes: '',
  })

  const handleSubmitAdjustment = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      await updateMedicineStock(
        Number(adjustmentForm.medicineId),
        Number(adjustmentForm.quantity),
        adjustmentForm.type,
        undefined,
        adjustmentForm.notes.trim() || undefined,
      )
      setAdjustmentForm({ medicineId: '', type: 'purchase', quantity: '', notes: '' })
      await loadInventoryData()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to record adjustment')
    } finally {
      setSaving(false)
    }

    const handleUndo = async (logId: number) => {
      if (!window.confirm('Undo this inventory movement and restore the previous stock?')) return
      setUndoingId(logId)
      setError('')
      try {
        await undoInventoryLog(logId)
        await loadInventoryData()
      } catch (reason) {
        setError(reason instanceof Error ? reason.message : 'Unable to undo inventory movement')
      } finally {
        setUndoingId(null)
      }
    }
  }

  const loadInventoryData = async () => {
    const [medicineRows, inventoryRows, reorderRows] = await Promise.all([
      getMedicines(),
      getInventoryLogs(),
      getReorderSuggestions(),
    ])
    setReorderSuggestions(reorderRows.map((medicine) => ({
      id: medicine.id,
      name: medicine.name,
      currentStock: medicine.currentStock,
      minStock: medicine.minStock,
      reorderQuantity: medicine.reorderQuantity,
    })))
    setMedicines(medicineRows.map((medicine) => ({ id: medicine.id, name: medicine.name })))
    setLogs(inventoryRows.map((log) => ({
      id: log.id,
      medicineId: log.medicineId,
      medicineName: medicineRows.find((medicine) => medicine.id === log.medicineId)?.name || `Medicine #${log.medicineId}`,
      type: log.type as InventoryLog['type'],
      quantity: log.quantity,
      previousStock: log.previousStock,
      newStock: log.newStock,
      reference: log.reference || undefined,
      notes: log.notes || undefined,
      createdAt: log.createdAt.toISOString(),
    })))
  }

  useEffect(() => {
    loadInventoryData().catch((reason) => {
      setError(reason instanceof Error ? reason.message : 'Unable to load inventory')
    })
  }, [])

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

  const filteredLogs = filterType === 'all'
    ? logs
    : logs.filter((log) => log.type === filterType)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Tracking</h1>
          <p className="text-muted-foreground">Monitor all inventory movements and adjustments</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger
            render={<Button>Record Movement</Button>}
          />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Inventory Movement</DialogTitle>
              <DialogDescription>Record a purchase, sale, adjustment, or loss</DialogDescription>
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
                  {medicines.map((medicine) => (
                    <option key={medicine.id} value={medicine.id}>
                      {medicine.name}
                    </option>
                  ))}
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
                      type: e.target.value as 'purchase' | 'sale' | 'adjustment' | 'loss',
                    }))
                  }
                  className="w-full px-3 py-2 border rounded-md bg-background text-foreground"
                >
                  <option value="purchase">Purchase (stock in)</option>
                  <option value="sale">Sale (stock out)</option>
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
                {error && <p className="text-sm text-red-600">{error}</p>}
                <Button type="submit" className="flex-1" disabled={saving}>
                  {saving ? 'Recording...' : 'Record Adjustment'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {reorderSuggestions.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/40 dark:border-amber-900/60 dark:bg-amber-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <PackagePlus className="h-5 w-5 text-amber-600" />
              Reorder Recommendations
            </CardTitle>
            <CardDescription>Suggested quantities needed to reach each medicine maximum stock level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {reorderSuggestions.map((medicine) => (
                <button
                  key={medicine.id}
                  type="button"
                  onClick={() => {
                    setAdjustmentForm((current) => ({
                      ...current,
                      medicineId: String(medicine.id),
                      type: 'purchase',
                      quantity: String(medicine.reorderQuantity),
                    }))
                    setDialogOpen(true)
                  }}
                  className="rounded-lg border border-amber-200 bg-background p-3 text-left transition-colors hover:border-amber-400"
                >
                  <p className="font-medium">{medicine.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Stock {medicine.currentStock}/{medicine.minStock} min
                  </p>
                  <p className="mt-1 text-sm font-semibold text-amber-700">
                    Reorder {medicine.reorderQuantity} units
                  </p>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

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
              {filteredLogs.map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${getTypeColor(log.type)}`}>
                      {getTypeIcon(log.type)}
                    </div>
                    <div>
                      <p className="font-medium">{log.medicineName}</p>
                      <p className="text-sm text-muted-foreground">{log.notes}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(log.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-semibold">
                        {log.type === 'purchase' || log.type === 'adjustment' ? '+' : '-'}
                        {log.quantity}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {log.previousStock} → {log.newStock}
                      </p>
                    </div>
                    {!log.reference?.startsWith('undo-log-') && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        disabled={undoingId === log.id}
                        onClick={() => handleUndo(log.id)}
                      >
                        <RotateCcw className="h-3 w-3" />
                        {undoingId === log.id ? 'Undoing...' : 'Undo'}
                      </Button>
                    )}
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
