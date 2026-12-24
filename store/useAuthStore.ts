import * as SecureStore from "expo-secure-store";
import { create } from "zustand";

import type { SellerType } from "@/types/enums";
import type { Seller } from "@/types/user";
import { getBusinessProfile, getPersonProfile, getSellerName, isPersonProfile } from "@/utils/seller";

interface AuthState {
  seller: Seller | null;
  token: string | null;
  refreshToken: string | null;
  isHydrated: boolean;
  /** Whether this phone asks for the fingerprint or face to open the app. */
  appLockEnabled: boolean;
  isLocked: boolean;

  setSession: (token: string, seller: Seller, refreshToken?: string) => Promise<void>;
  /** After a renewal: the new access token and, when given, the rotated refresh token. */
  updateToken: (token: string, refreshToken?: string) => Promise<void>;
  refreshSeller: (seller: Seller) => Promise<void>;
  updateProfileImage: (imageUrl: string) => Promise<void>;
  updateCoverImage: (imageUrl: string) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
  setAppLock: (enabled: boolean) => Promise<void>;
  /** Does nothing when the lock is off or nobody is signed in. */
  lock: () => void;
  unlock: () => void;
}

const TOKEN_KEY = "auth_token";
const REFRESH_TOKEN_KEY = "auth_refresh_token";
const SELLER_KEY = "auth_seller";
const APP_LOCK_KEY = "app_lock";

const useAuthStore = create<AuthState>()((set) => ({
  seller: null,
  token: null,
  refreshToken: null,
  isHydrated: false,
  appLockEnabled: false,
  isLocked: false,

  setSession: async (token: string, seller: Seller, refreshToken?: string) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    await SecureStore.setItemAsync(SELLER_KEY, JSON.stringify(seller));
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
    set({ token, seller, ...(refreshToken ? { refreshToken } : {}) });
  },

  updateToken: async (token: string, refreshToken?: string) => {
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
    }
    set({ token, ...(refreshToken ? { refreshToken } : {}) });
  },

  refreshSeller: async (seller: Seller) => {
    await SecureStore.setItemAsync(SELLER_KEY, JSON.stringify(seller));
    set({ seller });
  },

  updateProfileImage: (imageUrl) =>
    patchProfile((p) => (isPersonProfile(p) ? { ...p, profileImage: imageUrl } : { ...p, logo: imageUrl })),

  updateCoverImage: (coverImage) => patchProfile((p) => ({ ...p, coverImage })),

  logout: async () => {
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(SELLER_KEY);
    set({
      seller: null,
      token: null,
      refreshToken: null,
      isLocked: false,
    });
  },

  hydrate: async () => {
    try {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      const sellerJson = await SecureStore.getItemAsync(SELLER_KEY);
      const appLockEnabled = (await SecureStore.getItemAsync(APP_LOCK_KEY)) === "true";

      if (token && sellerJson) {
        const seller = JSON.parse(sellerJson) as Seller;
        set({
          seller,
          token,
          refreshToken,
          isHydrated: true,
          appLockEnabled,
          isLocked: appLockEnabled,
        });
      } else {
        set({ isHydrated: true, appLockEnabled });
      }
    } catch {
      set({ isHydrated: true });
    }
  },

  setAppLock: async (enabled: boolean) => {
    await SecureStore.setItemAsync(APP_LOCK_KEY, enabled ? "true" : "false");
    set({ appLockEnabled: enabled });
  },

  lock: () => set(({ appLockEnabled, seller }) => ({ isLocked: appLockEnabled && seller !== null })),

  unlock: () => set({ isLocked: false }),
}));

/** Applies a change to the signed-in profile, in memory and on the device. */
async function patchProfile(patch: (profile: Seller["profile"]) => Seller["profile"]): Promise<void> {
  const { seller } = useAuthStore.getState();
  if (!seller?.profile) return;
  const updated = { ...seller, profile: patch(seller.profile) };
  useAuthStore.setState({ seller: updated });
  await SecureStore.setItemAsync(SELLER_KEY, JSON.stringify(updated));
}

// Selectors for the signed-in seller; for any other one, use `useProfileData`.
export const useIsAuthenticated = () => useAuthStore((s) => s.seller !== null && s.token !== null);

export const useSeller = () => useAuthStore((s) => s.seller);

export const useCurrentSellerId = () => useAuthStore((s) => s.seller?.id ?? null);

export const useHasSellerType = (...types: SellerType[]) =>
  useAuthStore((s) => s.seller !== null && types.includes(s.seller.sellerType));

export const usePersonProfile = () => useAuthStore((s) => getPersonProfile(s.seller));

export const useBusinessProfile = () => useAuthStore((s) => getBusinessProfile(s.seller));

export const useDisplayName = () => useAuthStore((s) => getSellerName(s.seller, s.seller?.email));

export default useAuthStore;
