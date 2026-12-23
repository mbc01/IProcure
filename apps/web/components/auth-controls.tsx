"use client";

import { signIn, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";

export function AuthenticationControls() {
  const router = useRouter();

  return <div className="auth-controls">
    <button type="button" onClick={() => signIn("keycloak", { callbackUrl: "/" })}>Sign in</button>
    <button type="button" onClick={async () => {
      await signOut({ redirect: false });
      router.push("/api/auth/keycloak-logout");
    }}>Sign out</button>
  </div>;
}
