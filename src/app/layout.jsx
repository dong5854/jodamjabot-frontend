import localFont from "next/font/local";
import "@/app/globals.css";
import { Header } from "@/components/Header";
import { UserProvider } from "@/context/UserContext";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata = {
  title: "JODAMI",
  description: "조직문화 어시스턴트",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        suppressHydrationWarning
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <UserProvider>
          <Header />
          <div className="pt-12 min-h-screen flex flex-col">
            {children}
          </div>
        </UserProvider>
      </body>
    </html>
  );
}
