import * as React from "react"
import { FuelSale } from "@/lib/inventory-store"
import { useOrganization } from "@/lib/organization-store"

interface ReceiptProps {
  sale: FuelSale
}

export function ReceiptPrintable({ sale }: ReceiptProps) {
  const { sucursales, clientes } = useOrganization()
  const sucursal = sucursales.find(s => s.id === sale.sucursalId) || sucursales[0]
  const cliente = sale.clienteId ? clientes.find(c => c.id === sale.clienteId) : null
  
  return (
    <div className="receipt-container bg-white p-4 text-black font-mono text-[12px] leading-tight w-full max-w-[300px] mx-auto border sm:border-gray-200" style={{ fontFamily: "'Courier New', Courier, monospace", fontWeight: 600 }}>
      <div className="text-center space-y-1 mb-4">
        <h2 className="text-sm font-bold uppercase">{sucursal?.nombre || "GASOLINERA CENTRAL"}</h2>
        <p>{sucursal?.ubicacion || "CALLE PRINCIPAL #1"}</p>
        <p>TEL: {sucursal?.telefono || "809-000-0000"}</p>
        <div className="border-b-2 border-black my-1" />
      </div>

      <div className="space-y-1 mb-2">
        <div className="flex justify-between">
          <span>{sale.date}</span>
          <span>{new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex justify-between">
          <span>FACTURA #:</span>
          <span className="font-bold">{sale.id}</span>
        </div>
        <div className="flex justify-between">
          <span>METODO:</span>
          <span className="font-bold">{sale.metodoPago?.toUpperCase() || "CONTADO"}</span>
        </div>
        {cliente && (
          <div className="flex justify-between">
            <span>CLIENTE:</span>
            <span className="font-bold">{cliente.nombre}</span>
          </div>
        )}
      </div>

      <div className="border-y border-dashed border-black py-1 my-1 text-center font-bold">
        {sale.metodoPago === "credito" ? "VENTA A CREDITO" : "FACTURA PARA CONSUMIDOR FINAL"}
      </div>

      <table className="w-full text-left mb-2">
        <thead className="border-b-2 border-black">
          <tr>
            <th className="pb-1 font-bold">DESCRIPCION</th>
            <th className="pb-1 text-right font-bold">VALOR</th>
          </tr>
        </thead>
        <tbody>
          <tr className="pt-1">
            <td className="py-1">DIESEL ({sale.gallons.toFixed(2)} GAL)</td>
            <td className="py-1 text-right font-bold">${sale.totalRevenue.toFixed(2)}</td>
          </tr>
        </tbody>
      </table>

      <div className="border-b-2 border-black pt-2" />
      <div className="space-y-1 mt-2 font-bold">
        <div className="flex justify-between text-[12px]">
          <span>TOTAL A PAGAR</span>
          <span>${sale.totalRevenue.toFixed(2)}</span>
        </div>
        <div className="flex justify-between pt-1">
          <span>EFECTIVO</span>
          <span>${(sale.cashReceived || sale.totalRevenue).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>CAMBIO</span>
          <span>${(sale.change || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="border-b border-black my-2" />
      <p className="italic text-center mb-4 text-[10px]">Gracias por su compra, vuelva pronto</p>
      
      <div className="border-t border-dashed border-black pt-2 text-[9px] text-gray-600">
      </div>

      <div className="mt-8 text-center text-black opacity-20">
        <p>---</p>
      </div>

      {/* Advanced Adaptive Print Styles with Thermal Optimization */}
      <style>{`
        @media print {
          @page {
            margin: 0;
            size: auto;
          }
          .receipt-container { 
            display: block !important;
            visibility: visible !important;
            width: 100% !important;
            max-width: 80mm !important; /* Standard thermal width approx */
            margin: 0 auto !important;
            padding: 2mm !important;
            border: none !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
            font-family: 'Courier New', Courier, monospace !important;
          }
          * {
            -webkit-print-color-adjust: exact;
            color-adjust: exact;
            color: black !important;
          }
        }
      `}</style>
    </div>
  )
}
