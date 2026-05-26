export interface User {
    id: number
    username: string
    email: string
}

export interface Expense {
    id: number 
    name: string
    amount: string 
    category: 'income' | 'recurring' | 'other'
    is_recurring: boolean 
    date: string 
    notes: string 
    created_at: string
}

export interface AuthTokens {
    access: string 
    refresh: string 
}