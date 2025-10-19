import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useUser from '../hooks/useUser';
import { api } from '../services/api';

export default function OnboardingPage(){
  const navigate = useNavigate();
  const { setUser, loadUserByEmail } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [salary, setSalary] = useState('');

  async function handleSubmit(e){
    e.preventDefault();
    if(!email) return alert('Укажите email');
    const user = await loadUserByEmail(email);
    await api.post('/user', { email, name });
    await api.post('/accounts', { userId: user.id, name: 'Основной счёт', type: 'main', balance: Number(salary || 0) });
    navigate('/dashboard', { state: { userId: user.id }});
  }

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Привет! Как к вам обращаться?</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Ваше имя" className="w-full p-2 border" />
        <input value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" className="w-full p-2 border" />
        <input value={salary} onChange={e=>setSalary(e.target.value)} placeholder="Месячная зарплата (пример 300000)" className="w-full p-2 border" />
        <button className="bg-emerald-600 text-white px-4 py-2 rounded">Создать профиль</button>
      </form>
    </div>
  );
}
ыыы