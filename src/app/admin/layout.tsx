// Admin layout — access already secured by src/middleware.ts (HTTP Basic Auth)
// No client-side ID checks needed here.
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
