import "./style.css";
export const metadata = {
  title:
    "HUMANITY 2046 · Musée des réussites de l’humanité · The Museum of Human Achievement",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
