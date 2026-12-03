import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { isAdminSession } from "@/lib/auth/guard";
import { adminConfigured } from "@/lib/auth/session";

export default async function LoginPage() {
  if (await isAdminSession()) redirect("/admin/");
  return <LoginForm configured={adminConfigured()} />;
}
