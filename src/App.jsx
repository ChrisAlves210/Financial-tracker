import { useMemo, useState } from 'react'
import { useAppStore } from './store/useAppStore'
import './App.css'

const categories = ['all', 'food', 'transport', 'entertainment', 'work', 'other']

function formatCurrency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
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
    <main className="app-shell">
      <header>
        <p className="eyebrow">Student Finance Tracker</p>
        <h1>Budget Dashboard</h1>
        <p className="subtitle">Track expenses, log income, and monitor balance.</p>
      </header>

      <section className="summary-grid">
        <article className="summary-card">
          <h2>Income</h2>
          <p>{formatCurrency(summary.income)}</p>
        </article>
        <article className="summary-card">
          <h2>Expenses</h2>
          <p>{formatCurrency(summary.expenses)}</p>
        </article>
        <article className="summary-card balance">
          <h2>Balance</h2>
          <p>{formatCurrency(summary.balance)}</p>
        </article>
      </section>

      <form className="entry-form" onSubmit={handleSubmit}>
        <select name="type" value={formState.type} onChange={handleChange}>
          <option value="expense">Expense</option>
          <option value="income">Income</option>
        </select>
        <input
          name="description"
          value={formState.description}
          onChange={handleChange}
          placeholder="Description"
        />
        <input
          name="amount"
          type="number"
          min="0"
          step="0.01"
          value={formState.amount}
          onChange={handleChange}
          placeholder="Amount"
        />
        <select name="category" value={formState.category} onChange={handleChange}>
          {categories
            .filter((item) => item !== 'all')
            .map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
        </select>
        <input name="date" type="date" value={formState.date} onChange={handleChange} />
        <button type="submit">Add</button>
      </form>

      <section className="filter-row">
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            className={category === activeCategory ? 'active' : ''}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </section>

      {filteredTransactions.length === 0 && (
        <p className="state-card">No transactions in this category yet.</p>
      )}

      {filteredTransactions.length > 0 && (
        <section>
          <ul className="transaction-list">
            {filteredTransactions.map((item) => (
              <li key={item.id} className="transaction-item">
                <div>
                  <h3>{item.description}</h3>
                  <p>
                    {item.category} • {item.date}
                  </p>
                </div>
                <div className="transaction-right">
                  <strong className={item.type === 'income' ? 'income' : 'expense'}>
                    {item.type === 'income' ? '+' : '-'}
                    {formatCurrency(item.amount)}
                  </strong>
                  <button type="button" onClick={() => removeTransaction(item.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}

export default App
