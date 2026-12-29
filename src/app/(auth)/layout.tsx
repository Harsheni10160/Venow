import type { ReactNode } from "react";
import { AuthTunnelBackground } from "@/components/auth/AuthTunnelBackground";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      <AuthTunnelBackground />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
