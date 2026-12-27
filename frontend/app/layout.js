import "./globals.css";
import AppShell from "./components/AppShell";

export const metadata = {
  title: "BhashaBuddy Voice Lab",
  description: "Your AI-powered English speaking and learning studio.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
