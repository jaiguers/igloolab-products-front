"use client";

const DashboardPage = () => {
  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-3xl font-semibold text-slate-900">Dashboard</h2>
        <p className="mt-2 text-sm text-slate-500">
          Overview of your product management workspace.
        </p>
      </header>
      <section className="grid gap-6 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">Active session</h3>
          <p className="mt-2 text-sm text-slate-500">
            Your session is active. Navigate the sidebar to manage products.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">Product catalogue</h3>
          <p className="mt-2 text-sm text-slate-500">
            Review the product list, update pricing or descriptions, and remove outdated items.
          </p>
        </article>
        <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-800">Create new products</h3>
          <p className="mt-2 text-sm text-slate-500">
            Use the create button within the products section to add new catalog entries effortlessly.
          </p>
        </article>
      </section>
    </div>
  );
};

export default DashboardPage;

