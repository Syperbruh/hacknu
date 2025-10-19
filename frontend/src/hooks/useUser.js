import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function useUser() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  async function loadUserByEmail(email) {
    setLoading(true);
    try {
      const res = await api.post('/user', { email });
      setUser(res.data);
      return res.data;
    } catch (e) {
      console.error('loadUser error', e);
      return null;
    } finally { setLoading(false); }
  }

  async function refresh(userId) {
    if(!userId) return;
    setLoading(true);
    try {
      const res = await api.get(`/user/${userId}`);
      setUser(res.data);
    } catch(e) { console.error(e); }
    setLoading(false);
  }

  return { user, setUser, loadUserByEmail, refresh, loading };
}
