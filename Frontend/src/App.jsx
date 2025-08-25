import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";

import Home from "./pages/Homepage";
import AuthPages from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import TransactionPage from "./pages/Transaction";
import BudgetPage from "./pages/Budget";
import DocumentsPage from "./pages/Document";
import ProfilePage from "./pages/Profile";

function App() {
  return (
   <Routes>
  <Route path="/" element={<Home />} />
  <Route path="/register" element={<AuthPages />} />
  
  <Route path="/dashboard" element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  } />
  
  <Route path="/transactions" element={
    <ProtectedRoute>
      <TransactionPage />
    </ProtectedRoute>
  } />
  
  <Route path="/budgets" element={
    <ProtectedRoute>
      <BudgetPage />
    </ProtectedRoute>
  } />
  
  <Route path="/documents" element={
    <ProtectedRoute>
      <DocumentsPage />
    </ProtectedRoute>
  } />
  
  <Route path="/profile" element={
    <ProtectedRoute>
      <ProfilePage />
    </ProtectedRoute>
  } />
</Routes>
  );
}

export default App;
