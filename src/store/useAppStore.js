import { create } from 'zustand'

export const useAppStore = create((set) => ({
  activeCategory: 'all',
  transactions: [
    {
      id: crypto.randomUUID(),
      type: 'income',
      description: 'Campus tutoring shift',
      amount: 85,
      category: 'work',
      date: '2026-04-20',
    },
    {
      id: crypto.randomUUID(),
      type: 'expense',
      description: 'Groceries',
      amount: 42.5,
      category: 'food',
      date: '2026-04-21',
    },
  ],
  setActiveCategory: (activeCategory) => set({ activeCategory }),
  addTransaction: (transaction) =>
    set((state) => ({
      transactions: [
        {
          id: crypto.randomUUID(),
          ...transaction,
          amount: Number(transaction.amount),
        },
        ...state.transactions,
      ],
    })),
  removeTransaction: (id) =>
    set((state) => ({
      transactions: state.transactions.filter((item) => item.id !== id),
    })),
}))
