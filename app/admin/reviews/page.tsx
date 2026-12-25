import { requireAdmin } from "@/lib/auth/session";
import ReviewsClient from "./ReviewsClient";

export default async function AdminReviewsPage() {
  await requireAdmin();

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Customer Reviews</h1>
        <p className="text-xs text-slate-400 mt-1">
          Monitor product ratings, Trustpilot feedback, and verified customer testimonials.
        </p>
      </div>

      <ReviewsClient />
    </div>
  );
}
