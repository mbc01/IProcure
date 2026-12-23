import { getServerSession } from "next-auth/next";
import { redirect } from "next/navigation";
import { authOptions } from "../../lib/auth";
import { safeReturnPath } from "../../lib/auth-policy";

export default async function Settings() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    const callbackUrl = encodeURIComponent(safeReturnPath("/settings"));
    redirect(`/api/auth/signin/keycloak?callbackUrl=${callbackUrl}`);
  }

  return <><div className="eyebrow">Platform settings</div><h1 className="title">Settings</h1><section className="panel"><p>This placeholder is available only to an authenticated IProcure session.</p></section></>;
}
