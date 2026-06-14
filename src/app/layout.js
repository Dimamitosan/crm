import "./globals.css";

export const metadata = {
  title: "Small Business Platform",
  description: "Дипломный проект",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
