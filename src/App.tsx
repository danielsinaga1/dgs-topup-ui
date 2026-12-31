import React, { Suspense, useLayoutEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';

import HomePage from './component/HomePage';
import StoreLayout from './layout/StoreLayout';
import GameDetail from './component/GameDetail';
import MainLayout from './layout/MainLayout';
import AuthLayout from './layout/AuthLayout';
import NominalOptions from './component/Admin/nominal-options/NominalOptions';
import NominalOptionEdit from './component/Admin/nominal-options/NominalOptionEdit';

// Lazy-loaded routes
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const UserProfile = React.lazy(() => import('./pages/UserProfile'));
const Customers = React.lazy(() => import('./component/Admin/customers/Customers'));
const CustomerEdit = React.lazy(() => import('./component/Admin/customers/CustomerEdit'));
const Games = React.lazy(() => import('./component/Admin/products/Products'));
const GameEdit = React.lazy(() => import('./component/Admin/products/ProductEdit'));
const NotFound = React.lazy(() => import('./pages/NotFound'));
const Orders = React.lazy(() => import('./component/Admin/orders/Orders'));
const Analytics = React.lazy(() => import('./component/Admin/analytics/Analytics'));
const Discount = React.lazy(() => import('./component/Admin/discount/Discount'));
const Inventory = React.lazy(() => import('./component/Admin/inventory/Inventory'));
const PaymentMethods = React.lazy(() => import('./component/Admin/paymentMethods/PaymentMethods'));
const Banners = React.lazy(() => import('./component/Admin/banners/Banners'));
const Reports = React.lazy(() => import('./component/Admin/reports/Reports'));
const Notifications = React.lazy(() => import('./component/Admin/notifications/Notifications'));
const Settings = React.lazy(() => import('./component/Admin/settings/Settings'));
const Login = React.lazy(() => import('./pages/Login'));
const CheckTransaction = React.lazy(() => import('./pages/CheckTransaction'));
const Calculator = React.lazy(() => import('./pages/Calculator'));
const RbacRoles = React.lazy(() => import('./component/Admin/rbac/Roles'));
const RbacPermissions = React.lazy(() => import('./component/Admin/rbac/Permissions'));
const RbacRolePermissionMatrix = React.lazy(() => import('./component/Admin/rbac/RolePermissionMatrix'));

// Keep the HTML splash visible through the first React render and lazy route loads.
function RouteReady() {
  useLayoutEffect(() => {
    const splash = document.getElementById('dgs-splash');
    const root = document.getElementById('root');
    if (!splash || !root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const delay = reducedMotion ? 0 : Math.max(0, 850 - performance.now());
    const reveal = () => {
      splash.classList.add('dgs-ready');
      splash.setAttribute('aria-hidden', 'true');
      root.inert = false;
    };
    const timer = delay ? window.setTimeout(reveal, delay) : undefined;
    if (!delay) reveal();

    return () => {
      window.clearTimeout(timer);
      splash.classList.remove('dgs-ready');
      splash.removeAttribute('aria-hidden');
      root.inert = true;
    };
  }, []);

  return null;
}

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <RouteReady />
        <Routes>
          {/* Public Routes */}
          <Route element={<StoreLayout />}>
            <Route index element={<HomePage />} />
            <Route path="/game-detail/:id" element={<GameDetail />} />
            <Route path="/games" element={<CheckTransaction />} />
            <Route path="/about" element={<Calculator />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/login" element={<Login />} />

          {/* Protected Admin Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/admin" element={<MainLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="profile" element={<UserProfile />} />
              <Route path="customers" element={<Customers />} />
              <Route path="customers/:customerId" element={<CustomerEdit />} />
              <Route path="products" element={<Games />} />
              <Route path="products/:gameId" element={<GameEdit />} />
              <Route path="products/nominal-options" element={<NominalOptions />} />
              <Route path="products/nominal-options/:nominalId" element={<NominalOptionEdit />} />
              <Route path="orders" element={<Orders />} />
              <Route path="analytics" element={<Analytics />} />
              <Route path="discount" element={<Discount />} />
              <Route path="inventory" element={<Inventory />} />
              <Route path="payment-methods" element={<PaymentMethods />} />
              <Route path="banners" element={<Banners />} />
              <Route path="reports" element={<Reports />} />
              <Route path="notifications" element={<Notifications />} />
              <Route path="settings" element={<Settings />} />
              {/* RBAC */}
              <Route path="rbac/roles" element={<RbacRoles />} />
              <Route path="rbac/permissions" element={<RbacPermissions />} />
              <Route path="rbac/roles/:roleId/permissions" element={<RbacRolePermissionMatrix />} />
            </Route>
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
