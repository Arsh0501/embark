import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function OAuth2Callback() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { login } = useAuth();

  useEffect(() => {
    const token = params.get("token");
    if (token) {
      localStorage.setItem("token", token);
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        const role = payload.role || payload.authorities?.[0] || "EMPLOYEE";
        login({ name: payload.sub, role });
        navigate(role === "ADMIN" ? "/admin/dashboard" : "/employee/dashboard");
      } catch {
        navigate("/");
      }
    } else {
      navigate("/");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <p className="text-lg text-muted">Completing sign in...</p>
    </div>
  );
}

export default OAuth2Callback;
