import "./globals.css";
import { cn } from "@/lib/utils";
import QueryProvider from "@/providers/query-provider";
import { AuthProvider } from "@/providers/auth-provider";
import { Toaster } from "@/components/ui/sonner";

export const metadata = {
  title: "Ovanoa Admin",
  description: "Manage shops, products, banners, and users on Ovanoa.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={cn("antialiased bg-[#EDEEF1] font-sans")}>
        <QueryProvider>
          <AuthProvider>
            {children}
            <Toaster richColors={true} position="bottom-right" />
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
