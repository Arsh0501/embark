import EmployeeSidebar from "../components/EmployeeSidebar";
import EmployeeNavbar from "../components/EmployeeNavbar";

function EmployeeLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden app-surface">

      <EmployeeSidebar />

      <div className="flex-1 flex flex-col overflow-hidden min-w-0">

        <EmployeeNavbar />

        <main className="flex-1 min-h-0 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}

export default EmployeeLayout;