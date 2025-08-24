

"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DashboardHome() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-24">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="text-4xl font-bold text-center">
            Welcome to Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-gray-600">
            Manage your e-commerce platform efficiently. Use the sidebar to navigate to Users, Orders, Categories, or Products.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}