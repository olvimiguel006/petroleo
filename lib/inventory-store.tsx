import * as React from "react"
import { createContext, useContext, useState, useEffect } from "react"

export interface FuelPurchase {
  id: string
  date: string
  week: number
  gallons: number
  pricePerGallon: number
  totalCost: number
  supplier: string
  proveedorId?: string
  metodoPago?: "efectivo" | "tarjeta" | "transferencia" | "credito" | "contado"
}

export interface FuelSale {
  id: string
  date: string
  week: number
  gallons: number
  pricePerGallon: number
  totalRevenue: number
  costBasis: number // The avg cost at the time of sale
  profit: number    // (pricePerGallon - avgCost) * gallons
  sucursalId?: string
  ncf?: string
  cashReceived?: number
  change?: number
  clienteId?: string
  metodoPago?: "efectivo" | "tarjeta" | "transferencia" | "credito" | "contado"
}

export interface ShiftRecord {
  id: string
  startedAt: string
  endedAt: string
  employeeName: string
  initialMeter: number
  finalMeter: number
  physicalSold: number
  systemSold: number
  difference: number
  totalRevenue: number
  expectedRevenue: number // Revenue adjusted by discrepancy (physicalSold * marketPrice)
  discrepancyMoney: number
  salesCount: number
}

interface InventoryState {
  totalGallons: number
  totalCost: number
  avgCost: number
  accumulatedProfit: number
  marketPrice: number
  purchases: FuelPurchase[]
  sales: FuelSale[]
  isShiftOpen: boolean
  initialMeterReading: number
  currentShiftStartedAt?: string
  shiftHistory: ShiftRecord[]
}

interface InventoryContextType extends InventoryState {
  addPurchase: (purchase: Omit<FuelPurchase, "id" | "totalCost">) => void
  addSale: (sale: Omit<FuelSale, "id" | "totalRevenue" | "costBasis" | "profit">) => { success: boolean; error?: string; sale?: FuelSale }
  setMarketPrice: (price: number) => void
  openShift: (initialReading: number) => void
  closeShift: (finalMeter: number, employeeName: string) => void
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined)

export function InventoryProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<InventoryState>(() => {
    const defaultState: InventoryState = {
      totalGallons: 0,
      totalCost: 0,
      avgCost: 0,
      accumulatedProfit: 0,
      marketPrice: 250.00,
      purchases: [],
      sales: [],
      isShiftOpen: false,
      initialMeterReading: 0,
      shiftHistory: [],
    }

    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("inventory-diesel-state")
      if (saved) {
        try {
          const parsed = JSON.parse(saved)
          return { ...defaultState, ...parsed }
        } catch (e) {
          return defaultState
        }
      }
    }
    return defaultState
  })

  useEffect(() => {
    localStorage.setItem("inventory-diesel-state", JSON.stringify(state))
  }, [state])

  const setMarketPrice = (price: number) => {
    setState(prev => ({ ...prev, marketPrice: price }))
  }

  const generateUniqueId = (type: "purchase" | "sale") => {
    const existingIds = type === "purchase" 
      ? state.purchases.map(p => p.id) 
      : state.sales.map(s => s.id)
    
    let id = ""
    let isUnique = false
    while (!isUnique) {
      // Genera un número de 7 dígitos entre 1000000 y 9999999
      id = Math.floor(1000000 + Math.random() * 9000000).toString()
      isUnique = !existingIds.includes(id)
    }
    return id
  }

  const addPurchase = (purchaseData: Omit<FuelPurchase, "id" | "totalCost">) => {
    const totalCostOfPurchase = purchaseData.gallons * purchaseData.pricePerGallon
    const newTotalGallons = state.totalGallons + purchaseData.gallons
    const newTotalCost = state.totalCost + totalCostOfPurchase
    const newAvgCost = newTotalGallons > 0 ? newTotalCost / newTotalGallons : 0

    const newPurchase: FuelPurchase = {
      ...purchaseData,
      id: generateUniqueId("purchase"),
      totalCost: totalCostOfPurchase,
    }

    setState(prev => ({
      ...prev,
      totalGallons: newTotalGallons,
      totalCost: newTotalCost,
      avgCost: newAvgCost,
      purchases: [...prev.purchases, newPurchase],
    }))
  }

  const addSale = (saleData: Omit<FuelSale, "id" | "totalRevenue" | "costBasis" | "profit">) => {
    if (saleData.gallons > state.totalGallons) {
      return { success: false, error: "No hay suficientes galones en reserva." }
    }

    const currentAvgCost = state.avgCost
    const totalRevenue = saleData.gallons * saleData.pricePerGallon
    const profit = (saleData.pricePerGallon - currentAvgCost) * saleData.gallons
    
    // Proportional reduction of total cost
    const newTotalGallons = state.totalGallons - saleData.gallons
    const newTotalCost = state.totalCost - (currentAvgCost * saleData.gallons)
    // Avg cost remains the same after a sale unless it's zeroed out
    const newAvgCost = newTotalGallons > 0 ? newTotalCost / newTotalGallons : (newTotalGallons === 0 ? 0 : currentAvgCost)

    const newSale: FuelSale = {
      ...saleData,
      id: generateUniqueId("sale"),
      totalRevenue,
      costBasis: currentAvgCost,
      profit,
      ncf: `B02${Math.floor(10000000 + Math.random() * 90000000).toString()}`,
      cashReceived: totalRevenue,
      change: 0
    }

    setState(prev => ({
      ...prev,
      totalGallons: newTotalGallons,
      totalCost: Math.max(0, newTotalCost), // Prevent floating point micro-negatives
      avgCost: newAvgCost,
      accumulatedProfit: prev.accumulatedProfit + profit,
      sales: [...prev.sales, newSale],
    }))
    
    return { success: true, sale: newSale }
  }

  const openShift = (initialReading: number) => {
    setState(prev => ({
      ...prev,
      isShiftOpen: true,
      initialMeterReading: initialReading,
      currentShiftStartedAt: new Date().toISOString()
    }))
  }

  const closeShift = (finalMeter: number, employeeName: string) => {
    const startedAt = state.currentShiftStartedAt || new Date().toISOString()
    const shiftSales = state.sales.filter(s => new Date(s.date) >= new Date(startedAt))
    
    const systemSold = shiftSales.reduce((sum, s) => sum + s.gallons, 0)
    const totalRevenue = shiftSales.reduce((sum, s) => sum + s.totalRevenue, 0)
    const physicalSold = Math.max(0, finalMeter - state.initialMeterReading)
    const difference = physicalSold - systemSold
    
    // Discrepancy impact: calculate the value of the missing or extra fuel
    // If difference > 0 (Extra pump delivery): Loss = difference * marketPrice
    // If difference < 0 (Pump delivered less than charged): Technically "extra profit" but logically a service failure
    const discrepancyMoney = difference * state.marketPrice
    const expectedRevenue = totalRevenue + discrepancyMoney

    const newRecord: ShiftRecord = {
      id: Math.floor(1000 + Math.random() * 9000).toString(),
      startedAt,
      endedAt: new Date().toISOString(),
      employeeName,
      initialMeter: state.initialMeterReading,
      finalMeter,
      physicalSold,
      systemSold,
      difference,
      totalRevenue,
      expectedRevenue,
      discrepancyMoney,
      salesCount: shiftSales.length
    }

    setState(prev => ({
      ...prev,
      isShiftOpen: false,
      shiftHistory: [newRecord, ...prev.shiftHistory]
    }))
  }

  return (
    <InventoryContext.Provider value={{ ...state, addPurchase, addSale, setMarketPrice, openShift, closeShift }}>
      {children}
    </InventoryContext.Provider>
  )
}

export function useInventory() {
  const context = useContext(InventoryContext)
  if (context === undefined) {
    throw new Error("useInventory must be used within an InventoryProvider")
  }
  return context
}
