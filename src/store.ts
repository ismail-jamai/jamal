import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Variant = {
  id: string;
  attributes: Record<string, string>;
  sku: string;
  price: number;
  costPrice: number;
  stock: number;
  image?: string;
};

export type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  collection: string;
  brand: string;
  sku: string;
  barcode: string;
  images: string[];
  video?: string;
  status: 'active' | 'inactive' | 'archived';
  marketplacePublished: boolean;
  prices: {
    store: number;
    wholesale: number;
    dropship: number;
    promo: number;
    promoActive: boolean;
    moq: number;
  };
  variants: Variant[];
  createdAt: string;
  updatedAt: string;
};

export type StockMovement = {
  id: string;
  productId: string;
  variantId?: string;
  type: 'increase' | 'decrease' | 'set';
  changeAmount: number;
  previousStock: number;
  newStock: number;
  reason: 'sale' | 'return' | 'damage' | 'manual' | 'correction';
  note: string;
  date: string;
  user: string;
};

export type CustomerNote = {
  id: string;
  date: string;
  content: string;
  user: string;
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email: string;
  address: string;
  city?: string;
  country?: string;
  type: 'retail' | 'wholesale' | 'credit' | 'company';
  companyName?: string;
  ice?: string;
  creditLimit: number;
  status: 'active' | 'blacklisted';
  notes: CustomerNote[];
};

export type LedgerEntry = {
  id: string;
  customerId: string;
  date: string;
  type: 'charge' | 'payment' | 'adjustment';
  reference: string;
  amount: number;
  method?: 'cash' | 'card' | 'transfer' | 'cheque';
  note: string;
  user: string;
};

export type CartItem = {
  product: Product;
  variant: Variant;
  quantity: number;
  overridePrice?: number;
  discount: number; // percentage or fixed
  discountType: 'percentage' | 'fixed';
};

export type Sale = {
  id: string;
  date: string;
  items: CartItem[];
  subtotal: number;
  totalDiscount: number;
  tax: number;
  total: number;
  customerId?: string;
  customerName?: string;
  payments: {
    method: 'cash' | 'card' | 'transfer' | 'cheque' | 'credit';
    amount: number;
    reference?: string;
  }[];
  status: 'completed' | 'refunded';
  source: 'offline_pos'; // Strictly separate
};

export type DocumentType = 'quote' | 'invoice' | 'receipt' | 'purchase_order' | 'credit_note';

export type DocumentLine = {
  id: string;
  productId?: string;
  variantId?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  vat: number;
  total: number;
};

export type BusinessDocument = {
  id: string;
  type: DocumentType;
  number: string;
  date: string;
  validityDate?: string;
  customerId?: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  lines: DocumentLine[];
  subtotal: number;
  totalDiscount: number;
  deliveryFee: number;
  vatTotal: number;
  total: number;
  paid: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  terms: string;
  internalNote: string;
  footerNote: string;
  linkedDocumentId?: string; // e.g. Quote ID converted to Invoice
};

export type OrderStatus = 'new' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'returned' | 'cancelled';

export type TimelineEntry = {
  id: string;
  date: string;
  action: string;
  user: string;
};

export type MarketplaceOrder = {
  id: string;
  number: string;
  date: string;
  items: {
    productId: string;
    variantId: string;
    productName: string;
    variantName: string;
    quantity: number;
    price: number;
  }[];
  deadline: string;
  instructions: string;
  supplierAmount: number;
  status: OrderStatus;
  timeline: TimelineEntry[];
  trackingNumber?: string;
  carrier?: string;
  source: 'dropshipper' | 'reseller'; // New field to distinguish
};

export type Shipment = {
  id: string;
  orderNumber: string;
  carrier: string;
  trackingNumber: string;
  destinationCity: string;
  estimatedDate: string;
  deliveryFee: number;
  codAmount: number;
  notes: string;
  status: string;
};

export type ReturnRecord = {
  id: string;
  reference: string; // linked order or sale
  date: string;
  productId: string;
  variantId: string;
  productName: string;
  quantity: number;
  type: 'store' | 'marketplace' | 'delivery';
  reason: 'refused' | 'damaged' | 'wrong' | 'other';
  condition: 'resalable' | 'damaged';
  notes: string;
  status: 'pending' | 'processed' | 'refunded';
};

export type UserRole = 'admin' | 'manager' | 'cashier' | 'stock_manager' | 'accountant';

export type Language = 'en' | 'fr' | 'ar';

export type SupplierNote = {
  id: string;
  date: string;
  content: string;
  user: string;
};

export type Supplier = {
  id: string;
  name: string;
  companyName: string;
  contactPerson: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  category: string;
  paymentTerms: 'cash' | 'credit' | '30_days' | '60_days';
  bankDetails?: string;
  status: 'active' | 'inactive';
  notes: SupplierNote[];
  totalPurchases: number;
  totalPaid: number;
  balance: number;
};

export type PurchaseOrderItem = {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  quantity: number;
  unitCost: number;
  discount: number;
  vat: number;
  total: number;
};

export type POStatus = 'draft' | 'sent' | 'confirmed' | 'partially_received' | 'fully_received' | 'cancelled';
export type POPaymentStatus = 'unpaid' | 'partially_paid' | 'paid';

export type InventorySessionStatus = 'draft' | 'in_progress' | 'pending_review' | 'approved' | 'cancelled';

export type InventoryItem = {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  sku: string;
  barcode: string;
  systemStock: number;
  countedStock: number | null;
  difference: number;
  differenceValue: number;
  status: 'match' | 'surplus' | 'deficit' | 'pending';
  reason?: 'normal_loss' | 'theft' | 'damage' | 'counting_error' | 'supplier_error' | 'expired' | 'other';
  note?: string;
};

export type InventorySession = {
  id: string;
  number: string;
  name?: string;
  date: string;
  type: 'full' | 'partial';
  status: InventorySessionStatus;
  items: InventoryItem[];
  category?: string;
  notes?: string;
  createdBy: string;
  assignedTo?: string;
  approvedBy?: string;
  totalLossValue: number;
  totalGainValue: number;
  netValue: number;
  productsCounted: number;
  differencesFound: number;
};

export type StockAdjustment = {
  id: string;
  sessionId: string;
  date: string;
  productId: string;
  variantId: string;
  oldStock: number;
  newStock: number;
  difference: number;
  reason: string;
  user: string;
};

export type LossRecord = {
  id: string;
  date: string;
  productId: string;
  variantId: string;
  quantity: number;
  value: number;
  reason: string;
  sessionId: string;
};

export type PurchaseOrder = {
  id: string;
  number: string;
  supplierId: string;
  date: string;
  expectedDate?: string;
  items: PurchaseOrderItem[];
  subtotal: number;
  totalDiscount: number;
  totalVat: number;
  total: number;
  paidAmount: number;
  status: POStatus;
  paymentStatus: POPaymentStatus;
  deliveryAddress?: string;
  notes?: string;
  paymentTerms?: string;
  deliveryTerms?: string;
};

export type PurchaseReceptionItem = {
  productId: string;
  variantId: string;
  orderedQty: number;
  receivedQty: number;
  condition: 'good' | 'damaged' | 'missing';
  note?: string;
};

export type PurchaseReception = {
  id: string;
  poId: string;
  date: string;
  reference?: string;
  items: PurchaseReceptionItem[];
  receivedBy: string;
};

export type SupplierPayment = {
  id: string;
  supplierId: string;
  poId?: string;
  date: string;
  amount: number;
  method: 'cash' | 'transfer' | 'cheque' | 'other';
  reference?: string;
  note?: string;
  chequeNumber?: string;
  bankName?: string;
  user: string;
};

export type EmployeeRole = 'Manager' | 'Cashier' | 'Sales' | 'Driver' | 'Cleaner' | 'Accountant' | 'Other';

export type SalaryType = 'monthly' | 'weekly' | 'daily' | 'commission_only' | 'monthly_commission';

export type CommissionType = 'none' | 'percentage' | 'fixed';

export type Employee = {
  id: string;
  name: string;
  phone: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  city?: string;
  cin?: string;
  role: EmployeeRole;
  department?: string;
  hireDate: string;
  status: 'active' | 'inactive';
  photo?: string;
  linkedUserId?: string;
  salary: {
    type: SalaryType;
    base: number;
    commissionType: CommissionType;
    commissionValue: number;
    defaultBonus?: number;
    defaultDeduction?: number;
    paymentMethod: 'cash' | 'transfer' | 'wallet';
  };
  notes: EmployeeNote[];
};

export type EmployeeNote = {
  id: string;
  date: string;
  content: string;
  user: string;
};

export type Advance = {
  id: string;
  employeeId: string;
  date: string;
  amount: number;
  method: 'cash' | 'transfer' | 'wallet';
  reason: string;
  note?: string;
};

export type PayrollStatus = 'pending' | 'paid';

export type PayrollRun = {
  id: string;
  month: string; // YYYY-MM
  date: string;
  status: PayrollStatus;
  runs: PayrollEntry[];
};

export type PayrollEntry = {
  id: string;
  employeeId: string;
  employeeName: string;
  role: string;
  baseSalary: number;
  salesAmount: number;
  commissionAmount: number;
  bonuses: BonusDeduction[];
  deductions: BonusDeduction[];
  advancesAmount: number;
  netSalary: number;
  status: PayrollStatus;
  paymentDate?: string;
  paymentMethod?: string;
  note?: string;
};

export type BonusDeduction = {
  id: string;
  type: 'bonus' | 'deduction' | 'penalty' | 'transport' | 'meal' | 'incentive';
  amount: number;
  reason: string;
  date: string;
};

export type Settings = {
  storeName: string;
  storePhone: string;
  storeEmail: string;
  storeAddress: string;
  storeCity?: string;
  storeCountry?: string;
  storeIce?: string;
  taxRate: number;
  currency: string;
  language: Language;
  enableVat?: boolean;
  vatMode?: 'HT' | 'TTC';
  docColor?: string;
  docFooter?: string;
  docTerms?: string;
  notifyMarketplace?: boolean;
  notifyLowStock?: boolean;
  notifyCredit?: boolean;
  notifyReturn?: boolean;
  notifyWithdrawal?: boolean;
  payMethods?: string[];
};

export type Expense = {
  id: string;
  category: 'Salary' | 'Operating' | 'Marketing' | 'Rent' | 'Utilities' | 'Other' | 'Cash Out';
  amount: number;
  date: string;
  note: string;
  user: string;
  linkedEntityId?: string; // e.g. employeeId for salaries
};

export type AppNotification = {
  id: string;
  type: 'order' | 'stock' | 'credit' | 'return' | 'withdrawal' | 'document' | 'system' | 'payroll';
  title: string;
  description: string;
  date: string;
  read: boolean;
  link?: string;
};

export type Withdrawal = {
  id: string;
  amount: number;
  method: string;
  details: string;
  note: string;
  status: 'pending'|'approved'|'rejected';
  date: string;
};

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  permissions: Record<string, boolean>;
};

export type CashRegister = {
  status: 'open' | 'closed';
  openingAmount: number;
  currentBalance: number;
  openedAt: string | null;
};

type StoreState = {
  // KPIs
  salesToday: number;
  pendingOrders: number;
  unpaidCredit: number;
  walletBalance: number;
  
  // Data
  products: Product[];
  stockMovements: StockMovement[];
  customers: Customer[];
  ledger: LedgerEntry[];
  sales: Sale[];
  documents: BusinessDocument[];
  documentCounters: Record<DocumentType, number>;
  orders: MarketplaceOrder[];
  shipments: Shipment[];
  returns: ReturnRecord[];
  
  // Purchases
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  receptions: PurchaseReception[];
  supplierPayments: SupplierPayment[];
  purchaseCounters: { po: number; rec: number; pay: number };
  
  // Physical Inventory
  inventorySessions: InventorySession[];
  inventoryCounters: { inv: number };
  stockAdjustments: StockAdjustment[];
  lossRecords: LossRecord[];
  
  // Employees & Payroll
  employees: Employee[];
  advances: Advance[];
  payrollRuns: PayrollRun[];
  bonuses: (BonusDeduction & { employeeId: string })[];
  
  // Finance & System
  settings: Settings;
  expenses: Expense[];
  notifications: AppNotification[];
  withdrawals: Withdrawal[];
  users: UserProfile[];
  cashRegister: CashRegister;

  // Actions
  setKpivalue: (key: keyof StoreState, value: any) => void;
  resetMocks: () => void;
  
  // Product Methods
  addProduct: (product: Product) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  archiveProduct: (id: string) => void;
  bulkArchiveProducts: (ids: string[]) => void;
  bulkDeleteProducts: (ids: string[]) => void;
  setProducts: (products: Product[]) => void;

  // Stock Methods
  adjustStock: (productId: string, variantId: string | undefined, adjustment: Omit<StockMovement, 'id' | 'date' | 'previousStock' | 'newStock' | 'productId' | 'variantId'>) => void;

  // Customer Methods
  addCustomer: (customer: Omit<Customer, 'id' | 'status' | 'notes'> & { id?: string, status?: Customer['status'], notes?: CustomerNote[] }) => void;
  updateCustomer: (id: string, data: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addCustomerNote: (customerId: string, note: Omit<CustomerNote, 'id' | 'date'>) => void;
  deleteCustomerNote: (customerId: string, noteId: string) => void;

  // Ledger Methods
  addLedgerEntry: (entry: Omit<LedgerEntry, 'id' | 'date'>) => void;
  deleteLedgerEntry: (id: string) => void;

  // POS / Sales Methods
  completeSale: (sale: Omit<Sale, 'id' | 'date' | 'status' | 'source'>) => Sale;

  // Document Methods
  saveDocument: (doc: BusinessDocument) => void;
  updateDocumentStatus: (id: string, status: BusinessDocument['status'], paidAmount?: number) => void;
  deleteDocument: (id: string) => void;
  getNextDocumentNumber: (type: DocumentType) => string;

  // Marketplace Methods
  updateOrderStatus: (id: string, status: OrderStatus, actionNote: string, user: string, extraData?: Partial<MarketplaceOrder>) => void;
  
  // Shipping Methods
  addShipment: (shipment: Omit<Shipment, 'id'>) => void;
  updateShipment: (id: string, data: Partial<Shipment>) => void;

  // Returns Methods
  addReturn: (returnRec: Omit<ReturnRecord, 'id' | 'date'>) => void;
  updateReturn: (id: string, data: Partial<ReturnRecord>) => void;

  // Employee Methods
  addEmployee: (employee: Omit<Employee, 'id' | 'notes'>) => void;
  updateEmployee: (id: string, data: Partial<Employee>) => void;
  deleteEmployee: (id: string) => void;
  addEmployeeNote: (id: string, note: Omit<EmployeeNote, 'id' | 'date'>) => void;
  
  // Advance Methods
  addAdvance: (advance: Omit<Advance, 'id'>) => void;
  deleteAdvance: (id: string) => void;
  
  // Bonus/Deduction Methods
  addBonusDeduction: (data: Omit<BonusDeduction, 'id'> & { employeeId: string }) => void;
  deleteBonusDeduction: (id: string) => void;

  // Payroll Methods
  generatePayroll: (month: string) => void;
  markPayrollPaid: (runId: string, entryId: string, method: string) => void;
  deletePayrollRun: (id: string) => void;

  // Purchase Methods
  addSupplier: (supplier: Omit<Supplier, 'id' | 'notes' | 'totalPurchases' | 'totalPaid' | 'balance'>) => void;
  updateSupplier: (id: string, data: Partial<Supplier>) => void;
  deleteSupplier: (id: string) => void;
  addSupplierNote: (id: string, note: Omit<SupplierNote, 'id' | 'date'>) => void;
  deleteSupplierNote: (supplierId: string, noteId: string) => void;
  
  addPurchaseOrder: (po: Omit<PurchaseOrder, 'id' | 'number' | 'paidAmount' | 'paymentStatus'>) => void;
  updatePurchaseOrder: (id: string, data: Partial<PurchaseOrder>) => void;
  deletePurchaseOrder: (id: string) => void;
  duplicatePurchaseOrder: (id: string) => void;
  
  addReception: (reception: Omit<PurchaseReception, 'id' | 'date'>) => void;
  
  addSupplierPayment: (payment: Omit<SupplierPayment, 'id' | 'date'>) => void;

  // Inventory Methods
  createInventorySession: (data: Omit<InventorySession, 'id' | 'number' | 'status' | 'items' | 'totalLossValue' | 'totalGainValue' | 'netValue' | 'productsCounted' | 'differencesFound'>) => string;
  updateInventorySession: (id: string, data: Partial<InventorySession>) => void;
  startInventorySession: (id: string) => void;
  updateInventoryCount: (sessionId: string, productId: string, variantId: string, count: number | null, note?: string) => void;
  finishInventoryCounting: (sessionId: string) => void;
  approveInventoryAdjustments: (sessionId: string, user: string) => void;
  cancelInventorySession: (sessionId: string) => void;

  // Finance Methods
  openCashRegister: (amount: number) => void;
  closeCashRegister: (difference: number) => void;
  addCashOut: (amount: number, reason: string) => void;
  addExpense: (expense: Omit<Expense, 'id' | 'date'>) => void;
  deleteExpense: (id: string) => void;
  updateSettings: (data: Partial<Settings>) => void;
  requestWithdrawal: (data: Omit<Withdrawal, 'id' | 'status' | 'date'>) => void;
  
  // Notification Methods
  addNotification: (notif: Omit<AppNotification, 'id' | 'date' | 'read'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  deleteNotification: (id: string) => void;
};

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      salesToday: 4250.50,
      pendingOrders: 12,
      unpaidCredit: 1250.00,
      walletBalance: 8540.20,
      
      products: [
        {
          id: 'p-1',
          name: 'Organic Honey 500g',
          description: 'Pure organic mountain honey',
          category: 'Groceries',
          collection: 'Organic',
          brand: 'Nature Valley',
          sku: 'GRO-HON-500',
          barcode: '1234567890123',
          images: [],
          status: 'active',
          marketplacePublished: true,
          prices: { store: 15.0, wholesale: 10.0, dropship: 12.0, promo: 0, promoActive: false, moq: 10 },
          variants: [
            { id: 'v-1', attributes: {}, sku: 'GRO-HON-500', price: 15.0, costPrice: 8.5, stock: 20 }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: 'p-2',
          name: 'Premium Espresso Beans 1kg',
          description: 'Dark roast whole coffee beans',
          category: 'Beverages',
          collection: 'Coffee',
          brand: 'Cafe Elite',
          sku: 'BEV-ESP-1KG',
          barcode: '9876543210987',
          images: [],
          status: 'active',
          marketplacePublished: true,
          prices: { store: 25.0, wholesale: 18.0, dropship: 20.0, promo: 0, promoActive: false, moq: 5 },
          variants: [
            { id: 'v-2', attributes: {}, sku: 'BEV-ESP-1KG', price: 25.0, costPrice: 14.0, stock: 45 }
          ],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ],
      stockMovements: [],
      customers: [
        { id: 'c-1', name: 'Walk-in Customer', phone: '', whatsapp: '', email: '', address: '', city: 'Casablanca', country: 'Morocco', type: 'retail', companyName: '', ice: '', creditLimit: 0, status: 'active', notes: [] },
        { id: 'c-2', name: 'Zenith Stores', phone: '0600112233', whatsapp: '212600112233', email: 'contact@zenith.com', address: '123 Zenith Ave', city: 'Casablanca', country: 'Morocco', type: 'company', companyName: 'Zenith SARL', ice: '123456789012345', creditLimit: 50000, status: 'active', notes: [] },
      ],
      ledger: [
        { id: 'l-1', customerId: 'c-2', date: new Date().toISOString(), type: 'charge', reference: 'Initial balance', amount: 3500, note: '', user: 'System' }
      ],
      sales: [],
      documents: [],
      documentCounters: {
        quote: 1,
        invoice: 1,
        receipt: 1,
        purchase_order: 1,
        credit_note: 1
      },
      orders: [
        {
          id: 'ord-1001', number: 'MKT-2024-1001', date: new Date().toISOString(),
          items: [{ productId: 'p-1', variantId: 'v-1', productName: 'Organic Honey 500g', variantName: 'Default', quantity: 2, price: 15 }],
          deadline: new Date(Date.now() + 86400000).toISOString(),
          instructions: 'Fragile packing required', supplierAmount: 30, status: 'new',
          timeline: [{ id: 't-1', date: new Date().toISOString(), action: 'Order received from platform', user: 'System' }],
          source: 'dropshipper' // Added
        },
        {
          id: 'ord-1002', number: 'MKT-2024-1002', date: new Date().toISOString(),
          items: [{ productId: 'p-2', variantId: 'v-2', productName: 'Argan Oil 100ml', variantName: 'Default', quantity: 1, price: 120 }],
          deadline: new Date(Date.now() + 86400000).toISOString(),
          instructions: '', supplierAmount: 100, status: 'delivered',
          timeline: [{ id: 't-2', date: new Date().toISOString(), action: 'Order received from reseller', user: 'System' }],
          source: 'reseller' // Added
        }
      ],
      shipments: [],
      returns: [],
      
      suppliers: [],
      purchaseOrders: [],
      receptions: [],
      supplierPayments: [],
      purchaseCounters: { po: 1, rec: 1, pay: 1 },

      inventorySessions: [],
      inventoryCounters: { inv: 1 },
      stockAdjustments: [],
      lossRecords: [],
      
      employees: [
        {
          id: 'emp-1',
          name: 'Ahmed Jamali',
          phone: '+212 600 111 222',
          role: 'Manager',
          hireDate: '2023-01-15',
          status: 'active',
          salary: {
            type: 'monthly',
            base: 6000,
            commissionType: 'percentage',
            commissionValue: 2,
            paymentMethod: 'transfer'
          },
          notes: []
        }
      ],
      advances: [],
      payrollRuns: [],
      bonuses: [],
      
      settings: {
        storeName: 'Jamal ERP Wholesale',
        storePhone: '+212 600 000 000',
        storeEmail: 'contact@jamalerp.com',
        storeAddress: '123 Wholesale Market, Casablanca',
        taxRate: 20,
        currency: 'DH',
        language: 'en',
        enableVat: true,
        vatMode: 'HT',
        payMethods: ['cash', 'card', 'transfer', 'cheque', 'credit']
      },
      expenses: [],
      notifications: [
        { id: 'n-1', type: 'system', title: 'Welcome', description: 'Welcome to Jamal ERP v2.4', date: new Date().toISOString(), read: false }
      ],
      withdrawals: [],
      users: [
        { id: 'u-1', name: 'Admin Account', email: 'admin@jamalerp.com', role: 'admin', isActive: true, permissions: { all: true } }
      ],
      cashRegister: {
        status: 'closed',
        openingAmount: 0,
        currentBalance: 0,
        openedAt: null
      },
      
      setKpivalue: (key, value) => set({ [key]: value } as any),
      resetMocks: () => set({
        salesToday: 4250.50,
        pendingOrders: 12,
        unpaidCredit: 1250.00,
        walletBalance: 8540.20,
      }),

      addProduct: (product) => set((state) => ({ products: [...state.products, product] })),
      updateProduct: (id, data) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, ...data, updatedAt: new Date().toISOString() } : p)
      })),
      deleteProduct: (id) => set((state) => ({
        products: state.products.filter(p => p.id !== id)
      })),
      archiveProduct: (id) => set((state) => ({
        products: state.products.map(p => p.id === id ? { ...p, status: 'archived', updatedAt: new Date().toISOString() } : p)
      })),
      bulkArchiveProducts: (ids) => set((state) => ({
        products: state.products.map(p => ids.includes(p.id) ? { ...p, status: 'archived', updatedAt: new Date().toISOString() } : p)
      })),
      bulkDeleteProducts: (ids) => set((state) => ({
        products: state.products.filter(p => !ids.includes(p.id))
      })),
      setProducts: (products) => set({ products }),

      adjustStock: (productId, variantId, adjustment) => set((state) => {
        let previousStock = 0;
        let newStock = 0;
        
        const products = state.products.map(p => {
          if (p.id !== productId) return p;
          
          const updatedVariants = p.variants.map(v => {
            // Find target variant, or default to first if no variantId
            if ((variantId && v.id === variantId) || (!variantId && p.variants.length === 1)) {
              previousStock = v.stock;
              if (adjustment.type === 'increase') newStock = v.stock + adjustment.changeAmount;
              else if (adjustment.type === 'decrease') newStock = Math.max(0, v.stock - adjustment.changeAmount);
              else newStock = Math.max(0, adjustment.changeAmount);
              
              return { ...v, stock: newStock };
            }
            return v;
          });
          
          return { ...p, variants: updatedVariants, updatedAt: new Date().toISOString() };
        });

        const movement: StockMovement = {
          id: Math.random().toString(36).substring(2, 9),
          productId,
          variantId,
          type: adjustment.type,
          changeAmount: adjustment.changeAmount,
          previousStock,
          newStock,
          reason: adjustment.reason,
          note: adjustment.note,
          date: new Date().toISOString(),
          user: adjustment.user
        };

        return { products, stockMovements: [movement, ...state.stockMovements] };
      }),
      
      addCustomer: (customer) => set((state) => ({ 
        customers: [...state.customers, { 
          ...customer, 
          id: customer.id || `c-${Date.now()}`,
          status: customer.status || 'active',
          notes: customer.notes || []
        } as Customer] 
      })),

      updateCustomer: (id, data) => set((state) => ({
        customers: state.customers.map(c => c.id === id ? { ...c, ...data } : c)
      })),

      deleteCustomer: (id) => set((state) => ({
        customers: state.customers.filter(c => c.id !== id)
      })),

      addCustomerNote: (customerId, note) => set((state) => ({
        customers: state.customers.map(c => {
          if (c.id === customerId) {
            return {
              ...c,
              notes: [...c.notes, { ...note, id: `n-${Date.now()}`, date: new Date().toISOString() }]
            };
          }
          return c;
        })
      })),

      deleteCustomerNote: (customerId, noteId) => set((state) => ({
        customers: state.customers.map(c => {
          if (c.id === customerId) {
            return { ...c, notes: c.notes.filter(n => n.id !== noteId) };
          }
          return c;
        })
      })),

      addLedgerEntry: (entry) => set((state) => ({
        ledger: [...state.ledger, { ...entry, id: `l-${Date.now()}`, date: new Date().toISOString() }]
      })),

      deleteLedgerEntry: (id) => set((state) => ({
        ledger: state.ledger.filter(l => l.id !== id)
      })),
      
      completeSale: (saleData) => {
        const state = get();
        const sale: Sale = {
          ...saleData,
          id: `sl-${Date.now()}`,
          date: new Date().toISOString(),
          status: 'completed',
          source: 'offline_pos' // Strictly separate POS sales
        };

        // If credit payment exists, update ledger
        const creditPayment = saleData.payments.find(p => p.method === 'credit');
        let newUnpaidCredit = state.unpaidCredit;
        let newLedger = [...state.ledger];

        if (creditPayment && saleData.customerId) {
          newUnpaidCredit += creditPayment.amount;
          newLedger.push({
            id: `l-${Date.now()}`,
            customerId: saleData.customerId,
            date: sale.date,
            type: 'charge',
            reference: sale.id,
            amount: creditPayment.amount,
            note: 'Credit sale',
            user: 'System'
          });
        }

        // Adjust stock for each item using the store method internally
        const newProducts = [...state.products];
        const newStockMovements = [...state.stockMovements];

        saleData.items.forEach(item => {
          const productIndex = newProducts.findIndex(p => p.id === item.product.id);
          if (productIndex === -1) return;
          const p = newProducts[productIndex];
          const variantIndex = p.variants.findIndex(v => v.id === item.variant.id);
          if (variantIndex === -1) return;
          
          const prevStock = p.variants[variantIndex].stock;
          const updatedStock = Math.max(0, prevStock - item.quantity);
          
          // Modify new array deeply
          const updatedVariants = [...p.variants];
          updatedVariants[variantIndex] = { ...updatedVariants[variantIndex], stock: updatedStock };
          newProducts[productIndex] = { ...p, variants: updatedVariants };

          newStockMovements.unshift({
            id: Math.random().toString(36).substring(2, 9),
            productId: p.id,
            variantId: item.variant.id,
            type: 'decrease',
            changeAmount: item.quantity,
            previousStock: prevStock,
            newStock: updatedStock,
            reason: 'sale',
            note: `Sale POS ${sale.id}`,
            date: sale.date,
            user: 'System'
          });
        });

        // Add to sales and update KPIs
        set((state) => ({
          sales: [sale, ...state.sales],
          products: newProducts,
          stockMovements: newStockMovements,
          ledger: newLedger,
          salesToday: state.salesToday + sale.total,
          unpaidCredit: newUnpaidCredit
        }));

        return sale;
      },

      saveDocument: (doc) => set((state) => {
        // If it's new (not in array) increment counter
        const exists = state.documents.find(d => d.id === doc.id);
        const newDocs = exists 
          ? state.documents.map(d => d.id === doc.id ? doc : d)
          : [doc, ...state.documents];
        
        const newCounters = { ...state.documentCounters };
        if (!exists) {
          newCounters[doc.type] = newCounters[doc.type] + 1;
        }

        return { documents: newDocs, documentCounters: newCounters };
      }),

      updateDocumentStatus: (id, status, paidAmount) => set((state) => ({
        documents: state.documents.map(d => {
          if (d.id === id) {
            return {
              ...d, 
              status, 
              paid: paidAmount !== undefined ? paidAmount : d.paid 
            };
          }
          return d;
        })
      })),

      deleteDocument: (id) => set((state) => ({
        documents: state.documents.filter(d => d.id !== id)
      })),

      getNextDocumentNumber: (type) => {
        const state = get();
        const num = state.documentCounters[type];
        const prefixes = {
          quote: 'DEV',
          invoice: 'FAC',
          receipt: 'REC',
          purchase_order: 'BON',
          credit_note: 'AVR'
        };
        const year = new Date().getFullYear();
        return `${prefixes[type]}-${year}-${String(num).padStart(3, '0')}`;
      },

      updateOrderStatus: (id, status, actionNote, user, extraData) => set((state) => {
        const order = state.orders.find(o => o.id === id);
        if (!order) return state;

        const newTimelineEntry: TimelineEntry = {
          id: `t-${Date.now()}`,
          date: new Date().toISOString(),
          action: actionNote,
          user
        };

        const updatedOrder = { 
          ...order, 
          status, 
          ...extraData,
          timeline: [newTimelineEntry, ...order.timeline] 
        };

        return {
          orders: state.orders.map(o => o.id === id ? updatedOrder : o)
        };
      }),

      addShipment: (shipment) => set((state) => ({
        shipments: [{ ...shipment, id: `shp-${Date.now()}` }, ...state.shipments]
      })),

      updateShipment: (id, data) => set((state) => ({
        shipments: state.shipments.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      addReturn: (returnRec) => set((state) => ({
        returns: [{ ...returnRec, id: `rtn-${Date.now()}`, date: new Date().toISOString() }, ...state.returns]
      })),

      updateReturn: (id, data) => set((state) => ({
        returns: state.returns.map(r => r.id === id ? { ...r, ...data } : r)
      })),

      // --- Employee Methods ---
      addEmployee: (employee) => set((state) => ({
        employees: [{ ...employee, id: `emp-${Date.now()}`, notes: [] }, ...state.employees] as Employee[]
      })),
      
      updateEmployee: (id, data) => set((state) => ({
        employees: state.employees.map(e => e.id === id ? { ...e, ...data } : e) as Employee[]
      })),
      
      deleteEmployee: (id) => set((state) => ({
        employees: state.employees.filter(e => e.id !== id),
        advances: state.advances.filter(a => a.employeeId !== id),
        bonuses: state.bonuses.filter(b => b.employeeId !== id)
      })),
      
      addEmployeeNote: (id, note) => set((state) => ({
        employees: state.employees.map(e => {
          if (e.id === id) {
            return {
              ...e,
              notes: [{ ...note, id: `n-${Date.now()}`, date: new Date().toISOString() }, ...e.notes]
            };
          }
          return e;
        }) as Employee[]
      })),

      // --- Advance Methods ---
      addAdvance: (advance) => set((state) => ({
        advances: [{ ...advance, id: `adv-${Date.now()}` }, ...state.advances] as Advance[]
      })),
      
      deleteAdvance: (id) => set((state) => ({
        advances: state.advances.filter(a => a.id !== id)
      })),

      // --- Bonus/Deduction Methods ---
      addBonusDeduction: (data) => set((state) => ({
        bonuses: [{ ...data, id: `bd-${Date.now()}` }, ...state.bonuses] as (BonusDeduction & { employeeId: string })[]
      })),
      
      deleteBonusDeduction: (id) => set((state) => ({
        bonuses: state.bonuses.filter(b => b.id !== id)
      })),

      // --- Payroll Methods ---
      generatePayroll: (month) => {
        const state = get();
        const employees = state.employees.filter(e => e.status === 'active');
        
        const entries: PayrollEntry[] = employees.map(emp => {
          const salesAmount = state.sales.reduce((sum, s) => sum + s.total, 0) / (employees.length || 1);
          
          let commissionAmount = 0;
          if (emp.salary.commissionType === 'percentage') {
            commissionAmount = salesAmount * (emp.salary.commissionValue / 100);
          } else if (emp.salary.commissionType === 'fixed') {
            commissionAmount = state.sales.length * emp.salary.commissionValue;
          }

          const relevantBonuses = state.bonuses.filter(b => 
            b.employeeId === emp.id && 
            b.date.startsWith(month)
          );
          
          const bonuses = relevantBonuses.filter(b => ['bonus', 'transport', 'meal', 'incentive'].includes(b.type));
          const deductions = relevantBonuses.filter(b => ['deduction', 'penalty'].includes(b.type));
          
          const totalBonuses = bonuses.reduce((s, b) => s + b.amount, 0);
          const totalDeductions = deductions.reduce((s, d) => s + d.amount, 0);

          const relevantAdvances = state.advances.filter(a => 
            a.employeeId === emp.id && 
            a.date.startsWith(month)
          );
          const advancesAmount = relevantAdvances.reduce((s, a) => s + a.amount, 0);

          const baseSalary = emp.salary.type === 'monthly' ? emp.salary.base : (emp.salary.base * 22);
          
          const netSalary = (emp.salary.type === 'commission_only' ? 0 : baseSalary)
            + commissionAmount
            + totalBonuses
            - totalDeductions
            - advancesAmount;

          return {
            id: `payent-${emp.id}-${Date.now()}`,
            employeeId: emp.id,
            employeeName: emp.name,
            role: emp.role,
            baseSalary,
            salesAmount,
            commissionAmount,
            bonuses,
            deductions,
            advancesAmount,
            netSalary,
            status: 'pending'
          };
        });

        const newRun: PayrollRun = {
          id: `run-${Date.now()}`,
          month,
          date: new Date().toISOString(),
          status: 'pending',
          runs: entries
        };

        set((state) => ({
          payrollRuns: [newRun, ...state.payrollRuns] as PayrollRun[]
        }));
      },

      markPayrollPaid: (runId, entryId, method) => set((state) => {
        const run = state.payrollRuns.find(r => r.id === runId);
        if (!run) return state;

        const updatedEntries = run.runs.map(e => {
          if (e.id === entryId) {
            return {
              ...e,
              status: 'paid' as const,
              paymentDate: new Date().toISOString(),
              paymentMethod: method
            };
          }
          return e;
        });

        const allPaid = updatedEntries.every(e => e.status === 'paid');
        const entry = run.runs.find(e => e.id === entryId);
        
        if (entry && entry.status !== 'paid') {
           const newExpense: Expense = {
             id: `exp-${Date.now()}`,
             category: 'Salary',
             amount: entry.netSalary,
             date: new Date().toISOString(),
             note: `Salary Payment: ${entry.employeeName} - ${run.month}`,
             user: 'System',
             linkedEntityId: entry.employeeId
           };
           
           return {
             payrollRuns: state.payrollRuns.map(r => r.id === runId ? { ...r, runs: updatedEntries, status: allPaid ? 'paid' : 'pending' } : r) as PayrollRun[],
             expenses: [newExpense, ...state.expenses] as Expense[]
           };
        }

        return {
          payrollRuns: state.payrollRuns.map(r => r.id === runId ? { ...r, runs: updatedEntries, status: allPaid ? 'paid' : 'pending' } : r) as PayrollRun[]
        };
      }),

      deletePayrollRun: (id) => set((state) => ({
        payrollRuns: state.payrollRuns.filter(r => r.id !== id)
      })),

      // --- Purchase Methods ---
      addSupplier: (supplier) => set((state) => ({
        suppliers: [...state.suppliers, { 
          ...supplier, 
          id: `sup-${Date.now()}`, 
          notes: [],
          totalPurchases: 0,
          totalPaid: 0,
          balance: 0
        }]
      })),

      updateSupplier: (id, data) => set((state) => ({
        suppliers: state.suppliers.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      deleteSupplier: (id) => set((state) => ({
        suppliers: state.suppliers.filter(s => s.id !== id)
      })),

      addSupplierNote: (id, note) => set((state) => ({
        suppliers: state.suppliers.map(s => {
          if (s.id === id) {
            return {
              ...s,
              notes: [{ ...note, id: `n-${Date.now()}`, date: new Date().toISOString() }, ...s.notes]
            };
          }
          return s;
        })
      })),

      deleteSupplierNote: (supplierId, noteId) => set((state) => ({
        suppliers: state.suppliers.map(s => {
          if (s.id === supplierId) {
            return { ...s, notes: s.notes.filter(n => n.id !== noteId) };
          }
          return s;
        })
      })),

      addPurchaseOrder: (poData) => set((state) => {
        const num = state.purchaseCounters.po;
        const year = new Date().getFullYear();
        const poNumber = `PO-${year}-${String(num).padStart(3, '0')}`;
        
        const newPO: PurchaseOrder = {
          ...poData,
          id: `po-${Date.now()}`,
          number: poNumber,
          paidAmount: 0,
          paymentStatus: 'unpaid'
        };

        const supplier = state.suppliers.find(s => s.id === poData.supplierId);
        if (supplier) {
          const updatedSuppliers = state.suppliers.map(s => 
            s.id === poData.supplierId 
              ? { ...s, totalPurchases: s.totalPurchases + poData.total, balance: s.balance + poData.total }
              : s
          );
          return {
            purchaseOrders: [newPO, ...state.purchaseOrders],
            purchaseCounters: { ...state.purchaseCounters, po: num + 1 },
            suppliers: updatedSuppliers
          };
        }

        return {
          purchaseOrders: [newPO, ...state.purchaseOrders],
          purchaseCounters: { ...state.purchaseCounters, po: num + 1 }
        };
      }),

      updatePurchaseOrder: (id, data) => set((state) => ({
        purchaseOrders: state.purchaseOrders.map(po => po.id === id ? { ...po, ...data } : po)
      })),

      deletePurchaseOrder: (id) => set((state) => {
        const po = state.purchaseOrders.find(p => p.id === id);
        if (!po) return state;
        
        const updatedSuppliers = state.suppliers.map(s => 
          s.id === po.supplierId 
            ? { ...s, totalPurchases: s.totalPurchases - po.total, balance: s.balance - (po.total - po.paidAmount) }
            : s
        );

        return {
          purchaseOrders: state.purchaseOrders.filter(po => po.id !== id),
          suppliers: updatedSuppliers
        };
      }),

      duplicatePurchaseOrder: (id) => {
        const state = get();
        const po = state.purchaseOrders.find(p => p.id === id);
        if (!po) return;
        
        const { items, supplierId, deliveryAddress, notes, paymentTerms, deliveryTerms, subtotal, totalDiscount, totalVat, total } = po;
        state.addPurchaseOrder({
          date: new Date().toISOString().split('T')[0],
          supplierId,
          items,
          subtotal,
          totalDiscount,
          totalVat,
          total,
          status: 'draft',
          deliveryAddress,
          notes,
          paymentTerms,
          deliveryTerms
        });
      },

      addReception: (receptionData) => set((state) => {
        const po = state.purchaseOrders.find(p => p.id === receptionData.poId);
        if (!po) return state;

        const newReception: PurchaseReception = {
          ...receptionData,
          id: `rec-${Date.now()}`,
          date: new Date().toISOString()
        };

        // Update Stock & Cost Price
        const newProducts = [...state.products];
        const newStockMovements = [...state.stockMovements];

        receptionData.items.forEach(item => {
          if (item.receivedQty <= 0) return;

          const pIdx = newProducts.findIndex(p => p.id === item.productId);
          if (pIdx === -1) return;
          const p = newProducts[pIdx];
          const vIdx = p.variants.findIndex(v => v.id === item.variantId);
          if (vIdx === -1) return;
          const v = p.variants[vIdx];

          const prevStock = v.stock;
          const newStock = prevStock + item.receivedQty;
          
          // Update PO item to track cost (optional, we usually use unitCost from PO)
          const poItem = po.items.find(i => i.variantId === item.variantId);
          const unitCost = poItem ? poItem.unitCost : v.costPrice;

          const updatedVariants = [...p.variants];
          updatedVariants[vIdx] = { 
            ...v, 
            stock: newStock,
            costPrice: unitCost // Update cost price to latest from PO
          };
          newProducts[pIdx] = { ...p, variants: updatedVariants, updatedAt: new Date().toISOString() };

          newStockMovements.unshift({
            id: Math.random().toString(36).substring(2, 9),
            productId: item.productId,
            variantId: item.variantId,
            type: 'increase',
            changeAmount: item.receivedQty,
            previousStock: prevStock,
            newStock: newStock,
            reason: 'manual', // or 'purchase' but reason type doesn't have it yet, I should add it
            note: `Reception ${newReception.id} for PO ${po.number}`,
            date: new Date().toISOString(),
            user: receptionData.receivedBy
          });
        });

        // Update PO Status
        let allReceived = true;
        po.items.forEach(poItem => {
          const totalReceivedOfThisItem = [...state.receptions.filter(r => r.poId === po.id), newReception]
            .reduce((sum, r) => {
              const itemRec = r.items.find(i => i.variantId === poItem.variantId);
              return sum + (itemRec ? itemRec.receivedQty : 0);
            }, 0);
          
          if (totalReceivedOfThisItem < poItem.quantity) {
            allReceived = false;
          }
        });

        const newPOStatus = allReceived ? 'fully_received' : 'partially_received';

        return {
          receptions: [newReception, ...state.receptions],
          purchaseOrders: state.purchaseOrders.map(p => p.id === po.id ? { ...p, status: newPOStatus } : p),
          products: newProducts,
          stockMovements: newStockMovements,
          purchaseCounters: { ...state.purchaseCounters, rec: state.purchaseCounters.rec + 1 }
        };
      }),

      addSupplierPayment: (payData) => set((state) => {
        const newPayment: SupplierPayment = {
          ...payData,
          id: `pay-${Date.now()}`,
          date: new Date().toISOString()
        };

        const supplier = state.suppliers.find(s => s.id === payData.supplierId);
        if (!supplier) return state;

        // Update Supplier Balance
        const updatedSuppliers = state.suppliers.map(s => 
          s.id === payData.supplierId 
            ? { ...s, totalPaid: s.totalPaid + payData.amount, balance: s.balance - payData.amount }
            : s
        );

        // Update PO Payment Status if linked
        let updatedPOs = state.purchaseOrders;
        if (payData.poId) {
          updatedPOs = state.purchaseOrders.map(po => {
            if (po.id === payData.poId) {
              const newPaid = po.paidAmount + payData.amount;
              let newPayStatus: POPaymentStatus = 'partially_paid';
              if (newPaid >= po.total) newPayStatus = 'paid';
              else if (newPaid <= 0) newPayStatus = 'unpaid';
              
              return { ...po, paidAmount: newPaid, paymentStatus: newPayStatus };
            }
            return po;
          });
        }

        // Add as Expense
        const newExpense: Expense = {
          id: `exp-${Date.now()}`,
          category: 'Other',
          amount: payData.amount,
          date: new Date().toISOString(),
          note: `Supplier Payment: ${supplier.name}${payData.reference ? ' - ' + payData.reference : ''}`,
          user: payData.user,
          linkedEntityId: supplier.id
        };

        return {
          supplierPayments: [newPayment, ...state.supplierPayments],
          suppliers: updatedSuppliers,
          purchaseOrders: updatedPOs,
          expenses: [newExpense, ...state.expenses],
          purchaseCounters: { ...state.purchaseCounters, pay: state.purchaseCounters.pay + 1 }
        };
      }),

      // --- Inventory Methods ---
      createInventorySession: (data) => {
        const state = get();
        const num = state.inventoryCounters.inv;
        const year = new Date().getFullYear();
        const invNumber = `INV-${year}-${String(num).padStart(3, '0')}`;
        
        let targetProducts = state.products.filter(p => p.status === 'active');
        if (data.type === 'partial' && data.category) {
          targetProducts = targetProducts.filter(p => p.category === data.category);
        }

        const items: InventoryItem[] = [];
        targetProducts.forEach(p => {
          p.variants.forEach(v => {
            items.push({
              id: `ii-${Math.random().toString(36).substring(2, 9)}`,
              productId: p.id,
              variantId: v.id,
              productName: p.name,
              variantName: Object.values(v.attributes).join(' / ') || 'Default',
              sku: v.sku,
              barcode: p.barcode,
              systemStock: v.stock,
              countedStock: null,
              difference: 0,
              differenceValue: 0,
              status: 'pending'
            });
          });
        });

        const newSession: InventorySession = {
          ...data,
          id: `inv-${Date.now()}`,
          number: invNumber,
          status: 'draft',
          items,
          totalLossValue: 0,
          totalGainValue: 0,
          netValue: 0,
          productsCounted: 0,
          differencesFound: 0
        };

        set((state) => ({
          inventorySessions: [newSession, ...state.inventorySessions],
          inventoryCounters: { inv: num + 1 }
        }));

        return newSession.id;
      },

      updateInventorySession: (id, data) => set((state) => ({
        inventorySessions: state.inventorySessions.map(s => s.id === id ? { ...s, ...data } : s)
      })),

      startInventorySession: (id) => set((state) => ({
        inventorySessions: state.inventorySessions.map(s => s.id === id ? { ...s, status: 'in_progress' } : s)
      })),

      updateInventoryCount: (sessionId, productId, variantId, count, note) => set((state) => {
        const session = state.inventorySessions.find(s => s.id === sessionId);
        if (!session) return state;

        const product = state.products.find(p => p.id === productId);
        const variant = product?.variants.find(v => v.id === variantId);
        const costPrice = variant?.costPrice || 0;

        const updatedItems = session.items.map(item => {
          if (item.productId === productId && item.variantId === variantId) {
            const counted = count === null ? null : count;
            const diff = counted === null ? 0 : counted - item.systemStock;
            const diffValue = diff * costPrice;
            let status: InventoryItem['status'] = 'pending';
            if (counted !== null) {
              if (diff === 0) status = 'match';
              else if (diff > 0) status = 'surplus';
              else status = 'deficit';
            }

            return {
              ...item,
              countedStock: counted,
              difference: diff,
              differenceValue: diffValue,
              status,
              note: note ?? item.note
            };
          }
          return item;
        });

        // Calc summary
        const productsCounted = updatedItems.filter(i => i.countedStock !== null).length;
        const differencesFound = updatedItems.filter(i => i.countedStock !== null && i.difference !== 0).length;
        const totalLossValue = Math.abs(updatedItems.filter(i => i.difference < 0).reduce((sum, i) => sum + i.differenceValue, 0));
        const totalGainValue = updatedItems.filter(i => i.difference > 0).reduce((sum, i) => sum + i.differenceValue, 0);
        
        return {
          inventorySessions: state.inventorySessions.map(s => s.id === sessionId ? {
            ...s,
            items: updatedItems,
            productsCounted,
            differencesFound,
            totalLossValue,
            totalGainValue,
            netValue: totalGainValue - totalLossValue
          } : s)
        };
      }),

      finishInventoryCounting: (sessionId) => set((state) => ({
        inventorySessions: state.inventorySessions.map(s => s.id === sessionId ? { ...s, status: 'pending_review' } : s)
      })),

      approveInventoryAdjustments: (sessionId, user) => set((state) => {
        const session = state.inventorySessions.find(s => s.id === sessionId);
        if (!session) return state;

        const newProducts = [...state.products];
        const newStockMovements = [...state.stockMovements];
        const newAdjustments: StockAdjustment[] = [];
        const newLossRecords: LossRecord[] = [];

        session.items.forEach(item => {
          // Only adjust if counted and difference exists
          if (item.countedStock !== null && item.difference !== 0) {
            const pIdx = newProducts.findIndex(p => p.id === item.productId);
            if (pIdx === -1) return;
            const p = newProducts[pIdx];
            const vIdx = p.variants.findIndex(v => v.id === item.variantId);
            if (vIdx === -1) return;
            const v = p.variants[vIdx];

            const oldStock = v.stock;
            const newStock = item.countedStock;

            // Update variant stock
            const updatedVariants = [...p.variants];
            updatedVariants[vIdx] = { ...v, stock: newStock };
            newProducts[pIdx] = { ...p, variants: updatedVariants, updatedAt: new Date().toISOString() };

            // Movement
            newStockMovements.unshift({
              id: Math.random().toString(36).substring(2, 9),
              productId: item.productId,
              variantId: item.variantId,
              type: item.difference > 0 ? 'increase' : 'decrease',
              changeAmount: Math.abs(item.difference),
              previousStock: oldStock,
              newStock: newStock,
              reason: 'correction',
              note: `Inventory Session ${session.number}: ${item.reason || 'Correction'}`,
              date: new Date().toISOString(),
              user
            });

            // Adjustment Record
            newAdjustments.push({
              id: `adj-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
              sessionId: session.id,
              date: new Date().toISOString(),
              productId: item.productId,
              variantId: item.variantId,
              oldStock,
              newStock,
              difference: item.difference,
              reason: item.reason || 'Other',
              user
            });

            // Loss Record if deficit
            if (item.difference < 0) {
              newLossRecords.push({
                id: `loss-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
                date: new Date().toISOString(),
                productId: item.productId,
                variantId: item.variantId,
                quantity: Math.abs(item.difference),
                value: Math.abs(item.differenceValue),
                reason: item.reason || 'Other',
                sessionId: session.id
              });
            }
          }
        });

        return {
          products: newProducts,
          stockMovements: newStockMovements,
          stockAdjustments: [...newAdjustments, ...state.stockAdjustments],
          lossRecords: [...newLossRecords, ...state.lossRecords],
          inventorySessions: state.inventorySessions.map(s => s.id === sessionId ? { ...s, status: 'approved', approvedBy: user } : s)
        };
      }),

      cancelInventorySession: (sessionId) => set((state) => ({
        inventorySessions: state.inventorySessions.map(s => s.id === sessionId ? { ...s, status: 'cancelled' } : s)
      })),

      // --- Finance Methods ---
      openCashRegister: (amount) => set((state) => ({
        cashRegister: { status: 'open', openingAmount: amount, currentBalance: amount, openedAt: new Date().toISOString() }
      })),
      
      closeCashRegister: (difference) => set((state) => ({
        cashRegister: { status: 'closed', openingAmount: 0, currentBalance: 0, openedAt: null }
      })),
      
      addCashOut: (amount, reason) => set((state) => ({
        cashRegister: { 
          ...state.cashRegister, 
          currentBalance: state.cashRegister.currentBalance - amount 
        },
        expenses: [{
          id: `exp-${Date.now()}`,
          category: 'Cash Out',
          amount,
          date: new Date().toISOString(),
          note: reason,
          user: 'System'
        }, ...state.expenses]
      })),
      
      addExpense: (expense) => set((state) => ({
        expenses: [{ ...expense, id: `exp-${Date.now()}`, date: new Date().toISOString() }, ...state.expenses] as Expense[],
        cashRegister: state.cashRegister.status === 'open' ? { 
          ...state.cashRegister, 
          currentBalance: state.cashRegister.currentBalance - expense.amount 
        } : state.cashRegister
      })),

      deleteExpense: (id) => set((state) => {
        const expense = state.expenses.find(e => e.id === id);
        if (!expense) return state;
        return {
          expenses: state.expenses.filter(e => e.id !== id),
          cashRegister: state.cashRegister.status === 'open' ? {
            ...state.cashRegister,
            currentBalance: state.cashRegister.currentBalance + expense.amount
          } : state.cashRegister
        };
      }),

      updateSettings: (data) => set((state) => ({
        settings: { ...state.settings, ...data }
      })),

      requestWithdrawal: (data) => set((state) => ({
        withdrawals: [{ 
          ...data, 
          id: `wd-${Date.now()}`, 
          status: 'pending', 
          date: new Date().toISOString() 
        }, ...state.withdrawals],
        walletBalance: state.walletBalance - data.amount
      })),

      // --- Notification Methods ---
      addNotification: (notif) => set((state) => ({
        notifications: [{ ...notif, id: `n-${Date.now()}`, read: false, date: new Date().toISOString() }, ...state.notifications]
      })),

      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n)
      })),

      markAllNotificationsRead: () => set((state) => ({
        notifications: state.notifications.map(n => ({ ...n, read: true }))
      })),

      deleteNotification: (id) => set((state) => ({
        notifications: state.notifications.filter(n => n.id !== id)
      }))

    }),
    {
      name: 'jamal-erp-storage',
    }
  )
);
