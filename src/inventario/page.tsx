"use client"

import { AppLayout } from "@/components/app-layout"
import { InventoryInterface } from "@/components/inventory-interface"

export default function InventarioPage() {
  return (
    <AppLayout title="Inventario Diesel">
      <InventoryInterface />
    </AppLayout>
  )
}
