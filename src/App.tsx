/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HomePage from './page';
import LoginAdminPage from './login-admin/page';
import LoginEmpleadoPage from './login-empleado/page';
import FacturacionPage from './facturacion/page';
import InventarioPage from './inventario/page';
import AjustesPage from './ajustes/page';
import { AuthProvider } from '@/lib/auth-context';
import { InventoryProvider } from '@/lib/inventory-store';
import { OrganizationProvider } from '@/lib/organization-store';
import React from 'react';
import UsuariosPage from './usuarios/page';
import ReportesPage from './reportes/page';
import ClientesPage from './clientes/page';
import ProveedoresPage from './proveedores/page';
import CierreCajaPage from './cierre/page';
import HistorialComprasDieselPage from './compras-diesel/page';

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <InventoryProvider>
          <OrganizationProvider>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login-admin" element={<LoginAdminPage />} />
              <Route path="/login-empleado" element={<LoginEmpleadoPage />} />
              <Route path="/facturacion" element={<FacturacionPage />} />
              <Route path="/clientes" element={<ClientesPage />} />
              <Route path="/proveedores" element={<ProveedoresPage />} />
              <Route path="/inventario" element={<InventarioPage />} />
              <Route path="/compras-diesel" element={<HistorialComprasDieselPage />} />
              <Route path="/ajustes" element={<AjustesPage />} />
              <Route path="/usuarios" element={<UsuariosPage />} />
              <Route path="/reportes" element={<ReportesPage />} />
              <Route path="/cierre" element={<CierreCajaPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </OrganizationProvider>
        </InventoryProvider>
      </AuthProvider>
    </Router>
  );
}
