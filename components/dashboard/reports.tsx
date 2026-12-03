'use client'

import { useEffect, useState } from 'react'
import { Download, BarChart3, TrendingUp, AlertCircle } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getInventoryLogs, getMedicines } from '@/app/actions/medicines'

interface Report {
  id: string
  name: string
  description: string
  icon: React.ReactNode
}

function downloadCsv(rows: Array<Array<string | number>>, filename: string) {
  const csv = rows
    .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
    .join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

export function ReportsPage() {
  const [generatingReport, setGeneratingReport] = useState<string | null>(null)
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
      description: 'Supplier ratings, delivery times, and procurement analysis',
      icon: <TrendingUp className="w-5 h-5" />,
    },
  ]

  const handleGenerateReport = async (reportId: string) => {
    setGeneratingReport(reportId)
    try {
      const medicines = await getMedicines()
      const rows = [
        ['Name', 'SKU', 'Category', 'Current Stock', 'Minimum Stock', 'Selling Price'],
        ...medicines.map((medicine) => [
          medicine.name,
          medicine.sku,
          medicine.category,
          medicine.currentStock,
          medicine.minStock,
          medicine.price || '0',
        ]),
      ]
      downloadCsv(rows, `${reportId}.csv`)
    } finally {
      setGeneratingReport(null)
    }
  }

  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    if (format !== 'csv') {
      window.alert(`${format.toUpperCase()} export will be available after PDF/Excel support is configured.`)
      return
    }
    void handleGenerateReport('inventory-summary')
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
