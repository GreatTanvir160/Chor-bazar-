import { requireAdmin } from "@/lib/auth/session";
import CustomersClient from "./CustomersClient";

export default async function AdminCustomersPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white">Registered Users</h1>
        <p className="text-xs text-slate-400 mt-1">
          Complete account directory, roles, and verification states.
        </p>
      </div>

      <CustomersClient />
    </div>
  );
}
