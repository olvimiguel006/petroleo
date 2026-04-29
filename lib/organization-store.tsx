import * as React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface Sucursal {
  id: string
  nombre: string
  ubicacion: string
  telefono: string
  fechaCreada: string
}

export interface UsuarioSistema {
  id: string
  nombre: string
  correo: string
  rol: "admin" | "empleado"
  sucursalId: string // Reference to Sucursal
  estado: "activo" | "inactivo"
  vistasRestringidas?: string[] // Lista de rutas o nombres de vistas ocultas
}

export interface Cliente {
  id: string
  nombre: string
  rnc?: string
  telefono: string
  email?: string
  deudaInicial: number
  limiteCredito: number
  balanceActual: number
  direccion?: string
  notas?: string
  fechaRegistro: string
  estado: "activo" | "inactivo"
}

export interface Proveedor {
  id: string
  nombre: string
  rnc?: string
  telefono: string
  email?: string
  direccion?: string
  contacto?: string
  estado: "activo" | "inactivo"
  balanceActual: number
  fechaRegistro: string
}

export interface Abono {
  id: string
  clienteId: string
  monto: number
  fecha: string
  metodoPago: "efectivo" | "tarjeta" | "transferencia"
}

interface OrganizationState {
  sucursales: Sucursal[]
  usuarios: UsuarioSistema[]
  clientes: Cliente[]
  proveedores: Proveedor[]
  abonos: Abono[]
}

interface OrganizationContextType extends OrganizationState {
  addSucursal: (sucursal: Omit<Sucursal, "id" | "fechaCreada">) => void
  updateSucursal: (id: string, sucursal: Partial<Sucursal>) => void
  deleteSucursal: (id: string) => void
  addUsuario: (usuario: Omit<UsuarioSistema, "id">) => void
  updateUsuario: (id: string, usuario: Partial<UsuarioSistema>) => void
  deleteUsuario: (id: string) => void
  addCliente: (cliente: Omit<Cliente, "id" | "balanceActual" | "fechaRegistro">) => void
  updateCliente: (id: string, cliente: Partial<Cliente>) => void
  deleteCliente: (id: string) => void
  registrarAbono: (clienteId: string, monto: number, metodoPago?: "efectivo" | "tarjeta" | "transferencia") => void
  registrarCargo: (clienteId: string, monto: number) => void
  addProveedor: (proveedor: Omit<Proveedor, "id" | "fechaRegistro" | "balanceActual">) => void
  updateProveedor: (id: string, proveedor: Partial<Proveedor>) => void
  deleteProveedor: (id: string) => void
  registrarCargoProveedor: (proveedorId: string, monto: number) => void
  registrarAbonoProveedor: (proveedorId: string, monto: number) => void
}

const OrganizationContext = createContext<OrganizationContextType | undefined>(undefined)

export function OrganizationProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<OrganizationState>(() => {
    const defaultState: OrganizationState = {
      sucursales: [
        { id: "1", nombre: "Sucursal Central", ubicacion: "Santo Domingo", telefono: "809-000-0000", fechaCreada: new Date().toISOString() }
      ],
      usuarios: [
        { id: "1", nombre: "Administrador General", correo: "admin@sistema.com", rol: "admin", sucursalId: "1", estado: "activo" }
      ],
      clientes: [],
      proveedores: [],
      abonos: [],
    }

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("system-organization-state")
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          return {
            ...defaultState,
            ...parsed,
            clientes: parsed.clientes || [],
            proveedores: parsed.proveedores || [],
            abonos: parsed.abonos || []
          }
        } catch (e) {
          return defaultState
        }
      }
    }
    return defaultState
  })

  useEffect(() => {
    localStorage.setItem("system-organization-state", JSON.stringify(state))
  }, [state])

  const addSucursal = (data: Omit<Sucursal, "id" | "fechaCreada">) => {
    const newSucursal: Sucursal = {
      ...data,
      id: Date.now().toString(),
      fechaCreada: new Date().toISOString(),
    }
    setState(prev => ({ ...prev, sucursales: [...prev.sucursales, newSucursal] }))
  }

  const updateSucursal = (id: string, data: Partial<Sucursal>) => {
    setState(prev => ({
      ...prev,
      sucursales: prev.sucursales.map(s => s.id === id ? { ...s, ...data } : s)
    }))
  }

  const deleteSucursal = (id: string) => {
    setState(prev => ({
      ...prev,
      sucursales: prev.sucursales.filter(s => s.id !== id),
      usuarios: prev.usuarios.map(u => u.sucursalId === id ? { ...u, sucursalId: "" } : u)
    }))
  }

  const addUsuario = (data: Omit<UsuarioSistema, "id">) => {
    const newUsuario: UsuarioSistema = {
      ...data,
      id: Date.now().toString(),
    }
    setState(prev => ({ ...prev, usuarios: [...prev.usuarios, newUsuario] }))
  }

  const updateUsuario = (id: string, data: Partial<UsuarioSistema>) => {
    setState(prev => ({
      ...prev,
      usuarios: prev.usuarios.map(u => u.id === id ? { ...u, ...data } : u)
    }))
  }

  const deleteUsuario = (id: string) => {
    setState(prev => ({
      ...prev,
      usuarios: prev.usuarios.filter(u => u.id !== id)
    }))
  }

  const addCliente = (data: Omit<Cliente, "id" | "balanceActual" | "fechaRegistro">) => {
    const newCliente: Cliente = {
      ...data,
      id: Date.now().toString(),
      balanceActual: data.deudaInicial || 0,
      fechaRegistro: new Date().toISOString(),
    }
    setState(prev => ({ ...prev, clientes: [...prev.clientes, newCliente] }))
  }

  const updateCliente = (id: string, data: Partial<Cliente>) => {
    setState(prev => ({
      ...prev,
      clientes: prev.clientes.map(c => c.id === id ? { ...c, ...data } : c)
    }))
  }

  const deleteCliente = (id: string) => {
    setState(prev => ({
      ...prev,
      clientes: prev.clientes.filter(c => c.id !== id)
    }))
  }

  const registrarAbono = (clienteId: string, monto: number, metodoPago: "efectivo" | "tarjeta" | "transferencia" = "efectivo") => {
    const newAbono: Abono = {
      id: `A-${Date.now()}`,
      clienteId,
      monto,
      fecha: new Date().toISOString().split("T")[0],
      metodoPago
    }

    setState(prev => ({
      ...prev,
      clientes: prev.clientes.map(c => 
        c.id === clienteId 
          ? { ...c, balanceActual: c.balanceActual - monto } 
          : c
      ),
      abonos: [...prev.abonos, newAbono]
    }))
  }

  const registrarCargo = (clienteId: string, monto: number) => {
    setState(prev => ({
      ...prev,
      clientes: prev.clientes.map(c => 
        c.id === clienteId 
          ? { ...c, balanceActual: c.balanceActual + monto } 
          : c
      )
    }))
  }

  const addProveedor = (data: Omit<Proveedor, "id" | "fechaRegistro" | "balanceActual">) => {
    const newProveedor: Proveedor = {
      ...data,
      id: Date.now().toString(),
      balanceActual: 0,
      fechaRegistro: new Date().toISOString(),
    }
    setState(prev => ({ ...prev, proveedores: [...prev.proveedores, newProveedor] }))
  }

  const updateProveedor = (id: string, data: Partial<Proveedor>) => {
    setState(prev => ({
      ...prev,
      proveedores: prev.proveedores.map(p => p.id === id ? { ...p, ...data } : p)
    }))
  }

  const deleteProveedor = (id: string) => {
    setState(prev => ({
      ...prev,
      proveedores: prev.proveedores.filter(p => p.id !== id)
    }))
  }

  const registrarCargoProveedor = (proveedorId: string, monto: number) => {
    setState(prev => ({
      ...prev,
      proveedores: prev.proveedores.map(p => 
        p.id === proveedorId 
          ? { ...p, balanceActual: (p.balanceActual || 0) + monto } 
          : p
      )
    }))
  }

  const registrarAbonoProveedor = (proveedorId: string, monto: number) => {
    setState(prev => ({
      ...prev,
      proveedores: prev.proveedores.map(p => 
        p.id === proveedorId 
          ? { ...p, balanceActual: (p.balanceActual || 0) - monto } 
          : p
      )
    }))
  }

  return (
    <OrganizationContext.Provider value={{ 
      ...state, 
      addSucursal, 
      updateSucursal, 
      deleteSucursal, 
      addUsuario, 
      updateUsuario, 
      deleteUsuario,
      addCliente,
      updateCliente,
      deleteCliente,
      registrarAbono,
      registrarCargo,
      addProveedor,
      updateProveedor,
      deleteProveedor,
      registrarCargoProveedor,
      registrarAbonoProveedor
    }}>
      {children}
    </OrganizationContext.Provider>
  )
}

export function useOrganization() {
  const context = useContext(OrganizationContext)
  if (context === undefined) {
    throw new Error("useOrganization must be used within an OrganizationProvider")
  }
  return context
}
