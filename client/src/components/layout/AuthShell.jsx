const AuthShell = ({ eyebrow, title, subtitle, children, footer }) => {
  return (
    <div className="min-h-screen bg-[var(--bg)] fade-in">
      <div className="page-wrap">
        <header className="flex items-center justify-between border-b border-[var(--line)] pb-6">
          <div>
            <p className="eyebrow">FYP Intelligence Platform</p>
            <h1 className="text-3xl sm:text-4xl">
              Project Supervision Management
            </h1>
          </div>
        </header>

        <div className="grid gap-12 pt-12 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="space-y-8">
            <div>
              <p className="eyebrow">{eyebrow}</p>
              <h2 className="text-4xl leading-tight sm:text-5xl">{title}</h2>
              <p className="mt-6 max-w-2xl text-lg">{subtitle}</p>
            </div>

            <div className="soft-panel grid gap-6 py-8 sm:grid-cols-3">
              <div className="space-y-2">
                <p className="eyebrow">Students</p>
                <p>Submit proposals and track progress with clarity.</p>
              </div>
              <div className="space-y-2">
                <p className="eyebrow">Supervisors</p>
                <p>Review assigned work and provide structured feedback.</p>
              </div>
              <div className="space-y-2">
                <p className="eyebrow">Admins</p>
                <p>Manage users, allocations, and activity records.</p>
              </div>
            </div>
          </section>

          <main className="surface p-8">
            {children}
            {footer && (
              <div className="mt-10 border-t border-[var(--line)] pt-6 text-sm">
                {footer}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default AuthShell;
