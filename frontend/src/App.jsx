import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./AuthContext";
import { UserProvider } from "./UserContext";
import PrivateRoute from "./ProtectedRoute";
import Navbar from "./components/Navbar";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ConnectNotion from "./components/ConnectNotion";
import IntegrationPage from "./components/IntegrationPage";

function App() {
  return (
    <AuthProvider>
      <UserProvider>
        <Router>
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/"
              element={
                <PrivateRoute>
                  <ConnectNotion />
                </PrivateRoute>
              }
            />
            <Route
              path="/integration"
              element={
                <PrivateRoute>
                  <IntegrationPage />
                </PrivateRoute>
              }
            />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </Router>
      </UserProvider>
    </AuthProvider>
  );
}

export default App;