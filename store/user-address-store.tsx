import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface IUserAddress {
  state: string;
  city: string;
  country: string;
  zipCode: string;
  address: string;
  phoneNumber: string;
  firstname: string;
  lastname: string;
  email: string;
}

interface UserAddressStore {
  userAddress: IUserAddress[] | [];
  defaultAddress: IUserAddress | null;
  setDefaultAddress: (address: IUserAddress) => void;
  addAddress: (address: IUserAddress) => void;
  removeAddress: (address: IUserAddress) => void;
  updateAddress: (address: Partial<IUserAddress>) => void;
  setUserAddress: (address: IUserAddress[]) => void;
  clearUserAddress: () => void;
  hasHydrated: boolean;
  setHasHydrated: (hydrated: boolean) => void;
}

// Zustand store with sessionStorage persistence
export const useUserAddressStore = create<UserAddressStore>()(
  persist(
    (set) => ({
      userAddress: [], // Initial state
      hasHydrated: false,
      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      defaultAddress: null,
      setDefaultAddress: (address) => set({ defaultAddress: address }),
      addAddress: (address) =>
        set((state) => ({
          userAddress: [...state.userAddress, address],
        })),
      removeAddress: (address) =>
        set((state) => ({
          userAddress: state.userAddress.filter((item) => item !== address),
        })),
      updateAddress: (address) =>
        set((state) => ({
          userAddress: state.userAddress.map((item) =>
            item === address ? { ...item, ...address } : item
          ),
        })),
      setUserAddress: (address) => set({ userAddress: address }),
      clearUserAddress: () => set({ userAddress: [] }),
    }),
    {
      name: "user-address-storage",
      storage: createJSONStorage(() => AsyncStorage), // Use AsyncStorage adapter
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
