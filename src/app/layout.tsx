import "@fontsource-variable/nunito";
import "./globals.css";
export const metadata = {
  title: "Глюми — играй и узнавай",
  description: "Игровая и личный дневник при диабете 1 типа",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
