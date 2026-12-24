import { useCallback } from "react";

import { useIsAuthenticated } from "@/store/useAuthStore";
import useAppRouter from "./useAppRouter";

/** Gate for signed-in actions: `requireAuth()` is true to go on, or sends the visitor to sign in. */
export default function useRequireAuth() {
  const isAuthed = useIsAuthenticated();
  const { navigate } = useAppRouter();

  const requireAuth = useCallback((): boolean => {
    if (!isAuthed) navigate("/(auth)");
    return isAuthed;
  }, [isAuthed, navigate]);

  return { isAuthed, requireAuth };
}
