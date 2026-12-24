import { Logout } from "@/api/auth/logout";
import useAuthStore from "@/store/useAuthStore";
import useCartStore from "@/store/useCartStore";
import { useState } from "react";

/** Signs out of this phone and of the server, and empties the cart. */
export default function useSignOut() {
  const logout = useAuthStore((state) => state.logout);
  const clearCart = useCartStore((state) => state.clearCart);
  const [isSigningOut, setSigningOut] = useState(false);

  const signOut = async () => {
    setSigningOut(true);
    const { refreshToken } = useAuthStore.getState();
    // Not awaited: a bad connection must not keep anybody in
    if (refreshToken) void Logout(refreshToken);
    await logout();
    clearCart();
    setSigningOut(false);
  };

  return { signOut, isSigningOut };
}
