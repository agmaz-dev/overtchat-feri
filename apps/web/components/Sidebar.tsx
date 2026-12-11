import { AccountMenu } from "@/components/AccountMenu";
import { LocalMemoryMeter } from "@/components/feri/LocalMemoryMeter";
import { SidebarClient } from "@/components/SidebarClient";
import { desktopBridge } from "@/lib/desktop";
import { cn } from "@/lib/utils";

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r bg-sidebar text-sidebar-foreground">
      <SidebarClient isAdmin={isAdmin} />
      <LocalMemoryMeter isAdmin={isAdmin} />
      <div className={cn("border-t border-sidebar-border", desktopBridge()?.localMode ? "py-0 pl-1 pr-2" : "p-2")}>
        <AccountMenu />
      </div>
    </aside>
  );
}
