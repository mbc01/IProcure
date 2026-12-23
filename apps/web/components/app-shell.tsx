import Link from "next/link";
import { AuthenticationControls } from "./auth-controls";

export function AppShell({ children }: { children: React.ReactNode }) {
  return <div className="shell"><aside className="side"><div className="brand">IProcure</div><div className="tag">Transparency by Design.</div><nav className="nav" aria-label="Primary navigation"><Link href="/">Overview</Link><Link href="/organisations">Organisation</Link><Link href="/suppliers">Suppliers</Link><Link href="/marketplace">Marketplace</Link><Link href="/supplier-reviews">Verification</Link><Link href="/settings">Settings</Link></nav><AuthenticationControls /></aside><main className="main">{children}</main></div>;
}
