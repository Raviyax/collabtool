import "./globals.css";
import Link from "next/link";

export const metadata = {
  title: "Team Collaboration App",
  description: "Frontend with Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="flex flex-col min-h-screen">
        {/* Header */}
        <header className="bg-blue-600 text-white p-4 shadow-md">
          <nav className="container mx-auto flex justify-between items-center">
            <h1 className="text-xl font-bold">Team Collaboration </h1>
            <div className="space-x-4">
              <Link href="/">Home</Link>
              <Link href="/login">Login</Link>
              <Link href="/signup">Sign Up</Link>
            </div>
          </nav>
        </header>

        {/* Page content */}
        <main className="flex-grow container mx-auto p-6">{children}</main>

        {/* Footer */}
        <footer className="bg-gray-800 text-white text-center p-4">
          <p>© {new Date().getFullYear()} Team Collaboration. All rights reserved.</p>
        </footer>
      </body>
    </html>
  );
}