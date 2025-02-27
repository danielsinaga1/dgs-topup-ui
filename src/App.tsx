
import './App.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import './index.css'

import HomePage from './component/HomePage'
import GameDetail from './component/GameDetail';
import React, { Suspense } from 'react';

import AuthLayout from './layout/AuthLayout';
import MainLayout from './layout/MainLayout';
import Login from './pages/Login';
import LoadingSpinner from './component/Admin/UI/loadingSpinner/LoadingSpinner';



// Lazy loading Components
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
// const Customers = React.lazy(() => import("./pages/Customers"));
// const CustomerEdit = React.lazy(() => import("./pages/CustomerEdit"));
// const Products = React.lazy(() => import("./pages/Products"));
// const ProductEdit = React.lazy(() => import("./pages/ProductEdit"));
// const NotFound = React.lazy(() => import("./pages/NotFound"));
// const BlankPage = React.lazy(() => import("./pages/BlankPage"));
// const Login = React.lazy(() => import("./pages/Login"));


function App() {
  return (
    <BrowserRouter>
        <Suspense fallback={<LoadingSpinner />}>
      <Routes>
      
        {/* Public Routes */}
        <Route index element={<HomePage />} />
          <Route path="/game-detail/:id" element={<GameDetail />} />
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
         
          <Route element={<AuthLayout />}>
          <Route path="/admin" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
          
          </Route>
        </Route>




            {/* <Route path='/customers' element={<Customers />} />
              <Route path="/customers/:customerId" element={<CustomerEdit />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/:productId" element={<ProductEdit />} /> */}
      
           
              
   
      {/* <Route path="/dashboard" element={<MainLayout/>}>
      <Route index element={<Dashboard />} />
               <Route path="/customers" element={<Customers />} />
               <Route path="/customers/:customerId" element={<CustomerEdit />} />
               <Route path="/products" element={<Products />} />
               <Route path="/products/:productId" element={<ProductEdit />} />
      </Route> */}
          
            
      </Routes>
      </Suspense>
  </BrowserRouter>
  );
}

export default App
