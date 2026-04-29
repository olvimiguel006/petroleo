"use client"

import * as React from "react"
import { AppLayout } from "@/components/app-layout"
import { useAuth } from "@/lib/auth-context"
import { useInventory } from "@/lib/inventory-store"
import { Navigate } from "react-router-dom"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts"
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Fuel,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import { exportToCSV } from "@/lib/utils"

export default function ReportesPage() {
  const { user } = useAuth()
  const { sales, purchases, totalGallons, accumulatedProfit } = useInventory()

  if (user?.role !== "admin") {
    return <Navigate to="/" replace />
  }

  const handleExport = () => {
    const reportData = sales.map(s => ({
      ID: s.id,
      Fecha: s.date,
      Galones: s.gallons,
      "Precio Venta": s.pricePerGallon,
      Ingreso: s.totalRevenue,
      Costo: s.costBasis * s.gallons,
      Ganancia: s.profit
    }))
    exportToCSV(reportData, "Reporte_Ventas_Completo")
  }

  // Calculate stats
  const totalRevenue = sales.reduce((sum, s) => sum + s.totalRevenue, 0)
  const totalCost = purchases.reduce((sum, p) => sum + p.totalCost, 0)
  const totalGallonsSold = sales.reduce((sum, s) => sum + s.gallons, 0)
  const totalGallonsPurchased = purchases.reduce((sum, p) => sum + p.gallons, 0)

  // format data for charts
  const salesByDate = sales.reduce((acc: any, sale) => {
    const date = sale.date
    if (!acc[date]) {
      acc[date] = { date, revenue: 0, profit: 0, gallons: 0 }
    }
    acc[date].revenue += sale.totalRevenue
    acc[date].profit += sale.profit
    acc[date].gallons += sale.gallons
    return acc
  }, {})

  const chartData = Object.values(salesByDate).sort((a: any, b: any) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  )

  return (
    <AppLayout title="Reportes">
      <div className="flex flex-col gap-6">
        {/* Quick Stats */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-muted/40 p-4 rounded-xl border">
          <div>
            <h3 className="font-bold">Análisis de Desempeño</h3>
            <p className="text-sm text-muted-foreground">Datos consolidados del sistema</p>
          </div>
          <Button onClick={handleExport} variant="outline" size="sm" className="w-full sm:w-auto">
            <Download className="h-4 w-4 mr-2" />
            Descargar Reporte CSV
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ingresos Totales</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ${totalRevenue.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                <ArrowUpRight className="h-3 w-3 text-slate-400" />
                Ventas registradas
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Ganancia Neta</CardTitle>
              <TrendingUp className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                ${accumulatedProfit.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Calculado sobre costo promedio
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Galones Vendidos</CardTitle>
              <Fuel className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {totalGallonsSold.toLocaleString("es-MX")} gal
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Volumen total de despacho
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inventario Actual</CardTitle>
              <Badge variant={totalGallons < 1000 ? "secondary" : "secondary"} className={totalGallons < 1000 ? "bg-black text-white" : ""}>
                {totalGallons < 100 ? "Crítico" : totalGallons < 1000 ? "Bajo" : "Saludable"}
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-slate-900">
                {totalGallons.toLocaleString("es-MX")} gal
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Disponible en tanque
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Ventas e Ingresos</CardTitle>
              <CardDescription>Evolución de ingresos diarios por ventas.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      tick={{fontSize: 12}}
                      tickFormatter={(val) => new Date(val).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                    />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip 
                      formatter={(value: any) => [`$${value.toLocaleString()}`, 'Ingreso']}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="revenue" 
                      stroke="var(--primary)" 
                      fillOpacity={1} 
                      fill="url(#colorRev)" 
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Rendimiento (Ganancias)</CardTitle>
              <CardDescription>Margen de utilidad por día.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      tick={{fontSize: 12}}
                      tickFormatter={(val) => new Date(val).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' })}
                    />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip 
                      formatter={(value: any) => [`$${value.toLocaleString()}`, 'Ganancia']}
                    />
                    <Bar dataKey="profit" fill="#000000" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="col-span-full">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Flujo de Combustible</CardTitle>
                  <CardDescription>Comparativa entre compras vs ventas en galones.</CardDescription>
                </div>
                <div className="flex gap-4">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-black" />
                    <span className="text-xs font-medium">Ventas</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-slate-400" />
                    <span className="text-xs font-medium">Compras</span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis 
                      dataKey="date" 
                      tick={{fontSize: 12}}
                    />
                    <YAxis tick={{fontSize: 12}} />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="gallons" 
                      name="Galones Vendidos" 
                      stroke="#000000" 
                      strokeWidth={2}
                      dot={{ r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  )
}
