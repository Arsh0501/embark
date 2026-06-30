import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";

function AdminLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden app-surface">

      {/* SIDEBAR */}
      <Sidebar />

      {/* MAIN CONTENT */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0 lg:ml-0">

        {/* NAVBAR */}
        <Navbar />

        {/* PAGE CONTENT — scrolls internally; min-h-0 lets it shrink so overflow works */}
        <main className="flex-1 min-h-0 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}

export default AdminLayout;