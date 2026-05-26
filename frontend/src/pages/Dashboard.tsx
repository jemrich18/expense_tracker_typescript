import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import axiosInstance from '../api/axios'
import type { Expense } from '../types'

const Dashboard = () => {
  const [expenses, setExpenses] = useState<Expense[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)

  // Form state
  const [name, setName] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState<'income' | 'recurring' | 'other'>('other')
  const [isRecurring, setIsRecurring] = useState(false)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [notes, setNotes] = useState('')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const { logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchExpenses()
  }, [])

  const fetchExpenses = async () => {
    try {
      const response = await axiosInstance.get('expenses/')
      setExpenses(response.data)
    } catch {
      setError('Failed to load expenses')
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const resetForm = () => {
    setName('')
    setAmount('')
    setCategory('other')
    setIsRecurring(false)
    setDate(new Date().toISOString().split('T')[0])
    setNotes('')
    setFormError('')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)

    try {
      const response = await axiosInstance.post('expenses/', {
        name,
        amount,
        category,
        is_recurring: isRecurring,
        date,
        notes,
      })
      setExpenses([...expenses, response.data])
      resetForm()
      setShowForm(false)
    } catch {
      setFormError('Failed to add expense')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await axiosInstance.delete(`expenses/${id}/`)
      setExpenses(expenses.filter((e) => e.id !== id))
    } catch {
      setError('Failed to delete expense')
    }
  }

  // Summary calculations
  const totalIncome = expenses
    .filter((e) => e.category === 'income')
    .reduce((sum, e) => sum + parseFloat(e.amount), 0)

  const totalExpenses = expenses
    .filter((e) => e.category !== 'income')
    .reduce((sum, e) => sum + parseFloat(e.amount), 0)

  const balance = totalIncome - totalExpenses

  if (isLoading) return <div style={styles.loading}>Loading...</div>

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Expense Tracker</h1>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div style={styles.content}>
        {error && <p style={styles.error}>{error}</p>}

        {/* Summary Cards */}
        <div style={styles.summaryGrid}>
          <div style={{ ...styles.summaryCard, borderTop: '4px solid #22c55e' }}>
            <p style={styles.summaryLabel}>Total Income</p>
            <p style={{ ...styles.summaryAmount, color: '#22c55e' }}>
              ${totalIncome.toFixed(2)}
            </p>
          </div>
          <div style={{ ...styles.summaryCard, borderTop: '4px solid #ef4444' }}>
            <p style={styles.summaryLabel}>Total Expenses</p>
            <p style={{ ...styles.summaryAmount, color: '#ef4444' }}>
              ${totalExpenses.toFixed(2)}
            </p>
          </div>
          <div style={{ ...styles.summaryCard, borderTop: `4px solid ${balance >= 0 ? '#2563eb' : '#ef4444'}` }}>
            <p style={styles.summaryLabel}>Balance</p>
            <p style={{ ...styles.summaryAmount, color: balance >= 0 ? '#2563eb' : '#ef4444' }}>
              ${balance.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Add Expense Button */}
        <div style={styles.actionsRow}>
          <h2 style={styles.sectionTitle}>Transactions</h2>
          <button
            style={styles.addBtn}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? 'Cancel' : '+ Add Transaction'}
          </button>
        </div>

        {/* Add Expense Form */}
        {showForm && (
          <div style={styles.formCard}>
            <h3 style={styles.formTitle}>New Transaction</h3>
            {formError && <p style={styles.error}>{formError}</p>}
            <form onSubmit={handleSubmit} style={styles.form}>
              <div style={styles.formGrid}>
                <div style={styles.field}>
                  <label style={styles.label}>Name</label>
                  <input
                    style={styles.input}
                    type='text'
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder='e.g. Netflix'
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Amount</label>
                  <input
                    style={styles.input}
                    type='number'
                    step='0.01'
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder='0.00'
                    required
                  />
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Category</label>
                  <select
                    style={styles.input}
                    value={category}
                    onChange={(e) => setCategory(e.target.value as 'income' | 'recurring' | 'other')}
                  >
                    <option value='income'>Income</option>
                    <option value='recurring'>Recurring</option>
                    <option value='other'>Other</option>
                  </select>
                </div>
                <div style={styles.field}>
                  <label style={styles.label}>Date</label>
                  <input
                    style={styles.input}
                    type='date'
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Notes</label>
                <input
                  style={styles.input}
                  type='text'
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder='Optional notes'
                />
              </div>
              <div style={styles.checkboxRow}>
                <input
                  type='checkbox'
                  id='recurring'
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                <label htmlFor='recurring' style={styles.checkboxLabel}>
                  Recurring transaction
                </label>
              </div>
              <button
                style={formLoading ? styles.buttonDisabled : styles.button}
                type='submit'
                disabled={formLoading}
              >
                {formLoading ? 'Adding...' : 'Add Transaction'}
              </button>
            </form>
          </div>
        )}

        {/* Expense List */}
        {expenses.length === 0 ? (
          <div style={styles.emptyState}>
            <p>No transactions yet. Add one to get started.</p>
          </div>
        ) : (
          <div style={styles.expenseList}>
            {expenses.map((expense) => (
              <div key={expense.id} style={styles.expenseRow}>
                <div style={styles.expenseLeft}>
                  <span style={{
                    ...styles.categoryBadge,
                    backgroundColor:
                      expense.category === 'income' ? '#dcfce7' :
                      expense.category === 'recurring' ? '#dbeafe' : '#f3f4f6',
                    color:
                      expense.category === 'income' ? '#16a34a' :
                      expense.category === 'recurring' ? '#2563eb' : '#374151',
                  }}>
                    {expense.category}
                  </span>
                  <div>
                    <p style={styles.expenseName}>{expense.name}</p>
                    <p style={styles.expenseDate}>
                      {new Date(expense.date).toLocaleDateString()}
                      {expense.notes && ` · ${expense.notes}`}
                      {expense.is_recurring && ' · 🔄 Recurring'}
                    </p>
                  </div>
                </div>
                <div style={styles.expenseRight}>
                  <p style={{
                    ...styles.expenseAmount,
                    color: expense.category === 'income' ? '#22c55e' : '#ef4444'
                  }}>
                    {expense.category === 'income' ? '+' : '-'}${parseFloat(expense.amount).toFixed(2)}
                  </p>
                  <button
                    style={styles.deleteBtn}
                    onClick={() => handleDelete(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

const styles: Record<string, React.CSSProperties> = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f0f2f5',
  },
  header: {
    backgroundColor: 'white',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  headerTitle: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: '#1a1a1a',
  },
  logoutBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: 'transparent',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    color: '#374151',
  },
  content: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem 1rem',
  },
  error: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    padding: '0.75rem',
    borderRadius: '4px',
    marginBottom: '1rem',
    fontSize: '0.875rem',
  },
  summaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    marginBottom: '2rem',
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: '1.25rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  summaryLabel: {
    fontSize: '0.875rem',
    color: '#666',
    marginBottom: '0.5rem',
  },
  summaryAmount: {
    fontSize: '1.5rem',
    fontWeight: '700',
  },
  actionsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  sectionTitle: {
    fontSize: '1.125rem',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  addBtn: {
    padding: '0.5rem 1rem',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '0.875rem',
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    marginBottom: '1rem',
  },
  formTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    marginBottom: '1rem',
    color: '#1a1a1a',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
  },
  label: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    padding: '0.625rem',
    border: '1px solid #d1d5db',
    borderRadius: '4px',
    fontSize: '1rem',
    outline: 'none',
  },
  checkboxRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  checkboxLabel: {
    fontSize: '0.875rem',
    color: '#374151',
  },
  button: {
    padding: '0.75rem',
    backgroundColor: '#2563eb',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'pointer',
  },
  buttonDisabled: {
    padding: '0.75rem',
    backgroundColor: '#93c5fd',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    fontSize: '1rem',
    fontWeight: '600',
    cursor: 'not-allowed',
  },
  emptyState: {
    backgroundColor: 'white',
    padding: '3rem',
    borderRadius: '8px',
    textAlign: 'center',
    color: '#666',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  },
  expenseList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  expenseRow: {
    backgroundColor: 'white',
    padding: '1rem 1.25rem',
    borderRadius: '8px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  expenseLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  categoryBadge: {
    padding: '0.25rem 0.625rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  expenseName: {
    fontWeight: '600',
    color: '#1a1a1a',
    fontSize: '0.9375rem',
  },
  expenseDate: {
    fontSize: '0.8125rem',
    color: '#666',
    marginTop: '0.125rem',
  },
  expenseRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  expenseAmount: {
    fontWeight: '700',
    fontSize: '1rem',
  },
  deleteBtn: {
    padding: '0.375rem 0.75rem',
    backgroundColor: 'transparent',
    border: '1px solid #fca5a5',
    borderRadius: '4px',
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: '0.8125rem',
  },
  loading: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    fontSize: '1rem',
    color: '#666',
  },
}

export default Dashboard