import AppRoutes from "./routes/AppRoutes";

import { SidebarProvider } from "./context/SidebarContext";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

import { Toaster } from "react-hot-toast";

function App() {
  return (
    <ThemeProvider>

      <AuthProvider>

        <SidebarProvider>

          <div className="w-full min-h-screen">

            {/* ROUTES */}
            <AppRoutes />

            {/* TOASTS */}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  borderRadius: "18px",
                  padding: "16px",
                  fontSize: "14px",
                },
              }}
            />

          </div>

        </SidebarProvider>

      </AuthProvider>

    </ThemeProvider>
  );
}

export default App;