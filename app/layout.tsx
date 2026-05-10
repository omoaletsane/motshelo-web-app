import './globals.css';
import { Header } from '@/components/layout/header';
import { Navbar } from '@/components/layout/navbar';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Header />
        <Navbar />

        <main className="p-6">
          {children}
        </main>
      </body>
    </html>
  );
}