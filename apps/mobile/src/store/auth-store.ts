import { create } from 'zustand';

type Session = { token: string; email: string } | null;

type AuthStore = {
  session: Session;
  setSession: (session: Session) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthStore>((set) => ({
  session: null,
  setSession: (session) => set({ session }),
  logout: () => set({ session: null }),
}));
