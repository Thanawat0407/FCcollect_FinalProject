import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
interface CollectionState {
  clubIds: number[];
  playerIds: number[];
  addClub: (id: number) => void;
  removeClub: (id: number) => void;
  addPlayer: (id: number) => void;
  removePlayer: (id: number) => void;
  clearAll: () => void;
}
export const useCollectionStore = create<CollectionState>()(persist((set) => ({
  clubIds: [], playerIds: [],
  addClub: (id) => set((state) => ({ clubIds: state.clubIds.includes(id) ? state.clubIds : [...state.clubIds, id] })),
  removeClub: (id) => set((state) => ({ clubIds: state.clubIds.filter((item) => item !== id) })),
  addPlayer: (id) => set((state) => ({ playerIds: state.playerIds.includes(id) ? state.playerIds : [...state.playerIds, id] })),
  removePlayer: (id) => set((state) => ({ playerIds: state.playerIds.filter((item) => item !== id) })),
  clearAll: () => set({ clubIds: [], playerIds: [] }),
}), { name: "fccollect-collection", storage: createJSONStorage(() => localStorage) }));