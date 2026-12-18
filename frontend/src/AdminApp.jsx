import { Routes, Route, Navigate } from "react-router-dom";
import AdminRoute from "./components/auth/AdminRoute.jsx";
import AdminLogin from "./pages/admin/AdminLogin.jsx";
import AdminLayout from "./pages/admin/AdminLayout.jsx";
import AdminDashboard from "./pages/admin/Dashboard.jsx";
import AdminOrders from "./pages/admin/Orders.jsx";
import AdminOrderDetail from "./pages/admin/OrderDetail.jsx";
import AdminProducts from "./pages/admin/Products.jsx";
import AdminCategories from "./pages/admin/Categories.jsx";
import AdminCustomers from "./pages/admin/Customers.jsx";
import AdminCustomerDetail from "./pages/admin/CustomerDetail.jsx";
import AdminCoupons from "./pages/admin/Coupons.jsx";
import AdminReviews from "./pages/admin/Reviews.jsx";
import AdminEnquiries from "./pages/admin/Enquiries.jsx";
import AdminSecurity from "./pages/admin/Security.jsx";
import AdminDelivery from "./pages/admin/Delivery.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";

/**
 * The admin panel as its own app, served from admin.<domain> (built with
 * `npm run build:admin`). Routes sit at the domain root: /dashboard, /orders…
 * None of the store's pages, header or footer are bundled into it.
 */
export default function AdminApp() {
  return (
    <Routes>
      <Route path="/login" element={<AdminLogin />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<AdminRoute />}>
        <Route element={<AdminLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="orders/:id" element={<AdminOrderDetail />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="customers/:id" element={<AdminCustomerDetail />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="enquiries" element={<AdminEnquiries />} />
          <Route path="security" element={<AdminSecurity />} />
          <Route path="delivery" element={<AdminDelivery />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
