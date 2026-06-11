import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { useStore } from './store';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Stock from './pages/Stock';
import POS from './pages/POS';
import Documents from './pages/Documents';
import DocumentForm from './pages/DocumentForm';
import Credit from './pages/Credit';
import Customers from './pages/Customers';
import CustomerProfile from './pages/CustomerProfile';
import MarketplaceOrders from './pages/MarketplaceOrders';
import MarketplaceOrderDetail from './pages/MarketplaceOrderDetail';
import Shipping from './pages/Shipping';
import Returns from './pages/Returns';
import Finance from './pages/Finance';
import Settings from './pages/Settings';
import Reports from './pages/Reports';
import HistoryLog from './pages/History';
import Placeholder from './pages/Placeholder';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm';
import EmployeeProfile from './pages/EmployeeProfile';
import Payroll from './pages/Payroll';
import Advances from './pages/Advances';
import AdvanceForm from './pages/AdvanceForm';
import Suppliers from './pages/Suppliers';
import SupplierForm from './pages/SupplierForm';
import SupplierProfile from './pages/SupplierProfile';
import PurchaseOrders from './pages/PurchaseOrders';
import PurchaseOrderForm from './pages/PurchaseOrderForm';
import PurchaseOrderDetail from './pages/PurchaseOrderDetail';
import Receptions from './pages/Receptions';
import ReceptionForm from './pages/ReceptionForm';
import SupplierPayments from './pages/SupplierPayments';
import InventorySessions from './pages/InventorySessions';
import InventorySessionForm from './pages/InventorySessionForm';
import InventoryCounting from './pages/InventoryCounting';
import InventoryReview from './pages/InventoryReview';
import InventorySessionDetail from './pages/InventorySessionDetail';
import Losses from './pages/Losses';

function LoginPlaceholder() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="p-8 bg-white rounded-2xl shadow-sm text-center">
        <h1 className="text-2xl font-bold mb-4">Login</h1>
        <button 
          onClick={() => window.location.href = '/'} 
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Login as Admin
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const language = useStore((state) => state.settings.language);

  useEffect(() => {
    const dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = language;
  }, [language]);

  return (
    <BrowserRouter>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<LoginPlaceholder />} />
        <Route element={<MainLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/new" element={<ProductForm />} />
          <Route path="/products/:id/edit" element={<ProductForm />} />
          <Route path="/stock" element={<Stock />} />
          <Route path="/pos" element={<POS />} />
          <Route path="/documents" element={<Documents />} />
          <Route path="/documents/new" element={<DocumentForm />} />
          <Route path="/documents/:id" element={<DocumentForm />} />
          <Route path="/documents/:id/edit" element={<DocumentForm />} />
          <Route path="/credit" element={<Credit />} />
          <Route path="/credit/:id" element={<CustomerProfile />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/customers/:id" element={<CustomerProfile />} />
          <Route path="/marketplace" element={<MarketplaceOrders />} />
          <Route path="/marketplace/:id" element={<MarketplaceOrderDetail />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="/returns" element={<Returns />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/suppliers/new" element={<SupplierForm />} />
          <Route path="/suppliers/:id" element={<SupplierProfile />} />
          <Route path="/suppliers/:id/edit" element={<SupplierForm />} />
          <Route path="/purchase-orders" element={<PurchaseOrders />} />
          <Route path="/purchase-orders/new" element={<PurchaseOrderForm />} />
          <Route path="/purchase-orders/:id" element={<PurchaseOrderDetail />} />
          <Route path="/purchase-orders/:id/edit" element={<PurchaseOrderForm />} />
          <Route path="/receptions" element={<Receptions />} />
          <Route path="/receptions/new" element={<ReceptionForm />} />
          <Route path="/supplier-payments" element={<SupplierPayments />} />
          <Route path="/inventory" element={<InventorySessions />} />
          <Route path="/inventory/new" element={<InventorySessionForm />} />
          <Route path="/inventory/count/:id" element={<InventoryCounting />} />
          <Route path="/inventory/review/:id" element={<InventoryReview />} />
          <Route path="/inventory/view/:id" element={<InventorySessionDetail />} />
          <Route path="/inventory/losses" element={<Losses />} />
          <Route path="/employees" element={<Employees />} />
          <Route path="/employees/new" element={<EmployeeForm />} />
          <Route path="/employees/:id" element={<EmployeeProfile />} />
          <Route path="/employees/:id/edit" element={<EmployeeForm />} />
          <Route path="/payroll" element={<Payroll />} />
          <Route path="/advances" element={<Advances />} />
          <Route path="/advances/new" element={<AdvanceForm />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/history" element={<HistoryLog />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/notifications" element={<Placeholder />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
