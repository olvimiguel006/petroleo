"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth-context"
import { useInventory, type FuelPurchase } from "@/lib/inventory-store"
import { useOrganization } from "@/lib/organization-store"
import {
  Plus,
  TrendingUp,
  TrendingDown,
  Percent,
  Droplets,
  Package,
  ArrowUp,
  ArrowDown,
  Minus,
  Fuel,
  DollarSign,
} from "lucide-react"

function getPriceTrend(entries: FuelPurchase[], current: FuelPurchase): "up" | "down" | "same" | null {
  const sorted = [...entries].sort((a, b) => a.week - b.week)
  const idx = sorted.findIndex((e) => e.id === current.id)
  if (idx <= 0) return null
  const prev = sorted[idx - 1]
  if (current.pricePerGallon > prev.pricePerGallon) return "up"
  if (current.pricePerGallon < prev.pricePerGallon) return "down"
  return "same"
}

export function InventoryInterface() {
  const { user } = useAuth()
  const { 
    purchases, 
    totalGallons: gallonsInReserve, 
    totalCost: totalInventoryValue, 
    avgCost: avgCostPerGallon, 
    accumulatedProfit: totalProfit,
    addPurchase 
  } = useInventory()
  const { proveedores } = useOrganization()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [form, setForm] = useState({
    gallons: "",
    pricePerGallon: "",
    supplier: "",
    proveedorId: "",
    note: "",
  })
  const [formError, setFormError] = useState("")

  const isAdmin = user?.role === "admin"

  const totalPurchasedGallons = purchases.reduce((sum, p) => sum + p.gallons, 0)

  // Sort purchases by week descending for display
  const sortedPurchases = [...purchases].sort((a, b) => b.week - a.week)

  // Next week number
  const nextWeek = purchases.length > 0 ? Math.max(...purchases.map((p) => p.week)) + 1 : 1

  // Preview cost while filling form
  const previewCost = parseFloat(form.gallons || "0") * parseFloat(form.pricePerGallon || "0")

  // Last entry for price comparison
  const lastEntry = purchases.reduce(
    (latest, p) => (p.week > (latest?.week ?? -1) ? p : latest),
    null as FuelPurchase | null
  )

  const handleAdd = () => {
    const gallons = parseFloat(form.gallons)
    const price = parseFloat(form.pricePerGallon)

    if (!form.gallons || isNaN(gallons) || gallons <= 0) {
      setFormError("Ingresa una cantidad de galones válida.")
      return
    }
    if (!form.pricePerGallon || isNaN(price) || price <= 0) {
      setFormError("Ingresa un precio por galón válido.")
      return
    }

    addPurchase({
      week: nextWeek,
      date: new Date().toISOString().split("T")[0],
      gallons,
      pricePerGallon: price,
      supplier: form.supplier.trim() || "Sin Proveedor",
      proveedorId: form.proveedorId || undefined
    })

    setForm({ gallons: "", pricePerGallon: "", supplier: "", proveedorId: "", note: "" })
    setFormError("")
    setIsDialogOpen(false)
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Valor del Inventario
            </CardTitle>
            <DollarSign className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              ${totalInventoryValue.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {gallonsInReserve.toLocaleString("es-MX")} galones en reserva
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Costo Promedio / Gal
            </CardTitle>
            <Droplets className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold text-slate-900">
              ${avgCostPerGallon.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Basado en {purchases.length} compras
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Ganancias Reales
            </CardTitle>
            {totalProfit >= 0 ? <TrendingUp className="h-4 w-4 text-slate-400" /> : <TrendingDown className="h-4 w-4 text-black" />}
          </CardHeader>
          <CardContent>
            <p className={`text-2xl font-bold ${totalProfit >= 0 ? "text-slate-900" : "text-black underline underline-offset-4"}`}>
              ${totalProfit.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Acumulado calculado por ventas
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Galones en Reserva */}
      <Card className="border-2 border-slate-200 bg-slate-50">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            Estado Actual del Tanque
          </CardTitle>
          <Fuel className="h-5 w-5 text-slate-900" />
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-slate-900">
            {gallonsInReserve > 0 ? `${gallonsInReserve.toLocaleString("es-MX")} gal` : "0 gal"}
          </p>
          <div className="flex items-center gap-4 mt-2">
            <Badge variant="secondary" className="font-mono">
              Costo Promedio: ${avgCostPerGallon.toFixed(2)} /gal
            </Badge>
            {gallonsInReserve < 50000 && gallonsInReserve > 0 && (
              <Badge variant="secondary" className="animate-pulse bg-slate-900 text-white">
                Inventario Bajo
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>


      {/* Almacenamiento Section */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-slate-100">
            <Fuel className="h-5 w-5 text-slate-900" />
          </div>
          <div>
            <h2 className="text-lg font-semibold leading-none">Almacenamiento</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Registro de compras de combustible diesel
            </p>
          </div>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); setFormError("") }}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Agregar
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Registrar Compra de Combustible</DialogTitle>
              <DialogDescription>
                Semana <strong>{nextWeek}</strong>. El precio que ingreses se guardará de forma fija para esta compra. 
                Los precios de semanas anteriores no se modificarán.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col gap-4 py-2">
              {/* Gallons */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="gallons">Galones comprados</Label>
                <Input
                  id="gallons"
                  type="number"
                  min="1"
                  placeholder="Ej: 200"
                  value={form.gallons}
                  onChange={(e) => setForm({ ...form, gallons: e.target.value })}
                />
              </div>

              {/* Price per gallon */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="price">
                  Precio por galón esta semana ($)
                </Label>
                {lastEntry && (
                  <p className="text-xs text-muted-foreground">
                    Precio semana anterior: ${lastEntry.pricePerGallon.toFixed(2)}/gal
                  </p>
                )}
                <Input
                  id="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Ej: 350.00"
                  value={form.pricePerGallon}
                  onChange={(e) => setForm({ ...form, pricePerGallon: e.target.value })}
                />
                {/* Price trend indicator */}
                {lastEntry && form.pricePerGallon && !isNaN(parseFloat(form.pricePerGallon)) && (
                  <div className="flex items-center gap-1 text-xs mt-0.5">
                    {parseFloat(form.pricePerGallon) > lastEntry.pricePerGallon ? (
                      <>
                        <ArrowUp className="h-3 w-3 text-emerald-600" />
                        <span className="text-emerald-600 font-bold">
                          Precio subió +${(parseFloat(form.pricePerGallon) - lastEntry.pricePerGallon).toFixed(2)} respecto a la semana anterior
                        </span>
                      </>
                    ) : parseFloat(form.pricePerGallon) < lastEntry.pricePerGallon ? (
                      <>
                        <ArrowDown className="h-3 w-3 text-red-600" />
                        <span className="text-red-600 font-bold">
                          Precio bajó -${(lastEntry.pricePerGallon - parseFloat(form.pricePerGallon)).toFixed(2)} respecto a la semana anterior
                        </span>
                      </>
                    ) : (
                      <>
                        <Minus className="h-3 w-3 text-muted-foreground" />
                        <span className="text-muted-foreground">
                          Precio se mantiene igual que la semana anterior
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Supplier */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="supplier">Proveedor (opcional)</Label>
                {proveedores.length > 0 ? (
                  <select
                    id="supplier-select"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    value={form.proveedorId}
                    onChange={(e) => {
                      const p = proveedores.find(prov => prov.id === e.target.value);
                      setForm({ 
                        ...form, 
                        proveedorId: e.target.value, 
                        supplier: p ? p.nombre : "" 
                      });
                    }}
                  >
                    <option value="">Seleccione un proveedor...</option>
                    {proveedores.map(p => (
                      <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                  </select>
                ) : null}
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase font-bold px-1">
                    {proveedores.length > 0 ? "O escriba nombre personalizado" : "Nombre del proveedor"}
                  </p>
                  <Input
                    placeholder="Ej: Distribuidora Gasoil"
                    value={form.supplier}
                    onChange={(e) => setForm({ ...form, supplier: e.target.value, proveedorId: "" })}
                  />
                </div>
              </div>

              {/* Optional note */}
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="note">Nota (opcional)</Label>
                <Input
                  id="note"
                  placeholder="Ej: Precio aumentó esta semana"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                />
              </div>

              {/* Live preview of total cost */}
              {previewCost > 0 && (
                <div className="rounded-lg bg-muted px-4 py-3">
                  <p className="text-xs text-muted-foreground">Costo total de esta compra</p>
                  <p className="text-xl font-bold mt-0.5">
                    ${previewCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {form.gallons} gal × ${parseFloat(form.pricePerGallon || "0").toFixed(2)}/gal
                  </p>
                </div>
              )}

              {formError && (
                <p className="text-sm text-black font-bold italic underline decoration-slate-300 underline-offset-4">{formError}</p>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => { setIsDialogOpen(false); setFormError("") }}>
                Cancelar
              </Button>
              <Button onClick={handleAdd}>Guardar Compra</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Purchases Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-20">Semana</TableHead>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Proveedor</TableHead>
                  <TableHead className="text-right">Galones</TableHead>
                  <TableHead className="text-right">Precio/Gal</TableHead>
                  <TableHead className="text-right">Variación</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Nota</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedPurchases.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                      <Package className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No hay compras registradas.</p>
                      <p className="text-xs mt-1">Presiona &quot;Agregar&quot; para comenzar.</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedPurchases.map((entry) => {
                    const trend = getPriceTrend(purchases, entry)
                    return (
                      <TableRow key={entry.id}>
                        <TableCell>
                          <Badge variant="outline" className="font-mono">
                            S{entry.week}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {entry.date}
                        </TableCell>
                        <TableCell className="font-medium">{entry.supplier}</TableCell>
                        <TableCell className="text-right font-mono">
                          {entry.gallons.toLocaleString("es-MX")} gal
                        </TableCell>
                        <TableCell className="text-right font-mono font-semibold">
                          ${entry.pricePerGallon.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-right">
                          {trend === null ? (
                            <span className="text-xs text-muted-foreground">—</span>
                          ) : trend === "up" ? (
                            <span className="flex items-center justify-end gap-1 text-xs text-emerald-600 font-bold">
                              <ArrowUp className="h-3 w-3" /> Subió
                            </span>
                          ) : trend === "down" ? (
                            <span className="flex items-center justify-end gap-1 text-xs text-red-600 font-bold">
                              <ArrowDown className="h-3 w-3" /> Bajó
                            </span>
                          ) : (
                            <span className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
                              <Minus className="h-3 w-3" /> Igual
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          ${entry.totalCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[140px] truncate">
                          {entry.note ?? "—"}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Footer Summary */}
      {purchases.length > 0 && (
        <div className="rounded-lg bg-muted px-4 py-3 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground">Semanas registradas</p>
            <p className="font-semibold">{purchases.length}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Total galones comprados</p>
            <p className="font-semibold">{totalPurchasedGallons.toLocaleString("es-MX")} gal</p>
          </div>
          <div>
            <p className="text-muted-foreground">Precio promedio/gal</p>
            <p className="font-semibold">${avgCostPerGallon.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Galones en reserva</p>
            <p className="font-semibold text-slate-900">{gallonsInReserve.toLocaleString("es-MX")} gal</p>
          </div>
        </div>
      )}
    </div>
  )
}
