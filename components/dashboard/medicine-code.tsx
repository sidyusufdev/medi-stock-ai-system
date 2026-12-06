'use client'

import { useEffect, useRef, useState } from 'react'
import JsBarcode from 'jsbarcode'
import QRCode from 'qrcode'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

interface MedicineCodeProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  medicineName: string
  sku: string
  batchNumber?: string
}

export function MedicineCodeDialog({
  open,
  onOpenChange,
  medicineName,
  sku,
  batchNumber,
}: MedicineCodeProps) {
  const barcodeRef = useRef<SVGSVGElement>(null)
  const [qrDataUrl, setQrDataUrl] = useState('')

  useEffect(() => {
    if (!open) return

    const value = batchNumber ? `${sku}|${batchNumber}` : sku
    if (barcodeRef.current) {
      try {
        JsBarcode(barcodeRef.current, value, {
          format: 'CODE128',
          lineColor: '#0f172a',
          width: 2,
          height: 70,
          displayValue: true,
        })
      } catch {
        // Invalid or unsupported symbols are still represented by the SKU text.
      }
    }

    QRCode.toDataURL(JSON.stringify({ name: medicineName, sku, batchNumber: batchNumber || null }))
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''))
  }, [open, medicineName, sku, batchNumber])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Barcode & QR Code</DialogTitle>
          <DialogDescription>{medicineName}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-lg border p-4 text-center">
            <p className="mb-3 text-xs font-medium text-muted-foreground">Barcode</p>
            <svg ref={barcodeRef} className="mx-auto max-w-full" />
          </div>
          <div className="rounded-lg border p-4 text-center">
            <p className="mb-3 text-xs font-medium text-muted-foreground">QR Code</p>
            {qrDataUrl ? (
              <img src={qrDataUrl} alt={`QR code for ${medicineName}`} className="mx-auto h-40 w-40" />
            ) : (
              <p className="text-sm text-muted-foreground">Generating QR code...</p>
            )}
          </div>
        </div>
        <Button type="button" onClick={() => window.print()} className="w-full">
          Print Label
        </Button>
      </DialogContent>
    </Dialog>
  )
}
