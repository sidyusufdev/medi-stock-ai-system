'use client'

import { useEffect, useState } from 'react'
import { Download, BarChart3, TrendingUp, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getUserSettings } from '@/app/actions/auth'
import {
  getExpiryAlerts,
  getInventoryLogs,
  getMedicines,
  getSupplierPerformanceReport,
} from '@/app/actions/medicines'

interface Report {
  id: string
  name: string
  description: string
  icon: React.ReactNode
}

function escapeHtml(value: string | number) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]!)
}

function downloadCsv(rows: Array<Array<string | number>>, filename: string) {
  const csv = rows
    .map((row) => row.map((value) => {
      const text = String(value)
      const safeText = typeof value === 'string' && /^[\u0000-\u0020]*[=+\-@]/.test(text)
        ? `'${text}`
        : text
      return `"${safeText.replace(/"/g, '""')}"`
    }).join(','))
    .join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function downloadExcel(rows: Array<Array<string | number>>, filename: string) {
  const table = rows
    .map((row) => `<tr>${row.map((value) => `<td>${escapeHtml(value)}</td>`).join('')}</tr>`)
    .join('')
  const html = `<html><head><meta charset="utf-8"></head><body><table>${table}</table></body></html>`
  const url = URL.createObjectURL(new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

function printPdf(title: string, rows: Array<Array<string | number>>) {
  const tableRows = rows
    .map((row, index) =>
      `<tr>${row.map((value) =>
        `<${index === 0 ? 'th' : 'td'} style="border:1px solid #ddd;padding:8px;text-align:left">${escapeHtml(value)}</${index === 0 ? 'th' : 'td'}>`
      ).join('')}</tr>`
    )
    .join('')
  const printWindow = window.open('', '_blank', 'width=900,height=700')
  if (!printWindow) {
    window.alert('Please allow pop-ups to export the PDF report.')
    return
  }
  const safeTitle = escapeHtml(title)
  printWindow.document.write(`<html><head><title>${safeTitle}</title><style>body{font-family:Arial,sans-serif;padding:24px}h1{font-size:20px}table{border-collapse:collapse;width:100%;font-size:12px}</style></head><body><h1>${safeTitle}</h1><table>${tableRows}</table></body></html>`)
  printWindow.document.close()
  printWindow.focus()
  printWindow.print()
}

export function ReportsPage() {
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)
  const [reportError, setReportError] = useState('')
  const [metrics, setMetrics] = useState({
    inventoryValue: 0,
    averageStock: 0,
    totalMedicines: 0,
    totalTransactions: 0,
  })

  useEffect(() => {
    Promise.all([getMedicines(), getInventoryLogs()])
      .then(([medicines, logs]) => {
        const inventoryValue = medicines.reduce(
          (total, medicine) => total + Number(medicine.price || 0) * medicine.currentStock,
          0,
        )
        const averageStock = medicines.length
          ? medicines.reduce((total, medicine) => total + medicine.currentStock, 0) / medicines.length
          : 0
        setMetrics({
          inventoryValue,
          averageStock,
          totalMedicines: medicines.length,
          totalTransactions: logs.length,
        })
      })
      .catch((error) => console.error('Error loading report metrics:', error))
  }, [])

  const reports: Report[] = [
    {
      id: 'inventory-summary',
      name: 'Inventory Summary',
      description: 'Complete overview of current inventory levels, low stock items, and values',
      icon: <BarChart3 className="w-5 h-5" />,
    },
    {
      id: 'sales-analysis',
      name: 'Sales Analysis',
      description: 'Revenue trends, best-selling medicines, and sales performance metrics',
      icon: <TrendingUp className="w-5 h-5" />,
    },
    {
      id: 'expiry-report',
      name: 'Expiry Report',
      description: 'Medicines approaching expiry dates with action recommendations',
      icon: <AlertCircle className="w-5 h-5" />,
    },
    {
      id: 'supplier-performance',
      name: 'Supplier Performance',
      description: 'Supplier ratings, expected lead times, order volumes, and purchase spend',
      icon: <TrendingUp className="w-5 h-5" />,
    },
  ]

  const getInventoryRows = async () => {
    const medicines = await getMedicines()
    return [
      ['Name', 'SKU', 'Category', 'Current Stock', 'Minimum Stock', 'Selling Price', 'Batch', 'Expiry Date'],
      ...medicines.map((medicine) => [
        medicine.name,
        medicine.sku,
        medicine.category,
        medicine.currentStock,
        medicine.minStock,
        medicine.price || '0',
        medicine.batchNumber || '',
        medicine.expiryDate || '',
      ]),
    ] as Array<Array<string | number>>
  }

  const handleGenerateReport = async (reportId: string) => {
    setGeneratingReport(reportId)
    setReportError('')
    try {
      let rows: Array<Array<string | number>>
      if (reportId === 'sales-analysis') {
        const logs = await getInventoryLogs()
        const sales = logs.filter((log) => log.type === 'sale')
        rows = [
          ['Date', 'Medicine ID', 'Quantity', 'Previous Stock', 'New Stock', 'Reference', 'Notes'],
          ...sales.map((log) => [
            log.createdAt.toISOString(),
            log.medicineId,
            log.quantity,
            log.previousStock,
            log.newStock,
            log.reference || '',
            log.notes || '',
          ]),
        ]
      } else if (reportId === 'expiry-report') {
        const settings = await getUserSettings()
        const alerts = await getExpiryAlerts(settings.expiryAlertDays ?? 30)
        rows = [
          ['Medicine', 'Batch', 'Expiry Date', 'Quantity', 'Days Until Expiry', 'Severity'],
          ...alerts.map((alert) => [
            alert.medicineName,
            alert.batchNumber,
            alert.expiryDate || '',
            alert.quantity,
            alert.daysUntilExpiry,
            alert.severity,
          ]),
        ]
      } else if (reportId === 'supplier-performance') {
        const suppliers = await getSupplierPerformanceReport()
        rows = [
          ['Supplier', 'Rating', 'Expected Lead Time (days)', 'Payment Terms', 'Purchase Orders', 'Units Ordered', 'Total Spend'],
          ...suppliers.map((supplier) => [
            supplier.name,
            supplier.rating || 'Not rated',
            supplier.leadTime ?? 'Not set',
            supplier.paymentTerms || 'Not set',
            supplier.orderCount,
            supplier.unitsOrdered,
            supplier.totalSpend,
          ]),
        ]
      } else {
        rows = await getInventoryRows()
      }
      downloadCsv(rows, `${reportId}.csv`)
    } catch (error) {
      setReportError(error instanceof Error ? error.message : 'Unable to generate report')
    } finally {
      setGeneratingReport(null)
    }
  }

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    void (async () => {
      setGeneratingReport(`export-${format}`)
      try {
        const rows = await getInventoryRows()
        if (format === 'pdf') printPdf('Inventory Summary Report', rows)
        if (format === 'excel') downloadExcel(rows, 'inventory-summary.xls')
        if (format === 'csv') downloadCsv(rows, 'inventory-summary.csv')
      } finally {
        setGeneratingReport(null)
      }
    })()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Reports & Analytics</h1>
        <p className="text-muted-foreground">Generate and download comprehensive reports</p>
      </div>

      {/* Export Options */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardHeader>
          <CardTitle className="text-lg">Quick Export</CardTitle>
          <CardDescription>Export all data in your preferred format</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3 flex-wrap">
            <Button
              onClick={() => handleExport('pdf')}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export as PDF
            </Button>
            <Button
              onClick={() => handleExport('excel')}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export as Excel
            </Button>
            <Button
              onClick={() => handleExport('csv')}
              variant="outline"
              className="gap-2"
            >
              <Download className="w-4 h-4" />
              Export as CSV
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Available Reports */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Available Reports</h2>
        {reportError && (
          <p className="mb-4 text-sm text-red-600" role="alert">
            {reportError}
          </p>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reports.map((report) => (
            <Card key={report.id} className="hover:border-primary/50 transition-colors">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className="text-primary mt-1">{report.icon}</div>
                    <div>
                      <CardTitle className="text-base">{report.name}</CardTitle>
                      <CardDescription className="text-sm mt-1">
                        {report.description}
                      </CardDescription>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={() => handleGenerateReport(report.id)}
                  className="w-full gap-2"
                  disabled={generatingReport !== null}
                >
                  <Download className="w-4 h-4" />
                  {generatingReport === report.id ? 'Generating...' : 'Generate Report'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Insights */}
      <Card className="bg-blue-50/50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg text-blue-900">Key Metrics</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-blue-900">Total Inventory Value</span>
            <span className="font-bold text-lg text-blue-900">${metrics.inventoryValue.toFixed(2)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-900">Average Stock Level</span>
            <span className="font-bold text-lg text-blue-900">{metrics.averageStock.toFixed(1)} units</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-900">Total Medicines</span>
            <span className="font-bold text-lg text-blue-900">{metrics.totalMedicines}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-900">Total Transactions</span>
            <span className="font-bold text-lg text-blue-900">{metrics.totalTransactions}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
