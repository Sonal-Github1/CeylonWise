import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import UserDashboard from "./UserDashboard";

export const runtime = "nodejs";

export default async function UserDashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/auth");
  }

  return (
    <UserDashboard
      user={{
        name: user.name,
        email: user.email,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}
