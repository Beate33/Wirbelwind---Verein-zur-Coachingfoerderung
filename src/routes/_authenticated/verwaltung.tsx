import { createFileRoute, Outlet } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/verwaltung")({
  staticData: { sitemap: false },
  ssr: false,
  beforeLoad: async ({ context }) => {
    const user = (context as unknown as { user: { id: string; email?: string } }).user;
    const { data: istVorstand } = await (supabase.rpc as any)("has_role", {
      _user_id: user.id,
      _role: "vorstand",
    });
    return { userId: user.id, email: user.email ?? "", istVorstand: istVorstand === true };
  },
  component: () => <Outlet />,
});
