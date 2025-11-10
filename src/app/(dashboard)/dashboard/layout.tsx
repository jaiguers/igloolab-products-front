"use client";

import { ReactNode } from "react";
import Sidebar from "@/components/layout/Sidebar";
import useAuthGuard from "@/hooks/useAuthGuard";

interface DashboardLayoutProps {
  children: ReactNode;
}

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  useAuthGuard();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar />
      <div className="flex-1 px-10 py-8">{children}</div>
    </div>
  );
};

export default DashboardLayout;

