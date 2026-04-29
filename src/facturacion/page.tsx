"use client"

import { useState, useEffect } from "react"
import { AppLayout } from "@/components/app-layout"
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
import { useAuth } from "@/lib/auth-context"
import { Search, Filter, Download, Plus, Receipt, History, AlertCircle, CreditCard, DollarSign, Fuel } from "lucide-react"
import { useInventory } from "@/lib/inventory-store"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { exportToCSV } from "@/lib/utils"
import { ReceiptPrintable } from "@/components/receipt-printable"
import { FuelSale } from "@/lib/inventory-store"
import { useOrganization, Cliente } from "@/lib/organization-store"
import { toast } from "sonner"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function FacturacionPage() {
  const { user } = useAuth()
  const { 
    sales, 
    totalGallons: gallonsInReserve, 
    avgCost: currentAvgCost = 0,
    marketPrice = 0,
    addSale,
    isShiftOpen,
    openShift,
    closeShift,
    initialMeterReading,
    shiftHistory
  } = useInventory()
  const { clientes, registrarCargo, registrarAbono } = useOrganization()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isReceiptOpen, setIsReceiptOpen] = useState(false)
  const [selectedSale, setSelectedSale] = useState<FuelSale | null>(null)
  const [saleMode, setSaleMode] = useState<"amount" | "gallons">("amount")
  const [paymentMethod, setPaymentMethod] = useState<"efectivo" | "tarjeta" | "transferencia" | "credito">("efectivo")
  const [selectedClientId, setSelectedClientId] = useState<string>("")
  const [initialMeter, setInitialMeter] = useState(shiftHistory.length > 0 ? shiftHistory[0].finalMeter.toString() : "")
  
  // Sync initialMeter with last history when shift is not open
  useEffect(() => {
    if (!isShiftOpen && shiftHistory.length > 0) {
      setInitialMeter(shiftHistory[0].finalMeter.toString())
    }
  }, [isShiftOpen, shiftHistory])

  const [form, setForm] = useState({
    amount: "",
    gallons: "",
    client: "",
  })
  const [formError, setFormError] = useState("")

  const isAdmin = user?.role === "admin"

  const filteredSales = sales.filter((sale) => {
    return (
      sale.id.includes(searchTerm)
    )
  })

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.totalRevenue, 0)
  
  const handleAddSale = () => {
    const price = marketPrice

    if (price <= 0) {
      setFormError("El administrador debe configurar un precio de venta válido en Ajustes.")
      return
    }

    if (paymentMethod === "credito" && !selectedClientId) {
      setFormError("Debes seleccionar un cliente para ventas a crédito.")
      return
    }

    let calculatedGallons = 0
    
    if (saleMode === "amount") {
      const amount = parseFloat(form.amount)
      if (!form.amount || isNaN(amount) || amount <= 0) {
        setFormError("Ingresa un monto en RD$ válido.")
        return
      }
      calculatedGallons = amount / price
    } else {
      const gallons = parseFloat(form.gallons)
      if (!form.gallons || isNaN(gallons) || gallons <= 0) {
        setFormError("Ingresa una cantidad de galones válida.")
        return
      }
      calculatedGallons = gallons
    }

    if (calculatedGallons > gallonsInReserve) {
      setFormError(`No hay suficiente combustible. Se requieren ${calculatedGallons.toFixed(2)} gal, pero solo hay ${gallonsInReserve.toFixed(2)} gal.`)
      return
    }

    const revenue = calculatedGallons * price

    // Verification for credit limit
    if (paymentMethod === "credito") {
      const cliente = clientes.find(c => c.id === selectedClientId)
      if (cliente && cliente.limiteCredito > 0 && (cliente.balanceActual + revenue) > cliente.limiteCredito) {
        setFormError(`Venta supera el límite de crédito del cliente. Balance: $${cliente.balanceActual.toFixed(2)}, Límite: $${cliente.limiteCredito.toFixed(2)}`)
        return
      }
    }

    const { success, error, sale } = addSale({
      date: new Date().toISOString().split("T")[0],
      week: 0,
      gallons: calculatedGallons,
      pricePerGallon: price,
      sucursalId: user?.sucursalId || "1",
      metodoPago: paymentMethod,
      clienteId: selectedClientId || undefined
    })

    if (success) {
      if (paymentMethod === "credito" && selectedClientId) {
        registrarCargo(selectedClientId, revenue)
      }

      setForm({ amount: "", gallons: "", client: "" })
      setSelectedClientId("")
      setPaymentMethod("efectivo")
      setFormError("")
      setIsDialogOpen(false)

      if (sale) {
        setSelectedSale(sale)
        setIsReceiptOpen(true)
      }
    } else {
      setFormError(error || "Ocurrió un error al registrar la venta.")
    }
  }

  const previewGallons = saleMode === "amount" 
    ? (marketPrice > 0 ? parseFloat(form.amount || "0") / marketPrice : 0)
    : parseFloat(form.gallons || "0")
    
  const previewRevenue = saleMode === "amount"
    ? parseFloat(form.amount || "0")
    : (parseFloat(form.gallons || "0") * marketPrice)

  return (
    <AppLayout title="Facturacion">
      {/* Shift Opening Dialog */}
      {!isShiftOpen && (
        <div className="fixed inset-0 z-[100] bg-white flex items-center justify-center p-4">
          <Card className="w-full max-w-md shadow-2xl border-2 border-black">
            <CardHeader className="bg-black text-white rounded-t-lg">
              <CardTitle className="flex items-center gap-2 uppercase tracking-widest text-sm font-black">
                <Fuel className="h-5 w-5" />
                Inicio de Facturación
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-4">
                <p className="text-sm font-medium text-slate-600">
                  Antes de comenzar a facturar, ingresa la lectura actual (galones) que muestra el contador del dispensador.
                </p>
                
                {shiftHistory.length > 0 && (
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 flex justify-between items-center group hover:border-black/10 transition-colors">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-black uppercase text-slate-400 tracking-widest">Cierre Anterior</p>
                      <p className="text-xs font-bold text-slate-500">{new Date(shiftHistory[0].endedAt).toLocaleDateString()} {new Date(shiftHistory[0].endedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-black text-slate-900">{shiftHistory[0].finalMeter.toLocaleString()} gal</p>
                      <button 
                        className="text-[9px] font-black uppercase text-slate-400 hover:text-black underline underline-offset-2"
                        onClick={() => setInitialMeter(shiftHistory[0].finalMeter.toString())}
                      >
                        Usar esta lectura
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid gap-2 pt-2">
                  <Label htmlFor="initial-meter" className="text-xs font-black uppercase text-slate-400 flex justify-between">
                    <span>Lectura Inicial de Galones</span>
                    <span className="text-red-500">* Requerido</span>
                  </Label>
                  <div className="relative">
                    <Input
                      id="initial-meter"
                      type="number"
                      placeholder="0.00"
                      value={initialMeter}
                      onChange={(e) => setInitialMeter(e.target.value)}
                      className={`text-2xl font-black h-14 pl-4 border-2 transition-colors ${
                        !initialMeter ? "border-red-200 bg-red-50/30" : "border-black focus:ring-0"
                      }`}
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold uppercase text-[10px]">galones</span>
                  </div>
                  {!initialMeter && (
                    <p className="text-[10px] text-red-500 font-bold uppercase animate-pulse">
                      Debes ingresar la lectura para poder facturar
                    </p>
                  )}
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Button 
                  className={`w-full h-14 font-black uppercase tracking-widest transition-all ${
                    !initialMeter || isNaN(parseFloat(initialMeter))
                      ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                      : "bg-black hover:bg-slate-900 text-white hover:scale-[1.01] shadow-lg shadow-black/20"
                  }`}
                  onClick={() => {
                    const reading = parseFloat(initialMeter);
                    if (!isNaN(reading) && reading >= 0) {
                      openShift(reading);
                      toast.success("Turno iniciado correctamente");
                    } else {
                      toast.error("Ingresa una lectura válida para continuar");
                    }
                  }}
                  disabled={!initialMeter || isNaN(parseFloat(initialMeter))}
                >
                  {initialMeter ? "Abrir Turno y Comenzar" : "Ingrese Lectura para Continuar"}
                </Button>
                
                {isAdmin && (
                  <Button 
                    variant="link" 
                    className="text-slate-400 hover:text-black font-bold uppercase text-[10px]"
                    onClick={() => {
                      openShift(0);
                      toast.info("Turno iniciado como administrador (Lectura omitida)");
                    }}
                  >
                    Omitir y entrar (Admin)
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="flex flex-col gap-6">
        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Lectura Inicial
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {initialMeterReading.toLocaleString()} gal
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Facturado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                ${totalRevenue.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Tanque Actual
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold text-slate-900">
                  {gallonsInReserve.toLocaleString("es-MX")} gal
                </p>
                {gallonsInReserve < 50000 && gallonsInReserve > 0 && (
                  <Badge variant="secondary" className="animate-pulse text-[10px] h-5 bg-slate-900 text-white">BAJO</Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Dialog open={isDialogOpen} onOpenChange={(open) => { 
            setIsDialogOpen(open); 
            setFormError("");
            if (!open) {
              setPaymentMethod("contado");
              setSelectedClientId("");
            }
          }}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Registrar Venta
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Nueva Venta de Diésel</DialogTitle>
                <DialogDescription>
                  Registra una nueva venta. Puedes seleccionar el método de pago (Contado o Crédito).
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4 space-y-1">
                <div className="grid gap-2">
                  <Label>Método de Pago</Label>
                  <Tabs value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)} className="w-full">
                    <TabsList className="grid w-full grid-cols-4 h-11 bg-muted/50 p-1">
                      <TabsTrigger value="efectivo" className="text-[10px] md:text-xs px-1">Efectivo</TabsTrigger>
                      <TabsTrigger value="tarjeta" className="text-[10px] md:text-xs px-1">Tarjeta</TabsTrigger>
                      <TabsTrigger value="transferencia" className="text-[10px] md:text-xs px-1 uppercase leading-[1.1]">Transf.</TabsTrigger>
                      <TabsTrigger value="credito" className="text-[10px] md:text-xs px-1">Crédito</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>

                {paymentMethod === "credito" && (
                  <div className="grid gap-2 animate-in fade-in slide-in-from-top-2 duration-300">
                    <Label htmlFor="v-client">Seleccionar Cliente</Label>
                    <Select value={selectedClientId} onValueChange={setSelectedClientId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Busca un cliente..." />
                      </SelectTrigger>
                      <SelectContent>
                        {clientes.filter(c => c.estado === "activo").map(cliente => (
                          <SelectItem key={cliente.id} value={cliente.id}>
                            {cliente.nombre} (Bal: ${cliente.balanceActual.toFixed(0)})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <Tabs value={saleMode} onValueChange={(v) => setSaleMode(v as "amount" | "gallons")} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="amount">Por Pesos ($)</TabsTrigger>
                    <TabsTrigger value="gallons">Por Galones (gal)</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="amount" className="space-y-4 pt-4">
                    <div className="grid gap-2">
                      <Label htmlFor="v-amount">Monto en RD$</Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                        <Input
                          id="v-amount"
                          type="number"
                          placeholder="Ej: 500"
                          value={form.amount}
                          onChange={(e) => setForm({ ...form, amount: e.target.value })}
                          className="pl-7"
                        />
                      </div>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="gallons" className="space-y-4 pt-4">
                    <div className="grid gap-2">
                      <Label htmlFor="v-gallons">Cantidad en Galones</Label>
                      <div className="relative">
                        <Input
                          id="v-gallons"
                          type="number"
                          placeholder="Ej: 5.5"
                          value={form.gallons}
                          onChange={(e) => setForm({ ...form, gallons: e.target.value })}
                          className="pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xs font-medium bg-muted px-1.5 py-0.5 rounded">gal</span>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="grid gap-2">
                  <Label>Precio de Venta Actual</Label>
                  <div className="px-3 py-2 border rounded-md bg-muted/50 font-bold text-primary flex justify-between items-center">
                    <span>${(marketPrice ?? 0).toFixed(2)} / gal</span>
                    <Badge variant="outline" className="text-[10px] h-5 uppercase">Fijo</Badge>
                  </div>
                </div>

                {(previewRevenue > 0 || previewGallons > 0) && (
                  <div className="rounded-lg border p-4 bg-muted/50 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">Galones:</span>
                      <span className="font-bold">{previewGallons.toFixed(2)} gal</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Total a Pagar:</span>
                      <span className="text-lg font-bold text-slate-900">
                        ${previewRevenue.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                      </span>
                    </div>
                    
                    {previewGallons > gallonsInReserve && (
                      <div className="text-[10px] text-black font-bold flex items-center gap-1 mt-1">
                        <AlertCircle className="h-3 w-3" />
                        SUPERA EL INVENTARIO DISPONIBLE
                      </div>
                    )}
                  </div>
                )}

                {formError && (
                  <div className="flex items-center gap-2 text-sm text-black font-medium bg-slate-50 p-2 rounded border border-slate-200">
                    <AlertCircle className="h-4 w-4" />
                    <span>{formError}</span>
                  </div>
                )}
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                <Button 
                  onClick={handleAddSale} 
                  disabled={
                    (saleMode === "amount" ? (!form.amount || parseFloat(form.amount) <= 0) : (!form.gallons || parseFloat(form.gallons) <= 0)) || 
                    marketPrice <= 0 || 
                    previewGallons > gallonsInReserve ||
                    (paymentMethod === "credito" && !selectedClientId)
                  }
                >
                  Registrar Venta
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {isShiftOpen && (
            <Button 
              variant="outline" 
              className="border-red-200 text-red-600 hover:bg-red-50 font-bold uppercase tracking-widest text-[10px]"
              onClick={() => {
                if (confirm("¿Estás seguro de que deseas cerrar el turno de facturación?")) {
                  closeShift();
                  toast.success("Turno cerrado correctamente");
                }
              }}
            >
              Finalizar Turno
            </Button>
          )}
        </div>

        {/* Sales Table */}
        <Card>
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle>Historial de Ventas</CardTitle>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Factura #</TableHead>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Metodo</TableHead>
                    <TableHead className="text-right">Galones</TableHead>
                    <TableHead className="text-right">Precio</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Acción</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSales.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                        No hay ventas registradas
                      </TableCell>
                    </TableRow>
                  ) : (
                    [...filteredSales].reverse().map((sale) => (
                      <TableRow key={sale.id}>
                        <TableCell className="font-bold text-xs">#{sale.id}</TableCell>
                        <TableCell className="text-sm">{sale.date}</TableCell>
                        <TableCell>
                        <Badge variant="outline" className={`text-[10px] uppercase ${sale.metodoPago === "credito" ? "bg-black text-white" : "bg-slate-100 text-slate-900"}`}>
                          {sale.metodoPago}
                        </Badge>
                        </TableCell>
                        <TableCell className="text-right">{sale.gallons.toFixed(2)} gal</TableCell>
                        <TableCell className="text-right">${sale.pricePerGallon.toFixed(2)}</TableCell>
                        <TableCell className="text-right font-bold">
                          ${sale.totalRevenue.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => {
                              setSelectedSale(sale)
                              setIsReceiptOpen(true)
                            }}
                          >
                            <Receipt className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Sales Receipt Dialog */}
      <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Recibo de Venta</DialogTitle>
            <DialogDescription className="sr-only">
              Vista previa del recibo de venta para imprimir.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-center p-4">
            {selectedSale && <ReceiptPrintable sale={selectedSale} />}
          </div>
          
          <DialogFooter className="flex flex-row justify-between w-full print:hidden">
            <Button variant="outline" onClick={() => setIsReceiptOpen(false)}>Cerrar</Button>
            <Button onClick={() => {
              // Pequeño retraso para asegurar que el DOM esté listo en el iframe
              setTimeout(() => {
                window.print();
              }, 150);
            }}>
              Imprimir Recibo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Print-only section - positioned off-screen to ensure DOM presence but hidden from UI */}
      <div className="absolute -top-[9999px] left-0 w-full print:relative print:top-0 print:block print-section bg-white">
        <div className="flex justify-center w-full">
          {selectedSale && <ReceiptPrintable sale={selectedSale} />}
        </div>
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          @page { size: auto; margin: 0; }
          
          /* Ocultar interfaz */
          #root > div:not(.print-section),
          header,
          [role="dialog"],
          .flex {
            display: none !important;
          }
          
          body, html {
            background-color: white !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Forzar visibilidad de la sección de impresión */
          .print-section {
            display: block !important;
            visibility: visible !important;
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            z-index: 99999 !important;
          }

          .print-section * {
            visibility: visible !important;
            font-family: 'Courier New', Courier, monospace !important;
          }
        }
      `}} />
    </AppLayout>
  )
}
