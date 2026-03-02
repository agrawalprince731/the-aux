"use client";

import { Sidebar, BottomNav, FAB, TopBar } from "./Navigation";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg-primary relative">
      <Sidebar />
      <BottomNav />
      <FAB />
      <main className="md:ml-64 pb-24 md:pb-8">
        {children}
      </main>
    </div>
  );
}
