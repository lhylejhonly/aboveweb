import { create } from 'zustand';

export const useAdminStore = create((set) => ({
  sidebarOpen: true,
  darkMode: false,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  toggleDarkMode: () => set((s) => ({ darkMode: !s.darkMode })),
  setSidebarOpen: (v) => set({ sidebarOpen: v }),
}));
