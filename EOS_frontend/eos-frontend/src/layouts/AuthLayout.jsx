function AuthLayout({ children }) {
  return (
    <div className="relative min-h-screen app-surface flex items-center justify-center p-6 overflow-hidden">

      {/* Soft Pantone glow accents */}
      <div className="pointer-events-none absolute -top-32 -left-32 w-96 h-96 rounded-full bg-brand/10 blur-3xl"></div>
      <div className="pointer-events-none absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-accent/10 blur-3xl"></div>

      <div className="relative z-10 w-full flex items-center justify-center">
        {children}
      </div>

    </div>
  );
}

export default AuthLayout;
