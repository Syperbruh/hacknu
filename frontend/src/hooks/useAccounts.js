export async function fetchAccounts() {
  try {
    const res = await fetch('/api/accounts');
    if (!res.ok) throw new Error(`Failed to fetch accounts: ${res.status}`);
    return res.json();
  } catch (err) {
    console.error('Error fetching accounts:', err);
    throw err;
  }
}

export async function createAccount(payload) {
  try {
    if (!payload || typeof payload !== 'object') {
      throw new Error('Invalid payload');
    }

    const res = await fetch('/api/accounts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(payload.name || ''),
        balance: Number(payload.balance || 0),
        salary: Number(payload.salary || 0),
        notes: String(payload.notes || '')
      })
    });
    
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to create account: ${error}`);
    }
    
    return res.json();
  } catch (err) {
    console.error('Error creating account:', err);
    throw err;
  }
}

export async function updateAccount(id, payload) {
  try {
    const res = await fetch(`/api/accounts/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to update account: ${error}`);
    }

    return res.json();
  } catch (err) {
    console.error('Error updating account:', err);
    throw err;
  }
}

export async function deleteAccount(id) {
  try {
    const res = await fetch(`/api/accounts/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const error = await res.text();
      throw new Error(`Failed to delete account: ${error}`);
    }
  } catch (err) {
    console.error('Error deleting account:', err);
    throw err;
  }
}