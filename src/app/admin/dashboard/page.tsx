import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/nextauth";

export default async function AdminDashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.role || session.user.role !== "admin") {
    redirect("/login");
  }

  return (
    <div className="min-h-dvh p-6 bg-zinc-50">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-2xl font-semibold">Hireflow</h1>
        <p className="text-zinc-600 mt-2">Admin Dashboard</p>
      </div>
    </div>
  );
}

