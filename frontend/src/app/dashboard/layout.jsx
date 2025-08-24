"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SidebarProvider } from "@/components/ui/sidebar";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  ChevronLeft,
  ChevronRight,
  LogOut,
  ShoppingBag,
  Users,
  Package,
  List,
  Store,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import LogoutForm from "@/app/components/LogoutForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
export default function DashboardLayout({ children }) {

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const router = useRouter();

  const navItems = [
    { name: "Users", href: "/dashboard/users", icon: Users },
    { name: "Orders", href: "/dashboard/orders", icon: Package },
    { name: "Categories", href: "/dashboard/categories", icon: List },
    { name: "Products", href: "/dashboard/products", icon: Store },
  ];

  return (
   
    <SidebarProvider>
      <div className="flex h-screen w-screen overflow-hidden">
      <Sidebar className={`border-r transition-all duration-300 ${
            isCollapsed ? 'w-[60px]' : 'w-[240px]'
          }`}
        >
        <SidebarHeader className="flex items-center gap-2 p-4">
          <ShoppingBag className="h-6 w-6" />
          {!isCollapsed && <span className="text-xl font-bold">ecom</span>}
        </SidebarHeader>
        <SidebarContent>
          <ScrollArea className="h-[calc(100vh-8rem)]">
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton asChild>
                    <Link href={item.href}>
                      <item.icon className="h-5 w-5" />
                      {!isCollapsed && <span>{item.name}</span>}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </ScrollArea>
        </SidebarContent>
        <SidebarFooter className="p-4">
          <Button variant="outline" className="w-full mb-2" asChild>
            <Link href="/">
              <Store className="h-5 w-5 mr-2" />
              {!isCollapsed && "Go to Website"}
            </Link>
          </Button>
          <Button  className="w-full bg-red-500">
            <LogOut className="h-5 w-5 mr-2" />
            {!isCollapsed && "Logout"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute top-4 right-2"
          >
            {isCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </SidebarFooter>
      </Sidebar>
      <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
      <Dialog open={showLogoutDialog} onOpenChange={setShowLogoutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Logout</DialogTitle>
          </DialogHeader>
          <LogoutForm
            onSuccess={() => setShowLogoutDialog(false)}
            onCancel={() => setShowLogoutDialog(false)}
          />
        </DialogContent>
      </Dialog>
    </SidebarProvider>
    
  );
}
