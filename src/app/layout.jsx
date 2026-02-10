import "./globals.css";
import Provider from "./Provider";
import AuthProvider from "../components/AuthProvider";
import LayoutContent from "../components/LayoutContent";

export const metadata = {
  title: 'Koushlendra Kumar Singh',
  description: 'Official portfolio of Professor at NIT Jamshedpur. Explore research publications, teaching experience, student supervision, and academic contributions in computer science.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="dark">
      <AuthProvider>
        <Provider>
          <LayoutContent>{children}</LayoutContent>
        </Provider>
      </AuthProvider>
    </html>
  );
}

