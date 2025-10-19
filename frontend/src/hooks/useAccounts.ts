interface Account {
  id: string;
  name: string;
  balance: number;
  salary: number;
  notes?: string;
}

class AccountApiError extends Error {
  constructor(
    message: string,
    public status?: number,
    public data?: any
  ) {
    super(message);
    this.name = 'AccountApiError';
  }
}

export async function fetchAccounts(): Promise<Account[]> {
  try {
    const res = await fetch('/api/accounts');
    if (!res.ok) {
      throw new AccountApiError(
        `Failed to fetch accounts`,
        res.status,
        await res.text()
      );
    }
    return res.json();
  } catch (err) {
    console.error('Error fetching accounts:', err);
    throw err instanceof AccountApiError ? err : new AccountApiError(String(err));
  }
}

export async function createAccount(payload: Omit<Account, 'id'>): Promise<Account> {
  try {
    const res = await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    
    if (!res.ok) {
      throw new AccountApiError(
        `Failed to create account`,
        res.status,
        await res.text()
      );
    }
    
    return res.json();
  } catch (err) {
    console.error('Error creating account:', err);
    throw err instanceof AccountApiError ? err : new AccountApiError(String(err));
  }
}

export async function updateAccount(id: string, payload: Partial<Omit<Account, 'id'>>): Promise<Account> {
  try {
    const res = await fetch(`/api/accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new AccountApiError(
        `Failed to update account`,
        res.status,
        await res.text()
      );
    }

    return res.json();
  } catch (err) {
    console.error('Error updating account:', err);
    throw err instanceof AccountApiError ? err : new AccountApiError(String(err));
  }
}

export async function deleteAccount(id: string): Promise<void> {
  try {
    const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      throw new AccountApiError(
        `Failed to delete account`,
        res.status,
        await res.text()
      );
    }
  } catch (err) {
    console.error('Error deleting account:', err);
    throw err instanceof AccountApiError ? err : new AccountApiError(String(err));
  }
}