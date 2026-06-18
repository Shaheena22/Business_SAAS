import { useState, useEffect, createContext } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, AreaChart, Area
} from 'recharts';
import {
  LayoutDashboard, Users, ShoppingCart, Package, Truck, UserCheck,
  CalendarDays, DollarSign, BarChart3, MessageSquare, Bell, ShieldAlert,
  Settings, Sun, Moon, Search, Plus, Trash2, ArrowLeftRight,
  CheckCircle2, AlertTriangle, FileText, Download, User, ArrowUpRight,
  TrendingUp, Sparkles, X, Filter, RefreshCw, Database
} from 'lucide-react';
import {
  authAPI, customerAPI, inventoryAPI, orderAPI, financeAPI, staffAPI, logsAPI, aiAPI, reportsAPI, settingsAPI
} from './api';

import SettingsPanel from './components/admin/SettingsPanel';
import AuditLogsPanel from './components/admin/AuditLogsPanel';
import FinancePanel from './components/manager/FinancePanel';
import ReportsPanel from './components/manager/ReportsPanel';
import PersonnelPanel from './components/manager/PersonnelPanel';
import LeavesPanel from './components/shared/LeavesPanel';
import PurchaseHistoryPanel from './components/shared/PurchaseHistoryPanel';
import DashboardPanel from './components/shared/DashboardPanel';
import Header from './components/common/Header';
import Sidebar from './components/common/Sidebar';
import EmailPanel from './components/common/EmailPanel';
import ManagerAnalyticsPanel from './components/admin/ManagerAnalyticsPanel';
import EmployeeManagementPanel from './components/manager/EmployeeManagementPanel';
import LoginPanel from './components/common/LoginPanel';
import ForgotPasswordPanel from './components/common/ForgotPasswordPanel';
import ResetPasswordPanel from './components/common/ResetPasswordPanel';

// Create Theme & Auth Contexts
const ThemeContext = createContext();

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');
  const [user, setUser] = useState(null);
  const [company, setCompany] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [activeMenu, setActiveMenu] = useState('Dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  // Authentication Interface States
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register'
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginStep, setLoginStep] = useState(1);

  // Register form state
  const [regCompanyName, setRegCompanyName] = useState('');
  const [regCompanyEmail, setRegCompanyEmail] = useState('');
  const [regCompanyPhone, setRegCompanyPhone] = useState('');
  const [regUserName, setRegUserName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Password Reset state
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetPasswordToken, setResetPasswordToken] = useState('');

  // Main UI Database State
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [managers, setManagers] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);

  // AI forecasting data
  const [profitSummary, setProfitSummary] = useState({ revenue: 0, purchaseCost: 0, expenseCost: 0, netProfit: 0, profitMargin: 0 });
  const [aiSalesVal, setAiSalesVal] = useState(0);

  // Cart / POS State
  const [cart, setCart] = useState([]);
  const [posCustomer, setPosCustomer] = useState('');
  const [posManager, setPosManager] = useState('');
  const [posDiscount, setPosDiscount] = useState(0);
  const [posPaymentMethod, setPosPaymentMethod] = useState('Cash');

  // Admin Manager Filters
  const [inventoryManagerId, setInventoryManagerId] = useState('');
  const [supplierManagerId, setSupplierManagerId] = useState('');

  // Dynamic Sales Metrics & Settings configurations
  const [salesChartData, setSalesChartData] = useState([]);
  const [gstNumber, setGstNumber] = useState('GSTIN-98765-XXXX');
  const [currency, setCurrency] = useState('USD');
  const [dateFormat, setDateFormat] = useState('YYYY-MM-DD');
  const [timezone, setTimezone] = useState('UTC');

  // Notifications
  const [notifications, setNotifications] = useState([]);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  // Search filter
  const [globalSearch, setGlobalSearch] = useState('');

  // DB Connection Dialog state
  const [dbStatus, setDbStatus] = useState(null);
  const [showDbModal, setShowDbModal] = useState(false);

  // Modals / Forms States
  const [showProductModal, setShowProductModal] = useState(false);
  const [newProduct, setNewProduct] = useState({ name: '', sku: '', price: '', costPrice: '', quantity: '', thresholdQuantity: '', category: '', brand: '', gstRate: 0, costGstRate: 0, supplierId: '' });
  
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', email: '', phone: '', type: 'Retail' });

  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [newSupplier, setNewSupplier] = useState({ name: '', contactPerson: '', email: '', phone: '', address: '', outstandingBalance: 0, gstNumber: '' });

  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [newExpense, setNewExpense] = useState({ category: '', amount: '', description: '' });

  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [newLeave, setNewLeave] = useState({ employeeId: '', type: 'Casual', startDate: '', endDate: '', reason: '' });

  const [showRestockModal, setShowRestockModal] = useState(false);
  const [restockDetails, setRestockDetails] = useState({ productId: '', quantityChange: '', supplierId: '' });


  // Theme Syncing
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  // Auth bootstrap check
  useEffect(() => {
    // Check for password reset route
    if (location.pathname === '/reset-password') {
      const params = new URLSearchParams(location.search);
      const tokenFromUrl = params.get('token');
      if (tokenFromUrl) {
        setResetPasswordToken(tokenFromUrl);
        setAuthMode('reset-password');
        setLoading(false);
        return;
      }
    }

    const checkSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await authAPI.getMe();
        if (res.data.success) {
          setUser(res.data.user);
          setCompany(res.data.company);
        } else {
          handleLogout();
        }
      } catch (err) {
        console.error('Session validation failed:', err.message);
        handleLogout();
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, [token]);

  // Load real-time database dashboard statistics
  const fetchAllData = async () => {
    if (!token) return;
    try {
      // Use allSettled so a 403 on one endpoint doesn't kill all data loading
      const results = await Promise.allSettled([
        inventoryAPI.getProducts(),        // 0
        customerAPI.getCustomers(),        // 1
        inventoryAPI.getSuppliers(),       // 2
        staffAPI.getEmployees(),           // 3
        staffAPI.getAttendance(),          // 4
        staffAPI.getLeaves(),              // 5
        staffAPI.getTasks(),               // 6
        financeAPI.getInvoices(),          // 7
        financeAPI.getExpenses(),          // 8
        logsAPI.getAuditLogs({ limit: 20 }), // 9 - Admin only, may 403
        financeAPI.getProfitAnalysis(),    // 10 (was 11)
        apiGetNotifications(),             // 11 (was 12)
        reportsAPI.getSalesReport(),       // 12 (was 13)
        settingsAPI.getSettings(),         // 13 (was 14)
        user?.role === 'Admin' ? authAPI.getManagers() : Promise.resolve({ data: { data: [] } }) // 14
      ]);

      // Helper to safely extract data from settled result
      const get = (index, fallback = []) => {
        const r = results[index];
        if (r.status === 'fulfilled') return r.value?.data?.data ?? fallback;
        console.warn(`API call [${index}] failed:`, r.reason?.response?.data?.message || r.reason?.message);
        return fallback;
      };

      setProducts(get(0));
      setCustomers(get(1));
      setSuppliers(get(2));
      setEmployees(get(3));
      setAttendance(get(4));
      setLeaves(get(5));
      setTasks(get(6));
      setInvoices(get(7));
      setExpenses(get(8));
      setAuditLogs(get(9));
      setManagers(get(14));

      const profit = results[10].status === 'fulfilled' ? results[10].value?.data?.data : null;
      setProfitSummary(profit || { revenue: 0, purchaseCost: 0, expenseCost: 0, netProfit: 0, profitMargin: 0 });

      const notificationsData = results[11].status === 'fulfilled' ? results[11].value : [];
      setNotifications(notificationsData || []);

      const salesRep = results[12].status === 'fulfilled' ? results[12].value : null;
      const sData = salesRep?.data?.data?.chartData || [];
      const mappedChartData = sData.map(item => ({
        month: item._id,
        Sales: item.revenue,
        Expenses: 0
      }));
      setSalesChartData(mappedChartData.length > 0 ? mappedChartData : [
        { month: 'Jan', Sales: 4000, Expenses: 2400 },
        { month: 'Feb', Sales: 3000, Expenses: 1398 },
        { month: 'Mar', Sales: 9800, Expenses: 2000 },
        { month: 'Apr', Sales: 2780, Expenses: 3908 },
        { month: 'May', Sales: 1890, Expenses: 4800 },
        { month: 'Jun', Sales: profit?.revenue || 0, Expenses: (profit?.purchaseCost || 0) + (profit?.expenseCost || 0) },
      ]);

      const rev = profit?.revenue || 0;
      setAiSalesVal(rev > 0 ? rev * 1.15 : 450.00 * 1.15);

      const compSettings = results[13].status === 'fulfilled' ? results[13].value?.data?.data : null;
      if (compSettings) {
        setCompany(compSettings);
        setGstNumber(compSettings.gstNumber || 'GSTIN-98765-XXXX');
        setCurrency(compSettings.settings?.currency || 'USD');
        setDateFormat(compSettings.settings?.dateFormat || 'YYYY-MM-DD');
        setTimezone(compSettings.settings?.timezone || 'UTC');
      }

      // Fetch actual DB Connection Status
      try {
        const dbStatusRes = await settingsAPI.getDbStatus();
        if (dbStatusRes.data.success) {
          setDbStatus(dbStatusRes.data.data);
        }
      } catch (dbErr) {
        console.error('Failed to load db status details:', dbErr.message);
      }
    } catch (err) {
      console.error('Failed to reload workspace records:', err.message);
    }
  };


  // Scoped notifications get
  const apiGetNotifications = async () => {
    try {
      const res = await authAPI.getMe();
      if (res.data.success) {
        // Simply query backend low-stock products to build client-side notifications feed
        const prodRes = await inventoryAPI.getProducts({ lowStock: 'true' });
        const lowStocks = prodRes.data.data || [];
        return lowStocks.map((p, idx) => ({
          _id: `notif-${p._id}`,
          title: 'Low Stock Alert',
          message: `${p.name} (SKU: ${p.sku}) stock fell below threshold. Current: ${p.quantity} units.`,
          type: 'Low Stock',
          isRead: false
        }));
      }
    } catch (err) {
      return [];
    }
  };

  useEffect(() => {
    if (user) {
      fetchAllData();
    }
  }, [user]);

  // Auth Operations
  const handleLogin = async (e) => {
    e?.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      const res = await authAPI.login({ email: loginEmail, password: loginPassword });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        
        const meRes = await authAPI.getMe();
        setCompany(meRes.data.company);
        setAuthSuccess('Welcome! Logged in successfully.');
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Invalid credentials.');
      setLoginStep(1);
    } finally {
      setAuthLoading(false);
    }
  };



  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setCompany(null);
    setCart([]);
    setPosCustomer('');
    setActiveMenu('Dashboard');
  };

  const handleForgotPassword = async (e) => {
    e?.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      const res = await authAPI.forgotPassword({ email: forgotEmail });
      if (res.data.success) {
        setAuthSuccess(res.data.message);
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Failed to send reset link.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e?.preventDefault();
    setAuthError('');
    setAuthSuccess('');
    setAuthLoading(true);
    try {
      const res = await authAPI.resetPassword({ token: resetPasswordToken, newPassword });
      if (res.data.success) {
        setAuthSuccess('Password updated successfully. You can now log in.');
        setTimeout(() => {
          setAuthMode('login');
          window.history.pushState({}, '', '/');
        }, 3000);
      }
    } catch (err) {
      setAuthError(err.response?.data?.message || 'Failed to reset password.');
    } finally {
      setAuthLoading(false);
    }
  };



  // POS Checkout ACID Transaction Command
  const handleCheckout = async () => {
    if (!posCustomer || cart.length === 0) {
      alert('Please select a customer and add products to checkout cart.');
      return;
    }

    try {
      const res = await orderAPI.createOrder({
        customerId: posCustomer,
        items: cart.map(i => ({ productId: i._id, quantity: i.quantity })),
        discount: Number(posDiscount),
        paymentMethod: posPaymentMethod,
        managerId: posManager || undefined
      });

      if (res.data.success) {
        alert(`POS transaction complete! Recorded Order: ${res.data.data.orderNumber}`);
        setCart([]);
        setPosDiscount(0);
        fetchAllData(); // refresh database states atomically
      }
    } catch (err) {
      alert(`Checkout failed and rolled back! ${err.response?.data?.message || err.message}`);
    }
  };

  // Catalog CRUD Action
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    if (user?.role === 'Admin' && !inventoryManagerId) {
      alert("Please select a Manager from the dropdown on the Inventory page before creating a product.");
      return;
    }
    try {
      const payload = {
        name: newProduct.name,
        sku: newProduct.sku,
        price: Number(newProduct.price),
        costPrice: Number(newProduct.costPrice),
        quantity: Number(newProduct.quantity) || 0,
        thresholdQuantity: Number(newProduct.thresholdQuantity) || 10,
        category: newProduct.category,
        brand: newProduct.brand,
        gstRate: newProduct.gstRate,
        costGstRate: newProduct.costGstRate,
        supplierId: newProduct.supplierId
      };

      if (user?.role === 'Admin') {
        payload.managerId = inventoryManagerId;
      }

      const res = await inventoryAPI.createProduct(payload);
      if (res.data.success) {
        setShowProductModal(false);
        setNewProduct({ name: '', sku: '', price: '', costPrice: '', quantity: '', thresholdQuantity: '', category: '', brand: '', gstRate: 0, costGstRate: 0, supplierId: '' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Failed to save product: ${err.response?.data?.message || err.message}`);
    }
  };

  // Direct Restocking Purchase Intake ACID Transaction
  const handleRestockIntake = async (e) => {
    e.preventDefault();
    const { productId, quantityChange, supplierId } = restockDetails;
    if (!productId || !quantityChange || !supplierId) {
      alert('Please complete all restock details.');
      return;
    }
    
    try {
      const selectedProd = products.find(p => p._id === productId);
      if (!selectedProd) return;

      const res = await financeAPI.createPurchase({
        supplierId,
        items: [{
          productId,
          quantity: Number(quantityChange),
          costPrice: selectedProd.costPrice
        }],
        paymentMethod: 'Bank Transfer'
      });

      if (res.data.success) {
        alert('Stock purchased and received! Ledger transaction successfully logged.');
        setShowRestockModal(false);
        setRestockDetails({ productId: '', quantityChange: '', supplierId: '' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Purchase failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // CRM Create Client
  const handleCreateCustomer = async (e) => {
    e.preventDefault();
    if (!newCustomer.phone) {
      alert('Phone number is required.');
      return;
    }
    try {
      // Send only the fields the model expects — no 'notes' as string
      const payload = {
        name: newCustomer.name,
        email: newCustomer.email || undefined,
        phone: newCustomer.phone,
        type: newCustomer.type || 'Retail'
      };
      const res = await customerAPI.createCustomer(payload);
      if (res.data.success) {
        setShowCustomerModal(false);
        setNewCustomer({ name: '', email: '', phone: '', type: 'Retail' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Failed to save customer: ${err.response?.data?.message || err.message}`);
    }
  };

  // Finance Create Expense
  const handleCreateExpense = async (e) => {
    e.preventDefault();
    try {
      const res = await financeAPI.createExpense(newExpense);
      if (res.data.success) {
        setShowExpenseModal(false);
        setNewExpense({ category: '', amount: '', description: '' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Failed to save expense: ${err.response?.data?.message || err.message}`);
    }
  };

  // Staff Leave Request
  const handleCreateLeave = async (e) => {
    e.preventDefault();
    try {
      const res = await staffAPI.requestLeave({
        employeeId: newLeave.employeeId,
        type: newLeave.type,
        startDate: newLeave.startDate,
        endDate: newLeave.endDate,
        reason: newLeave.reason
      });
      if (res.data.success) {
        setShowLeaveModal(false);
        setNewLeave({ employeeId: '', type: 'Casual', startDate: '', endDate: '', reason: '' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Leave request failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Clock Actions
  const triggerPunchAction = async (type) => {
    const empId = document.getElementById('punch-emp')?.value;
    if (!empId) {
      alert('Select an employee profile first.');
      return;
    }
    const now = new Date();
    const timeString = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
    try {
      const res = await staffAPI.recordAttendance({
        employeeId: empId,
        type,           // 'checkIn' or 'checkOut'
        timeString      // required by backend
      });
      if (res.data.success) {
        alert(`Punch ${type === 'checkIn' ? 'In' : 'Out'} logged at ${timeString}!`);
        fetchAllData();
      }
    } catch (err) {
      alert(`Punch failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Leave Approval Action
  const triggerLeaveStatus = async (id, status) => {
    try {
      const res = await staffAPI.updateLeaveStatus(id, status);
      if (res.data.success) {
        alert(`Leave request has been ${status.toLowerCase()}ed.`);
        fetchAllData();
      }
    } catch (err) {
      alert(`Action failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Supplier CRUD
  const handleCreateSupplier = async (e) => {
    e.preventDefault();
    if (user?.role === 'Admin' && !supplierManagerId) {
      alert("Please select a Manager from the dropdown on the Suppliers page before adding a supplier.");
      return;
    }
    try {
      const payload = {
        name: newSupplier.name,
        contactPerson: newSupplier.contactPerson,
        email: newSupplier.email,
        phone: newSupplier.phone,
        address: newSupplier.address,
        outstandingBalance: Number(newSupplier.outstandingBalance) || 0,
        gstNumber: newSupplier.gstNumber
      };

      if (user?.role === 'Admin') {
        payload.managerId = supplierManagerId;
      }

      const res = await inventoryAPI.createSupplier(payload);
      if (res.data.success) {
        setShowSupplierModal(false);
        setNewSupplier({ name: '', contactPerson: '', email: '', phone: '', address: '', outstandingBalance: 0, gstNumber: '' });
        fetchAllData();
      }
    } catch (err) {
      alert(`Failed to add supplier: ${err.response?.data?.message || err.message}`);
    }
  };

  const handleUpdateSettings = async () => {
    try {
      const res = await settingsAPI.updateSettings({
        gstNumber,
        settings: {
          currency,
          dateFormat,
          timezone
        }
      });
      if (res.data.success) {
        alert('Company settings updated successfully in database!');
        fetchAllData();
      }
    } catch (err) {
      alert(`Settings update failed: ${err.response?.data?.message || err.message}`);
    }
  };

  // Filtering calculations
  const filteredProducts = products.filter(p => {
    if (user?.role === 'Admin') {
      if (!inventoryManagerId) return false;
      if (p.managerId !== inventoryManagerId) return false;
    }
    return p.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
      p.sku.toLowerCase().includes(globalSearch.toLowerCase()) ||
      (p.category && p.category.toLowerCase().includes(globalSearch.toLowerCase()));
  });

  const filteredCustomers = customers.filter(c =>
    c.name.toLowerCase().includes(globalSearch.toLowerCase()) ||
    (c.email && c.email.toLowerCase().includes(globalSearch.toLowerCase())) ||
    c.phone.includes(globalSearch)
  );

  // Loading indicator for token bootstrap checks
  if (loading) {
    return (
      <div style={{
        display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#0f172a', color: 'white', fontFamily: "'Segoe UI', Arial, sans-serif"
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <svg style={{ animation: 'spin 1s linear infinite', width: '36px', height: '36px', color: '#818cf8' }}
            viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span style={{ fontSize: '11px', color: '#94a3b8' }}>Loading your operations workspace...</span>
        </div>
      </div>
    );
  }

  // Render Onboarding and Login views if user session is empty
  if (!user) {
    if (authMode === 'forgot-password') {
      return (
        <ForgotPasswordPanel
          forgotEmail={forgotEmail}
          setForgotEmail={setForgotEmail}
          handleForgotPassword={handleForgotPassword}
          authLoading={authLoading}
          authError={authError}
          authSuccess={authSuccess}
          onBackToLogin={() => {
            setAuthMode('login');
            setAuthError('');
            setAuthSuccess('');
          }}
        />
      );
    }
    
    if (authMode === 'reset-password') {
      return (
        <ResetPasswordPanel
          newPassword={newPassword}
          setNewPassword={setNewPassword}
          handleResetPassword={handleResetPassword}
          authLoading={authLoading}
          authError={authError}
          authSuccess={authSuccess}
          onBackToLogin={() => {
            setAuthMode('login');
            navigate('/', { replace: true });
            setAuthError('');
            setAuthSuccess('');
          }}
        />
      );
    }

    return (
      <LoginPanel
        loginEmail={loginEmail}
        setLoginEmail={setLoginEmail}
        loginPassword={loginPassword}
        setLoginPassword={setLoginPassword}
        handleLogin={handleLogin}
        authLoading={authLoading}
        authError={authError}
        authSuccess={authSuccess}
        onForgotPassword={() => {
          setAuthMode('forgot-password');
          setAuthError('');
          setAuthSuccess('');
        }}
      />
    );
  }

  // Render Main Hub console Dashboard layout on authentication success
  return (
    <ThemeContext.Provider value={{ darkMode, setDarkMode }}>
      <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans">
        
        {/* COLLAPSIBLE SIDEBAR */}
        <Sidebar
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          isSidebarOpen={isSidebarOpen}
          setIsSidebarOpen={setIsSidebarOpen}
          user={user}
        />

        {/* MAIN APP CONTENT CANVAS */}
        <div className="flex-1 flex flex-col overflow-hidden">
          
          {/* Top Navigation Bar */}
          <Header
            globalSearch={globalSearch}
            setGlobalSearch={setGlobalSearch}
            dbStatus={dbStatus}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            notifications={notifications}
            setNotifications={setNotifications}
            user={user}
            company={company}
            handleLogout={handleLogout}
          />

          <main className="flex-1 overflow-y-auto p-6 relative z-10">
            
            {/* SECTION: DASHBOARD */}
            {activeMenu === 'Dashboard' && (
              <DashboardPanel
                company={company}
                profitSummary={profitSummary}
                suppliers={suppliers}
                products={products}
                salesChartData={salesChartData}
                aiSalesVal={aiSalesVal}
                user={user}
                fetchAllData={fetchAllData}
                attendance={attendance}
                employees={employees}
                leaves={leaves}
                managers={managers}
              />
            )}

            {/* SECTION: MANAGER ANALYTICS */}
            {activeMenu === 'Manager Analytics' && (
              <ManagerAnalyticsPanel managers={managers} />
            )}

            {/* SECTION: COMMUNICATIONS */}

            {activeMenu === 'Communications' && (
              <EmailPanel customers={customers} managers={managers} user={user} />
            )}

            {/* SECTION: CUSTOMERS CRM */}
            {activeMenu === 'Customers' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">{user?.role === 'Admin' ? 'Manager Profiles' : 'Customer CRM Registry'}</h2>
                    <p className="text-xs text-slate-500">{user?.role === 'Admin' ? 'View all manager details across the tenant.' : 'Track company clients, payment behaviors, and notes logs.'}</p>
                  </div>
                  {user?.role !== 'Admin' && (
                    <button
                      onClick={() => setShowCustomerModal(true)}
                      className="bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Add Customer Profile
                    </button>
                  )}
                </div>

                <div className="glass-panel rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                        <th className="p-4">Name</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">{user?.role === 'Admin' ? 'Status' : 'Type'}</th>
                        {user?.role !== 'Admin' && <th className="p-4 text-right">Outstanding Bal</th>}
                        <th className="p-4">{user?.role === 'Admin' ? 'Joined' : 'CRM Notes'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {user?.role === 'Admin' ? (
                        managers.map(mgr => (
                          <tr key={mgr._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                            <td className="p-4 font-bold">{mgr.name}</td>
                            <td className="p-4">
                              <span className="block">{mgr.email || 'N/A'}</span>
                            </td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded-full ${mgr.isActive !== false ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400' : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400'}`}>
                                {mgr.isActive !== false ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td className="p-4 text-slate-500 dark:text-slate-400">
                              {new Date(mgr.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      ) : (
                        filteredCustomers.map(cust => (
                          <tr key={cust._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                            <td className="p-4 font-bold">{cust.name}</td>
                            <td className="p-4">
                              <span className="block">{cust.email || 'N/A'}</span>
                              <span className="text-slate-400 block mt-0.5">{cust.phone}</span>
                            </td>
                            <td className="p-4">
                              <span className="bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full">{cust.type}</span>
                            </td>
                            <td className="p-4 text-right font-bold text-red-500">${(cust.balance || 0).toFixed(2)}</td>
                            <td className="p-4 text-slate-500 dark:text-slate-400 italic max-w-xs truncate">
                              {typeof cust.notes === 'string' ? cust.notes : (cust.notes?.[cust.notes.length - 1]?.text || 'No notes.')}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION: ORDERS / POS */}
            {activeMenu === 'Orders POS' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                
                {/* Left: product selection grid */}
                <div className="lg:col-span-2 space-y-6">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Interactive POS checkout</h2>
                    <p className="text-xs text-slate-500">Pick products to checkout. Atomically check and deduct stock.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {products.filter(prod => user?.role === 'Admin' ? (posManager ? prod.managerId === posManager : false) : true).map(prod => {
                      const isOutOfStock = prod.quantity <= 0;
                      return (
                        <div key={prod._id} className="glass-panel p-4 rounded-xl flex justify-between items-center text-xs">
                          <div>
                            <span className="font-bold text-sm block">{prod.name}</span>
                            <span className="text-[10px] text-slate-400 block mt-0.5">SKU: {prod.sku} | Price: ${prod.price.toFixed(2)}</span>
                            <span className={`text-[10px] block mt-1.5 font-semibold ${isOutOfStock ? 'text-red-500' : 'text-slate-500'}`}>
                              Current Stock: {prod.quantity}
                            </span>
                          </div>
                          <button
                            disabled={isOutOfStock}
                            onClick={() => {
                              const exists = cart.find(item => item._id === prod._id);
                              if (exists) {
                                if (exists.quantity >= prod.quantity) {
                                  alert('Cannot add more than remaining stock');
                                  return;
                                }
                                setCart(cart.map(item => item._id === prod._id ? { ...item, quantity: item.quantity + 1 } : item));
                              } else {
                                setCart([...cart, { ...prod, quantity: 1 }]);
                              }
                            }}
                            className={`p-2 rounded-lg text-white font-semibold text-xs ${isOutOfStock ? 'bg-slate-300 dark:bg-slate-800 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                          >
                            Add to Cart
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Right: Cart calculation panel */}
                <div className="glass-panel p-5 rounded-xl flex flex-col space-y-4">
                  <h3 className="font-bold text-sm border-b border-slate-100 dark:border-slate-800 pb-2">Active Cart</h3>
                  
                  {/* Items list */}
                  <div className="space-y-3 max-h-60 overflow-y-auto pr-1 text-xs">
                    {cart.map(item => (
                      <div key={item._id} className="flex justify-between items-center border-b border-slate-50 dark:border-slate-800/40 pb-2">
                        <div>
                          <span className="font-bold block">{item.name}</span>
                          <span className="text-[10px] text-slate-400">${item.price.toFixed(2)} each</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              if (item.quantity <= 0) {
                                  setCart(cart.filter(c => c._id !== item._id));
                              } else {
                                  setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity - 1 } : c));
                              }
                            }}
                            className="w-5 h-5 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center font-bold text-xs"
                          >
                            -
                          </button>
                          <span>{item.quantity}</span>
                          <button
                            onClick={() => {
                              const orig = products.find(p => p._id === item._id);
                              if (item.quantity >= orig.quantity) {
                                alert('Stock limits reached');
                                return;
                              }
                              setCart(cart.map(c => c._id === item._id ? { ...c, quantity: c.quantity + 1 } : c));
                            }}
                            className="w-5 h-5 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center font-bold text-xs"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    ))}
                    {cart.length === 0 && (
                      <div className="text-center py-6 text-slate-400 italic">Cart is empty.</div>
                    )}
                  </div>

                  {/* Order summary settings */}
                  <div className="space-y-3 pt-2 text-xs border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <label className="block font-semibold mb-1">Customer CRM Profile</label>
                      <select
                        value={posCustomer}
                        onChange={(e) => setPosCustomer(e.target.value)}
                        className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white"
                      >
                        <option value="">-- Select Customer --</option>
                        <option value="anonymous">Anonymous (Guest Checkout)</option>
                        {customers.filter(c => user?.role === 'Admin' ? (posManager ? c.managerId === posManager : false) : true).map(c => (
                          <option key={c._id} value={c._id}>{c.name}</option>
                        ))}
                      </select>
                    </div>

                    {user?.role === 'Admin' && (
                      <div>
                        <label className="block font-semibold mb-1">Select Manager</label>
                        <select
                          value={posManager}
                          onChange={(e) => setPosManager(e.target.value)}
                          className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white"
                        >
                          <option value="">-- Assign Manager (Optional) --</option>
                          {managers.map(m => (
                            <option key={m._id} value={m._id}>{m.name}</option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-semibold mb-1">Discount ($)</label>
                        <input
                          type="number"
                          value={posDiscount}
                          onChange={(e) => setPosDiscount(e.target.value)}
                          className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block font-semibold mb-1">Payment Method</label>
                        <select
                          value={posPaymentMethod}
                          onChange={(e) => setPosPaymentMethod(e.target.value)}
                          className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:ring-1 focus:ring-indigo-500 focus:outline-none dark:text-white"
                        >
                          <option value="Cash">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="Bank Transfer">Bank Transfer</option>
                        </select>
                      </div>
                    </div>

                    {/* Calculations summary */}
                    <div className="space-y-1.5 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] leading-tight">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Subtotal:</span>
                        <span>${cart.reduce((a,b)=>a+(b.price*b.quantity),0).toFixed(2)}</span>
                      </div>

                      {Number(posDiscount) > 0 && (
                        <div className="flex justify-between text-red-500">
                          <span>Discount:</span>
                          <span>-${Number(posDiscount).toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-bold text-sm text-indigo-600 dark:text-indigo-400 pt-1.5 border-t border-slate-50 dark:border-slate-800/40">
                        <span>Grand Total:</span>
                        <span>
                          ${Math.max(0, (cart.reduce((a,b)=>a+(b.price*b.quantity) + (b.price * b.quantity * ((b.gstRate||0)/100)),0) - Number(posDiscount))).toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={handleCheckout}
                      disabled={cart.length === 0}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-3 flex items-center justify-center gap-1.5 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:cursor-not-allowed transition-colors"
                    >
                      <CheckCircle2 size={14} /> Commit Checkout (Mongoose Session)
                    </button>
                  </div>

                </div>

              </div>
            )}

            {/* SECTION: INVENTORY */}
            {activeMenu === 'Inventory' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Products Catalog</h2>
                    <p className="text-xs text-slate-500">Manage SKUs, categories, low-stock threshold triggers, and images.</p>
                  </div>
                  <div className="flex gap-2 flex-wrap items-center">
                    {user?.role === 'Admin' && (
                      <>
                        <select 
                          value={inventoryManagerId}
                          onChange={(e) => setInventoryManagerId(e.target.value)}
                          className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs px-3 py-2 rounded-lg font-semibold focus:outline-none"
                        >
                          <option value="">-- Select Manager --</option>
                          {managers.map(m => (
                            <option key={m._id} value={m._id}>{m.name}</option>
                          ))}
                        </select>
                        <div className="relative">
                          <Search size={14} className="absolute left-2 top-2.5 text-slate-400" />
                          <input
                            type="text"
                            placeholder="Search Product ID / SKU"
                            value={globalSearch}
                            onChange={(e) => setGlobalSearch(e.target.value)}
                            className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs pl-8 pr-3 py-2 rounded-lg focus:outline-none w-48"
                          />
                        </div>
                      </>
                    )}
                    <button
                      onClick={() => setShowRestockModal(true)}
                      className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs px-3 py-2 rounded-lg font-semibold hover:bg-slate-200 dark:hover:bg-slate-800 flex items-center gap-1.5"
                    >
                      <ArrowLeftRight size={14} /> Restock / Purchase Intake
                    </button>
                    <button
                      onClick={() => setShowProductModal(true)}
                      className="bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Create Product SKU
                    </button>
                  </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                        <th className="p-4">SKU / Item</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Brand</th>
                        <th className="p-4 text-right">Selling Price</th>
                        <th className="p-4 text-right">Cost Price</th>
                        <th className="p-4 text-right">Quantity</th>
                        <th className="p-4 text-right">Threshold Alert Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredProducts.map(prod => {
                        const isAlert = prod.quantity <= prod.thresholdQuantity;
                        return (
                          <tr key={prod._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                            <td className="p-4">
                              <span className="font-bold block text-slate-800 dark:text-slate-200">{prod.name}</span>
                              <span className="text-[10px] text-slate-400 block mt-0.5">{prod.sku}</span>
                            </td>
                            <td className="p-4">{prod.category}</td>
                            <td className="p-4">{prod.brand}</td>
                            <td className="p-4 text-right font-semibold">${prod.price.toFixed(2)}</td>
                            <td className="p-4 text-right text-slate-500 dark:text-slate-400">${prod.costPrice.toFixed(2)}</td>
                            <td className={`p-4 text-right font-bold ${isAlert ? 'text-red-500' : 'text-slate-800 dark:text-slate-200'}`}>
                              {prod.quantity} units
                            </td>
                            <td className="p-4 text-right text-slate-400 font-semibold">{prod.thresholdQuantity}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION: PURCHASE HISTORY */}
            {activeMenu === 'Purchase History' && (
              <PurchaseHistoryPanel
                user={user}
                managers={managers}
              />
            )}

            {/* SECTION: SUPPLIERS */}
            {activeMenu === 'Suppliers' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center flex-wrap gap-4">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight">Supplier Management</h2>
                    <p className="text-xs text-slate-500">Track outstanding balances, payments, and supplier profiles.</p>
                  </div>
                  <div className="flex gap-2 items-center flex-wrap">
                    {user?.role === 'Admin' && (
                      <select 
                        value={supplierManagerId}
                        onChange={(e) => setSupplierManagerId(e.target.value)}
                        className="bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 text-xs px-3 py-2 rounded-lg font-semibold focus:outline-none"
                      >
                        <option value="">-- Select Manager --</option>
                        {managers.map(m => (
                          <option key={m._id} value={m._id}>{m.name}</option>
                        ))}
                      </select>
                    )}
                    <button
                      onClick={() => setShowSupplierModal(true)}
                      className="bg-indigo-600 text-white text-xs px-3 py-2 rounded-lg font-semibold hover:bg-indigo-700 flex items-center gap-1.5"
                    >
                      <Plus size={14} /> Add Supplier
                    </button>
                  </div>
                </div>

                <div className="glass-panel rounded-xl overflow-hidden text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold">
                        <th className="p-4">Supplier Name</th>
                        <th className="p-4">Contact Person</th>
                        <th className="p-4">Contact info</th>
                        <th className="p-4 text-right">Outstanding Bal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {suppliers.length === 0 && (
                        <tr>
                          <td colSpan={4} className="p-8 text-center text-slate-400 italic">No suppliers yet. Add your first supplier.</td>
                        </tr>
                      )}
                      {suppliers.filter(sup => user?.role === 'Admin' ? (supplierManagerId ? sup.managerId === supplierManagerId : false) : true).map(sup => (
                        <tr key={sup._id} className="hover:bg-slate-50 dark:hover:bg-slate-900/40">
                          <td className="p-4 font-bold">{sup.name}</td>
                          <td className="p-4">{sup.contactPerson}</td>
                          <td className="p-4">
                            <span className="block">{sup.email}</span>
                            <span className="text-slate-400 block mt-0.5">{sup.phone}</span>
                          </td>
                          <td className="p-4 text-right font-bold text-red-500">${(sup.outstandingBalance || 0).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION: PERSONNEL / MANAGER ACCOUNTS */}
            {activeMenu === 'Manager Accounts' && (
              <PersonnelPanel
                managers={managers}
                user={user}
                fetchAllData={fetchAllData}
              />
            )}

            {/* SECTION: EMPLOYEE MANAGEMENT */}
            {activeMenu === 'Employee Management' && (
              <EmployeeManagementPanel
                employees={employees}
                attendance={attendance}
                leaves={leaves}
                tasks={tasks}
                fetchAllData={fetchAllData}
                user={user}
                managers={managers}
              />
            )}

            {/* SECTION: LEAVES PLANNER */}
            {activeMenu === 'Leaves Planner' && (
              <LeavesPanel
                leaves={leaves}
                attendance={attendance}
                setShowLeaveModal={setShowLeaveModal}
                triggerLeaveStatus={triggerLeaveStatus}
                user={user}
              />
            )}

            {/* SECTION: FINANCE & INVOICES */}
            {activeMenu === 'Finance & Invoices' && (
              <FinancePanel
                invoices={invoices}
                expenses={expenses}
                setShowExpenseModal={setShowExpenseModal}
              />
            )}

            {/* SECTION: ANALYTICAL REPORTS */}
            {activeMenu === 'Analytical Reports' && (
              <ReportsPanel
                invoices={invoices}
                products={products}
                user={user}
                managers={managers}
              />
            )}

            {/* SECTION: SYSTEM AUDIT LOGS */}
            {activeMenu === 'System Audit Logs' && (
              <AuditLogsPanel
                auditLogs={auditLogs}
                user={user}
              />
            )}

            {/* SECTION: SETTINGS */}
            {activeMenu === 'Settings panel' && (
              <SettingsPanel
                company={company}
                gstNumber={gstNumber}
                setGstNumber={setGstNumber}
                currency={currency}
                setCurrency={setCurrency}
                dateFormat={dateFormat}
                setDateFormat={setDateFormat}
                timezone={timezone}
                setTimezone={setTimezone}
                handleUpdateSettings={handleUpdateSettings}
              />
            )}

          </main>
        </div>

        {/* MODAL POPUPS */}

        {/* Modal: Create Product */}
        {showProductModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Create Product SKU</span>
                <button onClick={() => setShowProductModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleCreateProduct} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Item Name</label>
                    <input type="text" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">SKU Code</label>
                    <input type="text" value={newProduct.sku} onChange={(e) => setNewProduct({ ...newProduct, sku: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Selling Original Price</label>
                    <input type="number" step="0.01" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Selling GST Rate (%)</label>
                    <select value={newProduct.gstRate} onChange={(e) => setNewProduct({ ...newProduct, gstRate: Number(e.target.value) })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white">
                      <option value={0}>0% - Exempt</option>
                      <option value={5}>5% - Basic</option>
                      <option value={12}>12% - General</option>
                      <option value={18}>18% - Standard</option>
                      <option value={28}>28% - Luxury</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Cost Original Price</label>
                    <input type="number" step="0.01" value={newProduct.costPrice} onChange={(e) => setNewProduct({ ...newProduct, costPrice: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Cost GST Rate (%)</label>
                    <select value={newProduct.costGstRate} onChange={(e) => setNewProduct({ ...newProduct, costGstRate: Number(e.target.value) })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white">
                      <option value={0}>0% - Exempt</option>
                      <option value={5}>5% - Basic</option>
                      <option value={12}>12% - General</option>
                      <option value={18}>18% - Standard</option>
                      <option value={28}>28% - Luxury</option>
                    </select>
                  </div>
                </div>
                
                {/* GST Formula Display */}
                <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700">
                  <div className="space-y-1 text-xs">
                    <h4 className="font-bold text-slate-800 dark:text-white mb-2">Selling Price Breakdown</h4>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Original Price (x):</span>
                      <span className="font-semibold">${(Number(newProduct.price) || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">GST Amount (y):</span>
                      <span className="font-semibold text-indigo-500">+ ${( (Number(newProduct.price) || 0) * (newProduct.gstRate / 100) ).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1 mt-1 font-bold">
                      <span>Total Price (x+y):</span>
                      <span className="text-emerald-600 dark:text-emerald-400">${( (Number(newProduct.price) || 0) * (1 + newProduct.gstRate / 100) ).toFixed(2)}</span>
                    </div>
                  </div>
                  
                  <div className="space-y-1 text-xs border-l border-slate-200 dark:border-slate-700 pl-4">
                    <h4 className="font-bold text-slate-800 dark:text-white mb-2">Cost Price Breakdown</h4>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Original Cost (x):</span>
                      <span className="font-semibold">${(Number(newProduct.costPrice) || 0).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">GST Amount (y):</span>
                      <span className="font-semibold text-amber-500">+ ${( (Number(newProduct.costPrice) || 0) * ((newProduct.costGstRate||0) / 100) ).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1 mt-1 font-bold">
                      <span>Total Cost (x+y):</span>
                      <span className="text-red-600 dark:text-red-400">${( (Number(newProduct.costPrice) || 0) * (1 + (newProduct.costGstRate||0) / 100) ).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Initial Stock</label>
                    <input type="number" value={newProduct.quantity} onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Low Stock Threshold</label>
                    <input type="number" value={newProduct.thresholdQuantity} onChange={(e) => setNewProduct({ ...newProduct, thresholdQuantity: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Category</label>
                    <input type="text" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Brand</label>
                    <input type="text" value={newProduct.brand} onChange={(e) => setNewProduct({ ...newProduct, brand: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Supplier (Optional)</label>
                  <select value={newProduct.supplierId} onChange={(e) => setNewProduct({ ...newProduct, supplierId: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white">
                    <option value="">-- Select a Supplier --</option>
                    {suppliers.filter(sup => user?.role === 'Admin' ? (inventoryManagerId ? sup.managerId === inventoryManagerId : true) : true).map(sup => (
                      <option key={sup._id} value={sup._id}>{sup.name}</option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Save Product SKU
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Create Customer */}
        {showCustomerModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Add Customer Profile</span>
                <button onClick={() => setShowCustomerModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleCreateCustomer} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">Customer Name</label>
                  <input type="text" value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Phone Number</label>
                    <input type="text" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Email Address</label>
                    <input type="email" value={newCustomer.email} onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Billing Type</label>
                  <select value={newCustomer.type} onChange={(e) => setNewCustomer({ ...newCustomer, type: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white">
                    <option value="Retail">Retail</option>
                    <option value="Wholesale">Wholesale</option>
                    <option value="Corporate">Corporate</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Save Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Add Supplier */}
        {showSupplierModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Add Supplier Profile</span>
                <button onClick={() => setShowSupplierModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleCreateSupplier} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">Supplier Name *</label>
                  <input type="text" value={newSupplier.name} onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Contact Person</label>
                    <input type="text" value={newSupplier.contactPerson} onChange={(e) => setNewSupplier({ ...newSupplier, contactPerson: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Phone</label>
                    <input type="text" value={newSupplier.phone} onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Email</label>
                  <input type="email" value={newSupplier.email} onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Address</label>
                  <input type="text" value={newSupplier.address} onChange={(e) => setNewSupplier({ ...newSupplier, address: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">GST IN Number (Optional)</label>
                    <input type="text" value={newSupplier.gstNumber} onChange={(e) => setNewSupplier({ ...newSupplier, gstNumber: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" placeholder="e.g. 27AADCB2230M1Z2" />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Outstanding Balance ($)</label>
                    <input type="number" step="0.01" min="0" value={newSupplier.outstandingBalance} onChange={(e) => setNewSupplier({ ...newSupplier, outstandingBalance: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Save Supplier
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Record Expense */}
        {showExpenseModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Record Corporate Expense</span>
                <button onClick={() => setShowExpenseModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleCreateExpense} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Expense Category</label>
                    <input type="text" placeholder="Utilities, Rent..." value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Amount ($)</label>
                    <input type="number" step="0.01" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">Description</label>
                  <textarea value={newExpense.description} onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none h-16 dark:text-white" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Record Expense (ACID Transaction)
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Request Leave */}
        {showLeaveModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Request Leave</span>
                <button onClick={() => setShowLeaveModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleCreateLeave} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">Select Employee</label>
                  <select value={newLeave.employeeId} onChange={(e) => setNewLeave({ ...newLeave, employeeId: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required>
                    <option value="">-- Select --</option>
                    {employees.map(e => (
                      <option key={e._id} value={e._id}>{e.firstName} {e.lastName}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Leave Type</label>
                    <select value={newLeave.type} onChange={(e) => setNewLeave({ ...newLeave, type: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white">
                      <option value="Casual">Casual</option>
                      <option value="Sick">Sick</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Start Date</label>
                    <input type="date" value={newLeave.startDate} onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                </div>
                <div>
                  <label className="block font-semibold mb-1">End Date</label>
                  <input type="date" value={newLeave.endDate} onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Reason</label>
                  <textarea value={newLeave.reason} onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none h-16 dark:text-white" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Submit Request
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Restock Intake */}
        {showRestockModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-slate-900 p-6 rounded-xl max-w-md w-full shadow-2xl border border-slate-200 dark:border-slate-800 text-xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-800 pb-2">
                <span className="font-bold text-sm">Purchase Intake (ACID Transaction)</span>
                <button onClick={() => setShowRestockModal(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded dark:text-white"><X size={14} /></button>
              </div>
              <form onSubmit={handleRestockIntake} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">Select Product SKU</label>
                  <select value={restockDetails.productId} onChange={(e) => setRestockDetails({ ...restockDetails, productId: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required>
                    <option value="">-- Select Product --</option>
                    {products.filter(p => user?.role === 'Admin' ? (inventoryManagerId ? p.managerId === inventoryManagerId : false) : true).map(p => (
                      <option key={p._id} value={p._id}>{p.name} (SKU: {p.sku} | Cost: ${p.costPrice})</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Intake Quantity</label>
                    <input type="number" value={restockDetails.quantityChange} onChange={(e) => setRestockDetails({ ...restockDetails, quantityChange: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required />
                  </div>
                  <div>
                    <label className="block font-semibold mb-1">Supplier Profile</label>
                    <select value={restockDetails.supplierId} onChange={(e) => setRestockDetails({ ...restockDetails, supplierId: e.target.value })} className="w-full p-2 bg-slate-100 dark:bg-slate-900 border-none rounded focus:outline-none dark:text-white" required>
                      <option value="">-- Select Supplier --</option>
                      {suppliers.filter(s => user?.role === 'Admin' ? (inventoryManagerId ? s.managerId === inventoryManagerId : false) : true).map(s => (
                        <option key={s._id} value={s._id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-lg text-xs mt-4">
                  Commit Purchase (ACID Session)
                </button>
              </form>
            </div>
          </div>
        )}



      </div>
    </ThemeContext.Provider>
  );
}

export default App;
