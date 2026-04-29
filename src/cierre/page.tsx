import * as React from "react"
import { useState, useMemo } from "react"
import { AppLayout } from "@/components/app-layout"
import { useInventory } from "@/lib/inventory-store"
import { useAuth } from "@/lib/auth-context"
import { Navigate } from "react-router-dom"
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle, 
  CardDescription 
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { 
  Calculator, 
  Clock, 
  Fuel, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle,
  Printer,
  DollarSign,
  CreditCard,
  Building2
} from "lucide-react"
import { toast } from "sonner"

export default function CierreCajaPage() {
  const { user } = useAuth()
  const { 
    isShiftOpen, 
    initialMeterReading, 
    currentShiftStartedAt, 
    sales, 
    closeShift,
    shiftHistory
  } = useInventory()
  
  const [finalMeter, setFinalMeter] = useState("")
  const [isClosing, setIsClosing] = useState(false)

  if (!user) return <Navigate to="/login-empleado" />

  // Filter sales for the current shift
  const shiftSales = useMemo(() => {
    if (!currentShiftStartedAt) return []
    return sales.filter(s => new Date(s.date) >= new Date(currentShiftStartedAt))
  }, [sales, currentShiftStartedAt])

  const totals = useMemo(() => {
    return shiftSales.reduce((acc, sale) => ({
      gallons: acc.gallons + sale.gallons,
      revenue: acc.revenue + sale.totalRevenue,
      efectivo: acc.efectivo + (sale.metodoPago === "efectivo" ? sale.totalRevenue : 0),
      tarjeta: acc.tarjeta + (sale.metodoPago === "tarjeta" ? sale.totalRevenue : 0),
      transferencia: acc.transferencia + (sale.metodoPago === "transferencia" ? sale.totalRevenue : 0),
      credito: acc.credito + (sale.metodoPago === "credito" ? sale.totalRevenue : 0),
    }), { gallons: 0, revenue: 0, efectivo: 0, tarjeta: 0, transferencia: 0, credito: 0 })
  }, [shiftSales])

  const finalMeterNum = parseFloat(finalMeter) || 0
  const physicalGallonsSold = isShiftOpen ? Math.max(0, finalMeterNum - initialMeterReading) : 0
  const difference = physicalGallonsSold - totals.gallons
  const isOk = Math.abs(difference) < 0.1 
  
  // Financial impact calculations
  const discrepancyMoney = difference * 250 // Using 250 as placeholder or getting from store
  const expectedMoneyActual = totals.revenue + (difference * 250)

  const handleCloseShift = () => {
    if (!finalMeter || isNaN(parseFloat(finalMeter))) {
      toast.error("Por favor ingresa la lectura final para proceder.")
      return
    }

    if (confirm("¿Estás seguro de que deseas cerrar el turno? Esta acción no se puede deshacer.")) {
      setIsClosing(true)
      // Simulate save delay
      setTimeout(() => {
        closeShift(parseFloat(finalMeter), user.name || "Empleado")
        setIsClosing(false)
        setFinalMeter("")
        toast.success("Turno cerrado con éxito.")
      }, 1000)
    }
  }

  if (!isShiftOpen) {
    return (
      <AppLayout title="Cierre de Caja">
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center">
          <div className="h-24 w-24 rounded-full bg-slate-50 flex items-center justify-center border-4 border-slate-100">
            <Clock className="h-10 w-10 text-slate-300" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black uppercase tracking-tight">No hay un turno abierto</h2>
            <p className="text-slate-500 max-w-sm mx-auto">
              Debes iniciar un turno en la página de Facturación antes de poder realizar el cierre de caja.
            </p>
          </div>
          <Button asChild className="bg-black hover:bg-slate-900 uppercase font-black tracking-widest px-8">
            <a href="/facturacion">Ir a Facturación</a>
          </Button>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Cierre de Caja">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header Summary */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-3xl font-black uppercase tracking-tighter">Cierre de Turno</h2>
            <div className="flex items-center gap-3">
              <Badge variant="outline" className="bg-slate-50 font-mono text-[10px] uppercase">
                Inicio: {new Date(currentShiftStartedAt!).toLocaleString()}
              </Badge>
              <Badge className="bg-black text-white text-[10px] uppercase tracking-widest h-5 px-1.5 font-black">
                {user.name}
              </Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-slate-200 text-slate-500 hover:text-black">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir Borrador
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Data Entry */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-2 border-black shadow-lg">
              <CardHeader className="bg-black text-white py-4">
                <CardTitle className="text-xs uppercase font-black tracking-widest flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Lectura del Contador
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-slate-400">Lectura Inicial</Label>
                  <div className="h-12 bg-slate-50 border border-dashed rounded-lg flex items-center px-4 font-black text-slate-500">
                    {initialMeterReading.toLocaleString()} gal
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="final-meter" className="text-[10px] font-black uppercase text-slate-500">Lectura Final Actual</Label>
                  <div className="relative">
                    <Input
                      id="final-meter"
                      type="number"
                      placeholder="0.00"
                      value={finalMeter}
                      onChange={(e) => setFinalMeter(e.target.value)}
                      className="h-14 text-2xl font-black border-2 border-slate-200 focus:border-black transition-all"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 uppercase">gal</span>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase">Galones Vendidos (Físico)</span>
                    <span className="font-black">{physicalGallonsSold.toLocaleString()} gal</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 font-bold uppercase">Galones Vendidos (Sistema)</span>
                    <span className="font-black">{totals.gallons.toLocaleString()} gal</span>
                  </div>
                  
                  <div className={`flex flex-col gap-2 p-4 rounded-xl border-2 ${isOk ? 'bg-slate-50 border-slate-100' : difference > 0 ? 'bg-amber-50 border-amber-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase text-slate-500">Estado de Despacho</span>
                      {isOk ? (
                        <Badge className="bg-black text-[9px] uppercase">Balanceado</Badge>
                      ) : difference > 0 ? (
                        <Badge className="bg-amber-600 text-white text-[9px] uppercase">⚠️ Excedente</Badge>
                      ) : (
                        <Badge className="bg-red-600 text-white text-[9px] uppercase">⚠️ Déficit</Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {isOk ? (
                          <CheckCircle2 className="h-5 w-5 text-slate-900" />
                        ) : (
                          <AlertTriangle className={`h-5 w-5 ${difference > 0 ? 'text-amber-600' : 'text-red-600'}`} />
                        )}
                        <span className={`text-2xl font-black ${isOk ? 'text-black' : difference > 0 ? 'text-amber-600' : 'text-red-600'}`}>
                          {Math.abs(difference).toLocaleString()} gal
                        </span>
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">
                        {difference > 0 ? 'Entregado de más' : 'Faltante en entrega'}
                      </span>
                    </div>

                    {!isOk && (
                      <div className="pt-2 mt-2 border-t border-current/10">
                        <p className={`text-[10px] font-bold uppercase ${difference > 0 ? 'text-amber-700' : 'text-red-700'}`}>
                          {difference > 0 
                            ? "Se despacho más combustible del facturado." 
                            : "Se facturó más combustible del despachado físicamente."}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4 pt-4">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase text-slate-400">Impacto Financiero</p>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                        <p className="text-[9px] font-bold text-slate-500 uppercase">Dinero Teórico</p>
                        <p className="text-sm font-black">${totals.revenue.toLocaleString()}</p>
                      </div>
                      <div className={`p-3 rounded-lg border ${difference === 0 ? 'bg-slate-50 border-slate-100' : 'bg-black text-white border-black'}`}>
                        <p className={`text-[9px] font-bold uppercase ${difference === 0 ? 'text-slate-500' : 'text-white/60'}`}>Dinero Real Esperado</p>
                        <p className="text-sm font-black">${expectedMoneyActual.toLocaleString()}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <Button 
                  className="w-full h-14 bg-black hover:bg-slate-900 text-white font-black uppercase tracking-widest text-sm"
                  onClick={handleCloseShift}
                  disabled={isClosing}
                >
                  {isClosing ? "Cerrando..." : "Confirmar Cierre de Turno"}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Breakdown */}
          <div className="lg:col-span-2 space-y-8">
            {/* Sales Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-slate-100 shadow-sm">
                <CardContent className="p-4 flex flex-col gap-1 items-center">
                  <DollarSign className="h-4 w-4 text-slate-400" />
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Efectivo</span>
                  <span className="text-lg font-black">${totals.efectivo.toLocaleString()}</span>
                </CardContent>
              </Card>
              <Card className="border-slate-100 shadow-sm">
                <CardContent className="p-4 flex flex-col gap-1 items-center">
                  <CreditCard className="h-4 w-4 text-slate-400" />
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Tarjeta</span>
                  <span className="text-lg font-black">${totals.tarjeta.toLocaleString()}</span>
                </CardContent>
              </Card>
              <Card className="border-slate-100 shadow-sm">
                <CardContent className="p-4 flex flex-col gap-1 items-center">
                  <Building2 className="h-4 w-4 text-slate-400" />
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Transf.</span>
                  <span className="text-lg font-black">${totals.transferencia.toLocaleString()}</span>
                </CardContent>
              </Card>
              <Card className="border-black shadow-md bg-black text-white">
                <CardContent className="p-4 flex flex-col gap-1 items-center">
                  <ArrowRight className="h-4 w-4 text-white/50" />
                  <span className="text-[9px] font-black uppercase text-white/60 tracking-wider">Total RD$</span>
                  <span className="text-lg font-black">${totals.revenue.toLocaleString()}</span>
                </CardContent>
              </Card>
            </div>

            {/* List of Sales */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-black"></div>
                <h3 className="text-sm font-black uppercase tracking-widest text-slate-900">Historial de Ventas del Turno</h3>
              </div>
              <div className="bg-white rounded-xl border-2 border-slate-100 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                      <TableHead className="text-[10px] font-black uppercase">Venta #</TableHead>
                      <TableHead className="text-[10px] font-black uppercase">Hora</TableHead>
                      <TableHead className="text-[10px] font-black uppercase">Metodo</TableHead>
                      <TableHead className="text-right text-[10px] font-black uppercase">Galones</TableHead>
                      <TableHead className="text-right text-[10px] font-black uppercase">Monto</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {shiftSales.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-12 text-slate-400 italic text-xs">
                          No se han registrado ventas en este turno aún.
                        </TableCell>
                      </TableRow>
                    ) : (
                      shiftSales.map((sale) => (
                        <TableRow key={sale.id} className="hover:bg-slate-50 transition-colors">
                          <TableCell className="font-mono text-[10px] text-slate-400">#{sale.id}</TableCell>
                          <TableCell className="text-xs font-bold text-slate-600">
                            {new Date(sale.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-[9px] font-black uppercase px-2 h-5 rounded-full ${
                              sale.metodoPago === 'efectivo' ? 'bg-slate-100' : 'bg-black text-white'
                            }`}>
                              {sale.metodoPago || "Efectivo"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-black text-xs">
                            {sale.gallons.toLocaleString()} <span className="text-[10px] font-normal text-slate-400 italic">gal</span>
                          </TableCell>
                          <TableCell className="text-right font-black text-xs">
                            ${sale.totalRevenue.toLocaleString()}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          </div>
        </div>
        {/* Shift History Report */}
        <div className="space-y-4 pt-8">
          <div className="flex items-center gap-2">
            <div className="h-2 w-8 bg-black"></div>
            <h3 className="text-xl font-black uppercase tracking-widest text-slate-900">Reporte de Cierres Anteriores</h3>
          </div>
          <div className="bg-white rounded-2xl border-2 border-slate-100 overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="text-[10px] font-black uppercase">Fecha/Turno</TableHead>
                  <TableHead className="text-[10px] font-black uppercase">Personal</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-center">Lecturas (I/F)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-right">Galones (F/S)</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-right">Diferencia</TableHead>
                  <TableHead className="text-[10px] font-black uppercase text-right">Monto Real</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {shiftHistory.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-20 text-slate-400 font-medium italic">
                      No hay cierres registrados en el historial.
                    </TableCell>
                  </TableRow>
                ) : (
                  shiftHistory.map((record) => (
                    <TableRow key={record.id} className="group hover:bg-slate-50 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-black">{new Date(record.endedAt).toLocaleDateString()}</span>
                          <span className="text-[9px] font-bold text-slate-400 uppercase">
                            {new Date(record.startedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                            {new Date(record.endedAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[9px] font-black uppercase px-2 py-0">
                          {record.employeeName}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-500">
                          <span>{record.initialMeter.toLocaleString()}</span>
                          <ArrowRight className="h-3 w-3 text-slate-300" />
                          <span className="text-black font-black">{record.finalMeter.toLocaleString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex flex-col">
                          <span className="text-xs font-black">{record.physicalSold.toLocaleString()} gal</span>
                          <span className="text-[9px] font-bold text-slate-400">Sis: {record.systemSold.toLocaleString()}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge className={`text-[9px] font-black ${
                          Math.abs(record.difference) < 0.1 
                            ? 'bg-slate-100 text-slate-600' 
                            : record.difference > 0 ? 'bg-amber-100 text-amber-900' : 'bg-red-100 text-red-900'
                        }`}>
                          {record.difference > 0 ? '+' : ''}{record.difference.toLocaleString()} gal
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-black text-sm">
                        ${record.expectedRevenue.toLocaleString()}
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
