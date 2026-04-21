"use client";

import type { Session } from "next-auth";
import { SessionProvider } from "next-auth/react";
import { useEffect, useRef, type ReactNode } from "react";
import { useAuthUserStore, type AuthUser } from "@/lib/stores/auth-user-store";

export function Providers({
  children,
  session,
  initialUser,
}: {
  children: ReactNode;
  /** 由服务端 `auth()` 传入，避免客户端首屏对 `/api/auth/session` 连打两次（BroadcastChannel 自触发） */
  session: Session | null;
  initialUser: AuthUser | null;
}) {
  const initializedRef = useRef(false);
  const setUser = useAuthUserStore((state) => state.setUser);
  const clearUser = useAuthUserStore((state) => state.clearUser);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      if (initialUser) {
        setUser(initialUser);
      } else {
        clearUser();
      }
      return;
    }

    if (session?.user) {
      setUser({
        name: session.user.name,
        email: session.user.email,
        image: session.user.image,
      });
      return;
    }

    clearUser();
  }, [clearUser, initialUser, session?.user, setUser]);

  return (
    <SessionProvider
      session={session}
      refetchOnWindowFocus={false}
      refetchWhenOffline={false}
    >
      {children}
    </SessionProvider>
  );
}
