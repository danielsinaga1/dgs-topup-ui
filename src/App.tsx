
import { BrowserRouter, Route, Routes } from 'react-router-dom'

import HomePage from './component/HomePage'
import GameDetail from './component/GameDetail';
import React, { Suspense } from 'react';

import MainLayout from './layout/MainLayout';

import LoadingSpinner from './component/Admin/UI/loadingSpinner/LoadingSpinner';  
import AuthLayout from './layout/AuthLayout';
import NominalOptions from './component/Admin/nominal-options/NominalOptions';
import NominalOptionEdit from './component/Admin/nominal-options/NominalOptionEdit';




// Lazy loading Components
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
const Customers = React.lazy(() => import("./component/Admin/customers/Customers"));
const CustomerEdit = React.lazy(() => import("./component/Admin/customers/CustomerEdit"));
// const Products = React.lazy(() => import("./component/Admin/products/Products"));   
// const ProductEdit = React.lazy(() => import("./component/Admin/products/ProductEdit"));
const Games = React.lazy(() => import("./component/Admin/products/Products"));   
const GameEdit = React.lazy(() => import("./component/Admin/products/ProductEdit"));
const NotFound = React.lazy(() => import("./pages/NotFound"));
const BlankPage = React.lazy(() => import("./pages/BlankPage"));
const Login = React.lazy(() => import("./pages/Login"));


function App() {
  return (
    <BrowserRouter>
        <Suspense fallback={<LoadingSpinner />}>
      <Routes>
      
        {/* Public Routes */}
        <Route index element={<HomePage />} />
          <Route path="/game-detail/:id" element={<GameDetail />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<NotFound />} />
          {/* Protected Routes */}
{/*          
          <Route element={<AuthLayout />}>
          <Route path="/admin" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
          
          </Route>
        </Route> */}


<Route element={<AuthLayout />}>
          <Route path="/admin" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path= "customers" element={<Customers />} />
              <Route path="customers/:customerId" element={<CustomerEdit />} />
              {/* <Route path="products" element={<Products />} />
              <Route path="products/:productId" element={<ProductEdit />} />  */}
              <Route path="products" element={<Games />} />
              <Route path="products/:gameId" element={<GameEdit />} /> 
              <Route path="products/nominal-options" element={<NominalOptions />} /> 
              <Route path="products/nominal-options/:nominalId" element={<NominalOptionEdit />} /> 
              <Route path="orders" element={<BlankPage />} />
              <Route path="analytics" element={<BlankPage />} />
              <Route path="discount" element={<BlankPage />} />
              <Route path="inventory" element={<BlankPage />} />
          </Route>
          </Route>
        


            
           
              
   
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
