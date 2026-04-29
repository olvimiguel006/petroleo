import * as React from "react"
import { useState } from "react"
import { Navigate } from "react-router-dom"
import { 
  Plus, 
  Search, 
  Truck, 
  MoreVertical, 
  Trash2, 
  Edit2, 
  Phone, 
  Mail, 
  MapPin, 
  User,
  History,
  FileText,
  DollarSign,
  ShoppingBag,
  CreditCard
} from "lucide-react"
import { jsPDF } from "jspdf"
import "jspdf-autotable"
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useOrganization, Proveedor } from "@/lib/organization-store"
import { useInventory } from "@/lib/inventory-store"
import { useAuth } from "@/lib/auth-context"
import { toast } from "sonner"

export default function ProveedoresPage() {
  const { user } = useAuth()
  const { proveedores, addProveedor, updateProveedor, deleteProveedor, registrarCargoProveedor, registrarAbonoProveedor } = useOrganization()
  const { purchases, addPurchase } = useInventory()
  
  const [searchTerm, setSearchTerm] = useState("")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isHistoryDialogOpen, setIsHistoryDialogOpen] = useState(false)
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false)
  const [historyFilter, setHistoryFilter] = useState<"todos" | "contado" | "credito">("todos")
  const [isOrderDialogOpen, setIsOrderDialogOpen] = useState(false)
  const [selectedProveedor, setSelectedProveedor] = useState<Proveedor | null>(null)

  const [paymentForm, setPaymentForm] = useState({
    proveedorId: "",
    amount: "",
  })
  const [paymentError, setPaymentError] = useState("")

  const [orderData, setOrderData] = useState({
    gallons: "",
    pricePerGallon: "240.00",
    paymentType: "efectivo" as "efectivo" | "tarjeta" | "transferencia" | "credito"
  })

  const [formData, setFormData] = useState({
    nombre: "",
    rnc: "",
    telefono: "",
    email: "",
    direccion: "",
    contacto: "",
    estado: "activo" as "activo" | "inactivo"
  })

  const isAdmin = user?.role === "admin"

  const downloadHistoryPDF = () => {
    if (!selectedProveedor) return

    const doc = new jsPDF()
    const filteredPurchases = getProveedorPurchases(selectedProveedor.id)
      .filter(p => {
        if (historyFilter === "todos") return true;
        if (historyFilter === "credito") return p.metodoPago === "credito";
        return p.metodoPago !== "credito";
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

    // Header
    doc.setFontSize(20)
    doc.text(`Historial de Compras`, 14, 22)
    doc.setFontSize(16)
    doc.text(selectedProveedor.nombre, 14, 30)
    
    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`RNC: ${selectedProveedor.rnc || "N/A"}`, 14, 38)
    doc.text(`Fecha de Reporte: ${new Date().toLocaleDateString()}`, 14, 43)
    doc.text(`Filtro: ${historyFilter.toUpperCase()}`, 14, 48)

    // Table
    const tableData = filteredPurchases.map(p => [
      new Date(p.date).toLocaleDateString(),
      p.metodoPago.toUpperCase(),
      p.gallons.toLocaleString() + " gal",
      "$" + p.pricePerGallon.toFixed(2),
      "$" + p.totalCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })
    ])

    // @ts-ignore
    doc.autoTable({
      startY: 55,
      head: [["Fecha", "Metodo", "Galones", "Precio/Gal", "Total"]],
      body: tableData,
      theme: 'striped',
      headStyles: { fillColor: [0, 0, 0] }
    })

    const finalY = (doc as any).lastAutoTable.finalY || 60
    doc.setFontSize(14)
    doc.setTextColor(0)
    const total = filteredPurchases.reduce((sum, p) => sum + p.totalCost, 0)
    doc.text(`Total Acumulado: RD$ ${total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}`, 14, finalY + 15)

    doc.save(`historial_${selectedProveedor.nombre.replace(/\s+/g, '_')}_${historyFilter}.pdf`)
  }

  if (!user) return <Navigate to="/login-empleado" />

  const filteredProveedores = proveedores.filter(p => 
    p.nombre.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.rnc?.includes(searchTerm) ||
    p.contacto?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getProveedorPurchases = (id: string) => {
    return purchases.filter(p => p.proveedorId === id)
  }

  const getProveedorTotalSpent = (id: string) => {
    return getProveedorPurchases(id).reduce((sum, p) => sum + p.totalCost, 0)
  }

  const handleAddProveedor = () => {
    if (!formData.nombre) {
      toast.error("El nombre es obligatorio")
      return
    }

    const payload = {
      nombre: formData.nombre,
      rnc: formData.rnc,
      telefono: formData.telefono,
      email: formData.email,
      direccion: formData.direccion,
      contacto: formData.contacto,
      estado: formData.estado
    }

    if (selectedProveedor) {
      updateProveedor(selectedProveedor.id, payload)
      toast.success("Proveedor actualizado exitosamente")
    } else {
      addProveedor(payload)
      toast.success("Proveedor agregado exitosamente")
    }

    setIsAddDialogOpen(false)
    resetForm()
  }

  const resetForm = () => {
    setFormData({ 
      nombre: "", 
      rnc: "", 
      telefono: "", 
      email: "",
      direccion: "",
      contacto: "",
      estado: "activo" 
    })
    setSelectedProveedor(null)
  }

  const handleEdit = (proveedor: Proveedor) => {
    setSelectedProveedor(proveedor)
    setFormData({
      nombre: proveedor.nombre,
      rnc: proveedor.rnc || "",
      telefono: proveedor.telefono,
      email: proveedor.email || "",
      direccion: proveedor.direccion || "",
      contacto: proveedor.contacto || "",
      estado: proveedor.estado
    })
    setIsAddDialogOpen(true)
  }

  const handleSupplierPayment = () => {
    const amount = parseFloat(paymentForm.amount)
    if (!paymentForm.proveedorId) {
      setPaymentError("Seleccione un proveedor")
      return
    }
    if (isNaN(amount) || amount <= 0) {
      setPaymentError("Ingrese un monto válido")
      return
    }

    registrarAbonoProveedor(paymentForm.proveedorId, amount)
    setPaymentForm({ proveedorId: "", amount: "" })
    setPaymentError("")
    setIsPaymentDialogOpen(false)
    toast.success("Pago a proveedor registrado correctamente")
  }

  const selectedProveedorForPayment = proveedores.find(p => p.id === paymentForm.proveedorId)

  const handleCreateOrder = () => {
    if (!selectedProveedor) return
    const gallons = parseFloat(orderData.gallons)
    const price = parseFloat(orderData.pricePerGallon)

    if (isNaN(gallons) || gallons <= 0) {
      toast.error("Ingrese una cantidad válida de galones")
      return
    }

    const nextWeek = purchases.length > 0 ? Math.max(...purchases.map((p) => p.week)) + 1 : 1

    // Record in inventory
    addPurchase({
      date: new Date().toISOString().split("T")[0],
      week: nextWeek,
      gallons,
      pricePerGallon: price,
      supplier: selectedProveedor.nombre,
      proveedorId: selectedProveedor.id,
      metodoPago: orderData.paymentType
    })

    // If credit, update supplier balance
    if (orderData.paymentType === "credito") {
      registrarCargoProveedor(selectedProveedor.id, gallons * price)
      toast.success(`Compra a crédito registrada: $${(gallons * price).toLocaleString()}`)
    } else {
      toast.success("Compra al contado registrada en inventario")
    }

    setIsOrderDialogOpen(false)
    setOrderData({ gallons: "", pricePerGallon: "240.00", paymentType: "efectivo" })
  }

  return (
    <AppLayout title="Gestión de Proveedores">
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Proveedores Totales</CardTitle>
              <Truck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{proveedores.length}</div>
              <p className="text-xs text-muted-foreground">
                {proveedores.filter(p => p.estado === "activo").length} activos
              </p>
            </CardContent>
          </Card>
          <Card className="bg-slate-50 border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Inversión Total en Compras</CardTitle>
              <DollarSign className="h-4 w-4 text-slate-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black">
                ${purchases.filter(p => p.proveedorId).reduce((sum, p) => sum + p.totalCost, 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground">
                Consolidado de todas las facturas registradas
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-4 rounded-xl border">
          <div className="relative w-full md:max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nombre, RNC o contacto..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            {isAdmin && (
              <>
                <Button 
                  onClick={() => {
                    setSelectedProveedor(null)
                    setIsOrderDialogOpen(true)
                  }}
                  variant="outline"
                  className="flex-1 md:flex-none border-slate-200 text-slate-900 hover:bg-slate-100 font-bold uppercase tracking-wider text-[10px] md:text-sm"
                >
                  Registro de compra
                </Button>
                <Button onClick={() => setIsAddDialogOpen(true)} className="flex-1 md:flex-none bg-black hover:bg-slate-900 font-bold uppercase tracking-wider text-white text-[10px] md:text-sm">
                  Agregar Proveedor
                </Button>
                <Button 
                  onClick={() => setIsPaymentDialogOpen(true)} 
                  variant="outline"
                  className="flex-1 md:flex-none border-slate-200 text-slate-900 hover:bg-slate-100 font-bold uppercase tracking-wider text-[10px] md:text-sm"
                >
                  <DollarSign className="h-4 w-4 mr-1" />
                  Pago de Deuda
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Proveedor / RNC</TableHead>
                <TableHead>Balance Pendiente</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Teléfono / Email</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProveedores.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No se encontraron proveedores
                  </TableCell>
                </TableRow>
              ) : (
                filteredProveedores.map((proveedor) => (
                  <TableRow key={proveedor.id}>
                    <TableCell>
                      <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{proveedor.nombre}</span>
                          {getProveedorPurchases(proveedor.id).length > 0 && (
                            <Badge variant="secondary" className="text-[9px] h-4 px-1.5 font-bold">
                              {getProveedorPurchases(proveedor.id).length} ops
                            </Badge>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground">{proveedor.rnc || "Sin RNC"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className={`font-bold ${proveedor.balanceActual > 0 ? "text-black underline underline-offset-4" : "text-slate-500"}`}>
                          ${(proveedor.balanceActual || 0).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-[10px] uppercase font-bold text-muted-foreground">Deuda actual</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span className="text-sm">{proveedor.contacto || "N/A"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          {proveedor.telefono}
                        </div>
                        {proveedor.email && (
                          <div className="flex items-center gap-2 text-xs">
                            <Mail className="h-3 w-3 text-muted-foreground" />
                            {proveedor.email}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={proveedor.estado === "activo" ? "default" : "secondary"}>
                        {proveedor.estado === "activo" ? "Activo" : "Inactivo"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          {isAdmin && (
                            <DropdownMenuItem onClick={() => {
                              setSelectedProveedor(proveedor)
                              setIsOrderDialogOpen(true)
                            }} className="text-slate-900 font-bold">
                              <ShoppingBag className="h-4 w-4 mr-2" />
                              Registro de compra
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onClick={() => {
                            setSelectedProveedor(proveedor)
                            setIsHistoryDialogOpen(true)
                          }}>
                            <History className="h-4 w-4 mr-2" />
                            Ver Historial
                          </DropdownMenuItem>
                          
                          {isAdmin && (
                            <>
                              <DropdownMenuItem onClick={() => handleEdit(proveedor)}>
                                <Edit2 className="h-4 w-4 mr-2" />
                                Editar
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="text-slate-400 focus:text-black"
                                onClick={() => {
                                  if (confirm("¿Estás seguro de eliminar este proveedor?")) {
                                    deleteProveedor(proveedor.id)
                                    toast.success("Proveedor eliminado")
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Eliminar
                              </DropdownMenuItem>
                            </>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        </div>
      </div>

      <Dialog open={isAddDialogOpen} onOpenChange={(open) => {
        setIsAddDialogOpen(open)
        if (!open) resetForm()
      }}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {selectedProveedor ? "Editar Proveedor" : "Agregar Proveedor"}
            </DialogTitle>
            <DialogDescription>
              Complete la información del proveedor para el registro de compras.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="p-nombre" className="font-semibold">Nombre del Proveedor</Label>
                <Input 
                  id="p-nombre" 
                  placeholder="Ej: Distribuidora Gasoil"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-rnc" className="font-semibold">RNC / ID</Label>
                <Input 
                  id="p-rnc" 
                  placeholder="Opcional"
                  value={formData.rnc}
                  onChange={(e) => setFormData({ ...formData, rnc: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="p-contacto" className="font-semibold">Persona de Contacto</Label>
                <Input 
                  id="p-contacto" 
                  placeholder="Nombre del vendedor"
                  value={formData.contacto}
                  onChange={(e) => setFormData({ ...formData, contacto: e.target.value })}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="p-telefono" className="font-semibold">Teléfono</Label>
                <Input 
                  id="p-telefono" 
                  placeholder="809-000-0000"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="p-email" className="font-semibold">Correo Electrónico</Label>
              <Input 
                id="p-email" 
                type="email"
                placeholder="proveedor@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="p-direccion" className="font-semibold">Dirección</Label>
              <Input 
                id="p-direccion" 
                placeholder="Dirección física"
                value={formData.direccion}
                onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="p-estado" className="font-semibold">Estado</Label>
              <select 
                id="p-estado"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                value={formData.estado}
                onChange={(e) => setFormData({ ...formData, estado: e.target.value as any })}
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleAddProveedor}>
              {selectedProveedor ? "Actualizar" : "Guardar Proveedor"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* History Dialog */}
      <Dialog open={isHistoryDialogOpen} onOpenChange={(open) => {
        setIsHistoryDialogOpen(open)
        if (!open) setHistoryFilter("todos")
      }}>
        <DialogContent className="sm:max-w-[800px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Historial de Compras: {selectedProveedor?.nombre}
            </DialogTitle>
            <DialogDescription>
              Listado detallado de todas las compras realizadas a este proveedor.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="bg-muted/50 p-4 rounded-lg flex-1 flex justify-between items-center border">
                <div>
                  <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest">Total Invertido</p>
                  <p className="text-2xl font-black text-slate-900">
                    ${getProveedorTotalSpent(selectedProveedor?.id || "").toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <p className="text-[10px] uppercase font-black text-muted-foreground tracking-widest text-right">Transacciones</p>
                  <p className="text-2xl font-black">
                    {getProveedorPurchases(selectedProveedor?.id || "").length}
                  </p>
                  <Button 
                    size="xs" 
                    variant="link" 
                    className="h-auto p-0 text-[10px] font-bold uppercase underline underline-offset-2 text-slate-500 hover:text-black"
                    onClick={downloadHistoryPDF}
                  >
                    Descargar Reporte PDF
                  </Button>
                </div>
              </div>

              <div className="w-full md:w-64">
                <Tabs value={historyFilter} onValueChange={(v) => setHistoryFilter(v as any)} className="w-full">
                  <Label className="text-[10px] uppercase font-bold text-slate-500 mb-1.5 block px-1">Filtrar por tipo</Label>
                  <TabsList className="grid w-full grid-cols-3 h-10 border bg-slate-50">
                    <TabsTrigger value="todos" className="text-[10px] font-bold uppercase">Todos</TabsTrigger>
                    <TabsTrigger value="contado" className="text-[10px] font-bold uppercase">Contado</TabsTrigger>
                    <TabsTrigger value="credito" className="text-[10px] font-bold uppercase">Crédito</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </div>

            <div className="max-h-[400px] overflow-y-auto rounded-md border">
              <Table>
                <TableHeader className="bg-slate-50 sticky top-0 z-10">
                  <TableRow>
                    <TableHead className="text-[10px] uppercase font-black">Fecha</TableHead>
                    <TableHead className="text-[10px] uppercase font-black">Método</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-black">Galones</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-black">Precio/Gal</TableHead>
                    <TableHead className="text-right text-[10px] uppercase font-black">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {selectedProveedor && getProveedorPurchases(selectedProveedor.id)
                    .filter(p => {
                      if (historyFilter === "todos") return true;
                      if (historyFilter === "credito") return p.metodoPago === "credito";
                      return p.metodoPago !== "credito"; // Contado contains efectivo, tarjeta, transferencia
                    })
                    .length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-muted-foreground font-medium italic">
                        No se encontraron registros {historyFilter !== "todos" ? `de tipo ${historyFilter}` : ""}
                      </TableCell>
                    </TableRow>
                  ) : (
                    selectedProveedor && getProveedorPurchases(selectedProveedor.id)
                      .filter(p => {
                        if (historyFilter === "todos") return true;
                        if (historyFilter === "credito") return p.metodoPago === "credito";
                        return p.metodoPago !== "credito";
                      })
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((purchase) => (
                        <TableRow key={purchase.id} className="hover:bg-slate-50 transition-colors">
                          <TableCell>
                            <div className="flex flex-col">
                              <span className="font-bold text-slate-800">{new Date(purchase.date).toLocaleDateString()}</span>
                              <span className="text-[10px] text-muted-foreground font-medium uppercase tracking-tighter">Semana {purchase.week}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge 
                              variant="outline" 
                              className={`text-[10px] uppercase font-black px-2 py-0.5 rounded ${
                                purchase.metodoPago === "credito" 
                                  ? "bg-black text-white" 
                                  : "bg-slate-100 text-slate-900 border-slate-200"
                              }`}
                            >
                              {purchase.metodoPago || "N/A"}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-black text-slate-700">{purchase.gallons.toLocaleString()} <span className="text-slate-400 text-[10px]">gal</span></TableCell>
                          <TableCell className="text-right text-slate-500 font-bold">${purchase.pricePerGallon.toFixed(2)}</TableCell>
                          <TableCell className="text-right font-black text-slate-900 text-base">
                            <span className="text-xs mr-1 opacity-50 font-normal italic">RD$</span>
                            {purchase.totalCost.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                          </TableCell>
                        </TableRow>
                      ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
          <DialogFooter>
            <Button onClick={() => setIsHistoryDialogOpen(false)} className="font-bold underline underline-offset-4" variant="ghost">Cerrar Historial</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Registro de compra Dialog */}
      <Dialog open={isOrderDialogOpen} onOpenChange={setIsOrderDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registro de compra de Combustible</DialogTitle>
            <DialogDescription>
              Registra una compra de combustible. Los galones se sumarán automáticamente al inventario.
            </DialogDescription>
          </DialogHeader>
          
          <div className="grid gap-4 py-4 space-y-1">
            <div className="grid gap-2">
              <Label>Proveedor</Label>
              {selectedProveedor ? (
                <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-900">{selectedProveedor.nombre}</span>
                    <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">RNC: {selectedProveedor.rnc || "N/A"}</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedProveedor(null)} className="h-7 text-xs px-2 font-bold italic">
                    CAMBIAR
                  </Button>
                </div>
              ) : (
                <Select value={selectedProveedor?.id || ""} onValueChange={(v) => {
                  const prov = proveedores.find(p => p.id === v)
                  if (prov) setSelectedProveedor(prov)
                }}>
                  <SelectTrigger className="font-bold">
                    <SelectValue placeholder="Seleccionar Proveedor..." />
                  </SelectTrigger>
                  <SelectContent>
                    {proveedores.map(p => (
                      <SelectItem key={p.id} value={p.id} className="font-bold">
                        {p.nombre}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="order-gallons">Cantidad (Galones)</Label>
                <div className="relative">
                  <Input 
                    id="order-gallons"
                    type="number" 
                    placeholder="0.00"
                    value={orderData.gallons}
                    onChange={(e) => setOrderData({ ...orderData, gallons: e.target.value })}
                    className="pr-10 font-bold"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400">GAL</span>
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="order-price">Costo por Galón</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                  <Input 
                    id="order-price"
                    type="number" 
                    placeholder="0.00"
                    value={orderData.pricePerGallon}
                    onChange={(e) => setOrderData({ ...orderData, pricePerGallon: e.target.value })}
                    className="pl-7 font-bold text-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-2">
              <Label>Método de Pago</Label>
              <Tabs value={orderData.paymentType} onValueChange={(v) => setOrderData({ ...orderData, paymentType: v as any })} className="w-full">
                <TabsList className="grid w-full grid-cols-4 h-11 bg-muted/50 p-1">
                  <TabsTrigger value="efectivo" className="text-[10px] font-bold uppercase">Efectivo</TabsTrigger>
                  <TabsTrigger value="tarjeta" className="text-[10px] font-bold uppercase">Tarjeta</TabsTrigger>
                  <TabsTrigger value="transferencia" className="text-[10px] font-bold uppercase">TRANSF.</TabsTrigger>
                  <TabsTrigger value="credito" className="text-[10px] font-bold uppercase">Crédito</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {(parseFloat(orderData.gallons) > 0 || parseFloat(orderData.pricePerGallon) > 0) && (
              <div className="rounded-lg border p-4 bg-muted/50 space-y-3 animate-in fade-in duration-300">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Galones a ingresar:</span>
                  <span className="font-bold">{parseFloat(orderData.gallons || "0").toLocaleString()} gal</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Inversión:</span>
                  <span className="text-xl font-black text-slate-900">
                    RD$ {( (parseFloat(orderData.gallons) || 0) * (parseFloat(orderData.pricePerGallon) || 0) ).toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                {orderData.paymentType === "credito" && selectedProveedor && (
                  <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                    <span className="text-[10px] uppercase font-bold text-slate-500">Nuevo Balance Deuda:</span>
                    <span className="text-xs font-bold text-black">
                      RD$ {(selectedProveedor.balanceActual + ((parseFloat(orderData.gallons) || 0) * (parseFloat(orderData.pricePerGallon) || 0))).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsOrderDialogOpen(false)} className="font-bold">
              Cancelar
            </Button>
            <Button 
              onClick={handleCreateOrder} 
              disabled={!selectedProveedor || !orderData.gallons || !orderData.pricePerGallon || parseFloat(orderData.gallons) <= 0}
              className="bg-black hover:bg-slate-900 font-bold uppercase tracking-widest text-white"
            >
              Confirmar Registro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Registrar Pago a Proveedor</DialogTitle>
            <DialogDescription>
              Registra un pago para reducir el balance pendiente con un proveedor.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="pay-proveedor">Proveedor</Label>
              <Select 
                value={paymentForm.proveedorId} 
                onValueChange={(v) => {
                  setPaymentForm({ ...paymentForm, proveedorId: v });
                }}
              >
                <SelectTrigger id="pay-proveedor">
                  <SelectValue placeholder="Seleccionar proveedor..." />
                </SelectTrigger>
                <SelectContent>
                  {proveedores.map(p => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.nombre} (Deuda: RD$ {p.balanceActual.toLocaleString()})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {selectedProveedorForPayment && (
              <div className="bg-slate-50 border border-slate-200 p-4 rounded-lg flex flex-col gap-1 shadow-sm">
                <span className="text-xs text-slate-600 uppercase font-bold tracking-wider">Balance Pendiente (CX Pagar)</span>
                <span className="text-2xl font-bold text-slate-900">
                  RD$ {selectedProveedorForPayment.balanceActual.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                </span>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="pay-amount">Monto RD$</Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                <Input
                  id="pay-amount"
                  type="number"
                  placeholder="0.00"
                  value={paymentForm.amount}
                  onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                  className="pl-7"
                />
              </div>
            </div>
            {paymentError && (
              <p className="text-sm text-black font-bold">{paymentError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>Cancelar</Button>
            <Button onClick={handleSupplierPayment} className="bg-black text-white hover:bg-slate-900">Registrar Pago</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  )
}
