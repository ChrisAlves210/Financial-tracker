import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { useAppStore } from './store/useAppStore'

const categories = ['all', 'food', 'transport', 'entertainment', 'work', 'other']

const pageVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: 'easeOut',
      when: 'beforeChildren',
      staggerChildren: 0.08,
    },
  },
}

const headingGroupVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const headingItemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
}

const summaryGridVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
    },
  },
}

const summaryCardVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0 },
}

const filterRowVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
    },
  },
}

const filterChipVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0 },
}

const listContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
}

const listItemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
}

const revealSection = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: 'easeOut' },
  viewport: { once: true, amount: 0.2 },
}

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

async function fetchUsdEurRate() {
  const response = await fetch('https://api.frankfurter.app/latest?from=USD&to=EUR')
  if (!response.ok) {
    throw new Error('Could not load exchange rate data.')
  }

  const payload = await response.json()
  return {
    rate: payload?.rates?.EUR,
    date: payload?.date,
  }
}

function App() {
  const transactions = useAppStore((state) => state.transactions)
  const activeCategory = useAppStore((state) => state.activeCategory)
  const setActiveCategory = useAppStore((state) => state.setActiveCategory)
  const addTransaction = useAppStore((state) => state.addTransaction)
  const removeTransaction = useAppStore((state) => state.removeTransaction)
  const [formState, setFormState] = useState({
    type: 'expense',
    description: '',
    amount: '',
    category: 'food',
    date: new Date().toISOString().slice(0, 10),
  })

  const {
    data: exchangeRate,
    isLoading: isExchangeRateLoading,
    isError: isExchangeRateError,
  } = useQuery({
    queryKey: ['usd-eur-rate'],
    queryFn: fetchUsdEurRate,
    staleTime: 1000 * 60 * 30,
  })

  const filteredTransactions = useMemo(() => {
    if (activeCategory === 'all') {
      return transactions
    }
    return transactions.filter((item) => item.category === activeCategory)
  }, [activeCategory, transactions])

  const summary = useMemo(() => {
    const income = filteredTransactions
      .filter((item) => item.type === 'income')
      .reduce((total, item) => total + item.amount, 0)
    const expenses = filteredTransactions
      .filter((item) => item.type === 'expense')
      .reduce((total, item) => total + item.amount, 0)

    return {
      income,
      expenses,
      balance: income - expenses,
    }
  }, [filteredTransactions])

  function handleSubmit(event) {
    event.preventDefault()
    const description = formState.description.trim()
    const amount = Number(formState.amount)

    if (!description || Number.isNaN(amount) || amount <= 0) {
      return
    }

    addTransaction({
      ...formState,
      description,
      amount,
    })

    setFormState((state) => ({
      ...state,
      description: '',
      amount: '',
    }))
  }

  function handleChange(event) {
    const { name, value } = event.target
    setFormState((state) => ({
      ...state,
      [name]: value,
    }))
  }

  return (
    <Motion.main
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      className="mx-auto my-6 w-[min(960px,calc(100%-1.5rem))] rounded-2xl border border-gray-200 bg-white p-5 shadow-xl shadow-gray-200/70 sm:my-8 sm:w-[min(960px,calc(100%-2.5rem))] sm:p-6"
    >
      <Motion.header variants={headingGroupVariants} className="space-y-2">
        <Motion.p
          variants={headingItemVariants}
          transition={{ duration: 0.3 }}
          className="text-xs font-semibold uppercase tracking-[0.12em] text-gray-500"
        >
          Student Finance Tracker
        </Motion.p>
        <Motion.h1
          variants={headingItemVariants}
          transition={{ duration: 0.3 }}
          className="text-2xl font-bold text-gray-900 sm:text-3xl"
        >
          Budget Dashboard
        </Motion.h1>
        <Motion.p
          variants={headingItemVariants}
          transition={{ duration: 0.3 }}
          className="text-sm text-gray-600 sm:text-base"
        >
          Track expenses, log income, and monitor balance.
        </Motion.p>
      </Motion.header>

      <Motion.section
        variants={summaryGridVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        <Motion.article
          variants={summaryCardVariants}
          transition={{ duration: 0.28 }}
          whileHover={{ y: -3, boxShadow: '0 10px 24px rgba(17,24,39,0.12)' }}
          className="rounded-xl border border-gray-200 bg-gray-50 p-4"
        >
          <h2 className="text-sm font-medium text-gray-500">Income</h2>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(summary.income)}</p>
        </Motion.article>
        <Motion.article
          variants={summaryCardVariants}
          transition={{ duration: 0.28 }}
          whileHover={{ y: -3, boxShadow: '0 10px 24px rgba(17,24,39,0.12)' }}
          className="rounded-xl border border-gray-200 bg-gray-50 p-4"
        >
          <h2 className="text-sm font-medium text-gray-500">Expenses</h2>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(summary.expenses)}</p>
        </Motion.article>
        <Motion.article
          variants={summaryCardVariants}
          transition={{ duration: 0.28 }}
          whileHover={{ y: -3, boxShadow: '0 10px 24px rgba(59,130,246,0.15)' }}
          className="rounded-xl border border-blue-200 bg-blue-50 p-4"
        >
          <h2 className="text-sm font-medium text-gray-600">Balance</h2>
          <p className="mt-1 text-2xl font-bold text-gray-900">{formatCurrency(summary.balance)}</p>
        </Motion.article>
        <Motion.article
          variants={summaryCardVariants}
          transition={{ duration: 0.28 }}
          whileHover={{ y: -3, boxShadow: '0 10px 24px rgba(17,24,39,0.12)' }}
          className="rounded-xl border border-gray-200 bg-gray-50 p-4"
        >
          <h2 className="text-sm font-medium text-gray-500">USD to EUR</h2>
          <AnimatePresence mode="wait">
            {isExchangeRateLoading && (
              <Motion.p
                key="fx-loading"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-1 text-2xl font-bold text-gray-900"
              >
                Loading...
              </Motion.p>
            )}
            {isExchangeRateError && (
              <Motion.p
                key="fx-error"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="mt-1 text-2xl font-bold text-red-700"
              >
                Unavailable
              </Motion.p>
            )}
            {!isExchangeRateLoading && !isExchangeRateError && (
              <Motion.div
                key="fx-ready"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {Number(exchangeRate.rate).toFixed(4)} EUR
                </p>
                <span className="mt-1 inline-block text-xs text-gray-500">
                  Updated: {exchangeRate.date}
                </span>
              </Motion.div>
            )}
          </AnimatePresence>
        </Motion.article>
      </Motion.section>

      <Motion.form
        {...revealSection}
        className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-[120px_1.5fr_120px_120px_150px_90px]"
        onSubmit={handleSubmit}
      >
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          name="type"
          value={formState.type}
          onChange={handleChange}
        >
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          name="description"
          value={formState.description}
          onChange={handleChange}
          placeholder="Description"
        />
        <input
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          name="amount"
          type="number"
          min="0"
          step="0.01"
          value={formState.amount}
          onChange={handleChange}
          placeholder="Amount"
        />
        <select
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          name="category"
          value={formState.category}
          onChange={handleChange}
        >
          {categories
            .filter((item) => item !== 'all')
            .map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
        </select>
        <input
          className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900"
          name="date"
          type="date"
          value={formState.date}
          onChange={handleChange}
        />
        <Motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
          type="submit"
        >
          Add
        </Motion.button>
      </Motion.form>

      <Motion.section
        {...revealSection}
        variants={filterRowVariants}
        initial="hidden"
        whileInView="visible"
        className="mt-4 flex flex-wrap gap-3"
      >
        {categories.map((category) => (
          <Motion.button
            key={category}
            type="button"
            variants={filterChipVariants}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className={`rounded-full border px-3 py-1.5 text-sm capitalize transition hover:border-blue-300 hover:bg-blue-50 ${
              category === activeCategory
                ? 'border-blue-200 bg-blue-100 text-blue-800'
                : 'border-gray-300 bg-white text-gray-700'
            }`}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </Motion.button>
        ))}
      </Motion.section>

      <AnimatePresence mode="wait">
        {filteredTransactions.length === 0 && (
          <Motion.p
            key="empty-state"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="mt-4 rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700"
          >
            No transactions in this category yet.
          </Motion.p>
        )}

        {filteredTransactions.length > 0 && (
          <Motion.section
            key="transaction-list"
            layout
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.25 }}
            className="mt-4"
          >
            <Motion.ul
              layout
              variants={listContainerVariants}
              initial="hidden"
              animate="visible"
              className="space-y-3"
            >
              <AnimatePresence>
                {filteredTransactions.map((item) => (
                  <Motion.li
                    key={item.id}
                    layout
                    variants={listItemVariants}
                    exit="exit"
                    transition={{ duration: 0.22 }}
                    whileHover={{ y: -2, boxShadow: '0 8px 20px rgba(17,24,39,0.08)' }}
                    className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h3 className="text-base font-semibold text-gray-900">{item.description}</h3>
                      <p className="mt-1 text-sm text-gray-500">
                        {item.category} • {item.date}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <strong
                        className={`text-base font-bold ${
                          item.type === 'income' ? 'text-green-700' : 'text-red-700'
                        }`}
                      >
                        {item.type === 'income' ? '+' : '-'}
                        {formatCurrency(item.amount)}
                      </strong>
                      <Motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        className="rounded-md border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-gray-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                        type="button"
                        onClick={() => removeTransaction(item.id)}
                      >
                        Delete
                      </Motion.button>
                    </div>
                  </Motion.li>
                ))}
              </AnimatePresence>
            </Motion.ul>
          </Motion.section>
        )}
      </AnimatePresence>
    </Motion.main>
  )
}

export default App
