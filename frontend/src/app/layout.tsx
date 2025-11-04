import "./globals.css";
import { ReactNode } from "react";

export const metadata = {
    title: "Collab Tool",
    description: "Modern Team Collaboration Tool",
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
