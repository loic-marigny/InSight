import { Outlet } from "react-router-dom";
import { AppSidebar } from "@/components/AppSidebar";

export function AppLayout() {
  return (
    <div className="relative flex min-h-screen w-full overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 bg-app-gradient" />
      <div className="pointer-events-none absolute left-[18%] top-[-8rem] h-72 w-72 rounded-full bg-primary/12 blur-3xl" />
      <div className="pointer-events-none absolute bottom-[-10rem] right-[8%] h-80 w-80 rounded-full bg-chart-4/10 blur-3xl" />
      <AppSidebar />
      <main className="relative z-10 flex-1 overflow-hidden pt-[61px] md:pt-0">
        <Outlet />
      </main>
    </div>
  );
}
