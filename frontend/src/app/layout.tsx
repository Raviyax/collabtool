import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
    title: "Auth App",
    description: "Modern authentication UI with Next.js + Tailwind",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white">
                {children}
            </body>
        </html>
    );
}
