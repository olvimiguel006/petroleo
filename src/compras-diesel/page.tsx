import * as React from "react"
import { useState } from "react"
import { Navigate } from "react-router-dom"
import { 
  Truck, 
  Search, 
  Filter, 
  Calendar, 
  Download, 
  History,
  TrendingDown,
  TrendingUp,
  Fuel,
  CreditCard,
  Banknote,
  ArrowUpDown,
  FileText
} from "lucide-react"
import { AppLayout } from "@/components/app-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { useInventory, FuelPurchase } from "@/lib/inventory-store"
import { useOrganization } from "@/lib/organization-store"
import { useAuth } from "@/lib/auth-context"
import { jsPDF } from "jspdf"
import autoTable from "jspdf-autotable"

export default function HistorialComprasDieselPage() {
  const { user } = useAuth()
  const { purchases: allPurchases } = useInventory()
  const { proveedores } = useOrganization()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("todos")
  const [proveedorFilter, setProveedorFilter] = useState("todos")

  if (!user) return <Navigate to="/login-empleado" />

  // Only entries that are from providers (not manual adjustments)
  const purchases = allPurchases
    .filter(p => p.proveedorId && p.proveedorId !== "manual")
    .map(p => {
      const proveedor = proveedores.find(prov => prov.id === p.proveedorId)
      return {
        ...p,
        proveedorNombre: proveedor?.nombre || p.supplier || "Proveedor Desconocido",
        rnc: proveedor?.rnc || "N/A"
      }
    })
    .filter(p => {
      const matchesSearch = 
        p.proveedorNombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (p.supplier?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
        p.id.includes(searchTerm)
      
      const matchesStatus = 
        statusFilter === "todos" || 
        (statusFilter === "contado" ? (p.metodoPago !== "credito" && p.metodoPago !== undefined) : p.metodoPago === statusFilter)
      
      const matchesProveedor = 
        proveedorFilter === "todos" || p.proveedorId === proveedorFilter

      return matchesSearch && matchesStatus && matchesProveedor
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  const totalSpent = purchases.reduce((acc, curr) => acc + curr.totalCost, 0)
  const totalGallons = purchases.reduce((acc, curr) => acc + curr.gallons, 0)
  const avgPrice = totalGallons > 0 ? totalSpent / totalGallons : 0

  const handleExportPDF = () => {
    const doc = new jsPDF()
    
    // Header
    doc.setFontSize(20)
    doc.text("Reporte de Compras de Combustible", 14, 22)
    
    doc.setFontSize(10)
    doc.setTextColor(100)
    doc.text(`Fecha de generación: ${new Date().toLocaleString()}`, 14, 30)
    
    // Filters applied
    let filtersText = "Filtros: Todos"
    if (proveedorFilter !== "todos") {
      const p = proveedores.find(pr => pr.id === proveedorFilter)
      filtersText = `Proveedor: ${p?.nombre}`
    }
    if (statusFilter !== "todos") {
      filtersText += ` | Método: ${statusFilter.toUpperCase()}`
    }
    doc.text(filtersText, 14, 36)

    // Summary
    doc.setFontSize(12)
    doc.setTextColor(0)
    doc.text(`Total Galones: ${totalGallons.toLocaleString()} gal`, 14, 46)
    doc.text(`Inversión Total: RD$ ${totalSpent.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`, 14, 52)
    doc.text(`Precio Promedio: RD$ ${avgPrice.toFixed(2)}`, 14, 58)

    // Table
    const tableData = purchases.map(p => [
      `#${p.id}`,
      new Date(p.date).toLocaleDateString(),
      p.proveedorNombre,
      p.metodoPago?.toUpperCase() || "N/A",
      `${p.gallons.toLocaleString()} gal`,
      `RD$ ${p.pricePerGallon.toFixed(2)}`,
      `RD$ ${p.totalCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`
    ])

    autoTable(doc, {
      startY: 65,
      head: [["Factura #", "Fecha", "Proveedor", "Método", "Galones", "Precio/Gal", "Total"]],
      body: tableData,
      theme: "grid",
      headStyles: { fillColor: [245, 245, 245], textColor: [0, 0, 0], fontStyle: "bold" },
      styles: { fontSize: 8 },
    })

    doc.save(`reporte-compras-${new Date().toISOString().split("T")[0]}.pdf`)
  }

  return (
    <AppLayout title="Historial de Compras">
      <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full px-4 md:px-0">
        
        {/* Summary Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-none shadow-xl bg-black text-white overflow-hidden relative group">
             <div className="absolute right-0 top-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Fuel size={80} />
            </div>
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Volumen Total Adquirido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black">{totalGallons.toLocaleString()}</span>
                <span className="text-sm font-bold opacity-60 uppercase">galones</span>
              </div>
              <p className="text-[10px] mt-4 opacity-60 font-medium uppercase tracking-tight">Consolidado histórico de carga</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Inversión Total</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-bold text-slate-400">RD$</span>
                <span className="text-3xl font-black text-slate-900">{totalSpent.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex items-center gap-1 mt-4 text-[10px] font-black text-emerald-600 uppercase">
                <TrendingDown size={14} /> Gestión de Abastecimiento
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200 shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Precio Promedio de Compra</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-bold text-slate-400">RD$</span>
                <span className="text-3xl font-black text-slate-900">{avgPrice.toFixed(2)}</span>
              </div>
              <p className="text-[10px] mt-4 text-slate-400 font-medium uppercase tracking-tight">Costo por galón promediado</p>
            </CardContent>
          </Card>
        </div>

        {/* Filters and Search */}
        <div className="bg-white p-4 rounded-2xl border shadow-sm flex flex-col md:flex-row gap-4 items-end">
          <div className="flex-1 w-full space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-slate-500 px-1">Buscar Orden</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Proveedor o # de factura..."
                className="pl-9 font-bold bg-slate-50 border-slate-200"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          <div className="w-full md:w-56 space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-slate-500 px-1">Proveedor</Label>
            <Select value={proveedorFilter} onValueChange={setProveedorFilter}>
              <SelectTrigger className="font-bold bg-slate-50">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos los Proveedores</SelectItem>
                {proveedores.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.nombre}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-full md:w-48 space-y-1.5">
            <Label className="text-[10px] font-black uppercase text-slate-500 px-1">Método de Pago</Label>
            <Select value={statusFilter} onValueChange={(v: string) => setStatusFilter(v)}>
              <SelectTrigger className="font-bold bg-slate-50">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos</SelectItem>
                <SelectItem value="contado">Contado (General)</SelectItem>
                <SelectItem value="efectivo">Efectivo</SelectItem>
                <SelectItem value="tarjeta">Tarjeta</SelectItem>
                <SelectItem value="transferencia">Transferencia</SelectItem>
                <SelectItem value="credito">Crédito</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <Button 
            onClick={handleExportPDF}
            className="w-full md:w-auto bg-emerald-600 hover:bg-emerald-700 font-bold uppercase tracking-tighter text-white h-10 px-6"
          >
            <FileText className="h-4 w-4 mr-2" /> PDF Reporte
          </Button>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-[10px] font-black uppercase py-4">Factura #</TableHead>
                  <TableHead className="text-[10px] font-black uppercase">Fecha / Semana</TableHead>
                  <TableHead className="text-[10px] font-black uppercase">Proveedor / RNC</TableHead>
                  <TableHead className="text-[10px] font-black uppercase">Método</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase">Galones</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase">Precio/Gal</TableHead>
                  <TableHead className="text-right text-[10px] font-black uppercase pr-6">Inversión Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {purchases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-24 text-slate-400 italic">
                      No se encontraron registros de compra con los filtros aplicados.
                    </TableCell>
                  </TableRow>
                ) : (
                  purchases.map((purchase) => (
                    <TableRow key={purchase.id} className="group hover:bg-slate-50 transition-colors">
                      <TableCell className="py-4 font-black text-xs text-slate-500 italic">#{purchase.id}</TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="font-black text-slate-900">{new Date(purchase.date).toLocaleDateString()}</span>
                          <span className="text-[10px] text-muted-foreground font-black uppercase tracking-tighter">Semana {purchase.week}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-800">{purchase.proveedorNombre}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{purchase.rnc}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant="outline" 
                          className={`text-[9px] uppercase font-black px-2 py-0.5 rounded-full ${
                            purchase.metodoPago === "credito" 
                              ? "bg-black text-white border-black" 
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {purchase.metodoPago === "credito" ? (
                            <span className="flex items-center gap-1"><CreditCard size={10} /> Crédito</span>
                          ) : (
                            <span className="flex items-center gap-1 uppercase">
                              {purchase.metodoPago === "efectivo" && <Banknote size={10} />}
                              {purchase.metodoPago || "Contado"}
                            </span>
                          )}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-black text-slate-900">
                        {purchase.gallons.toLocaleString()} <span className="text-[10px] text-slate-400 uppercase ml-1">gal</span>
                      </TableCell>
                      <TableCell className="text-right text-slate-500 font-bold">
                        <span className="text-[10px] opacity-50 mr-0.5">$</span>
                        {purchase.pricePerGallon.toFixed(2)}
                      </TableCell>
                      <TableCell className="text-right pr-6">
                        <div className="bg-slate-100/50 group-hover:bg-white inline-block px-3 py-1 rounded-lg border border-transparent group-hover:border-slate-200 transition-all">
                          <span className="text-xs font-bold text-slate-400 mr-1 italic">RD$</span>
                          <span className="text-base font-black text-slate-900 leading-tight">
                            {purchase.totalCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
