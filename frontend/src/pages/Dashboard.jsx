import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import useUser from '../hooks/useUser';
import useAccounts from '../hooks/useAccounts';
import { api } from '../services/api';

export default function DashboardPage(){
  const location = useLocation();
  const navigate = useNavigate();
  const userId = location.state?.userId;
  const { user, refresh } = useUser();
  const { accounts, loading, createAccount, createTransaction } = useAccounts(userId);
  const [summary, setSummary] = useState(null);

  useEffect(()=>{ if(userId) refresh(userId); loadSummary(); }, [userId]);

  async function loadSummary(){
    if(!userId) return;
    const r = await api.get(`/summary?userId=${userId}`);
    setSummary(r.data);
  }

  async function addIncome(){
    const acc = accounts[0];
    if(!acc) return alert('Создайте счёт');
    const amount = Number(prompt('Сумма дохода (например 300000):'));
    if(!amount) return;
    await createTransaction({ accountId: acc.id, amount: amount, type: 'income', category: 'salary', note: 'Вручную' });
    await loadSummary();
  }

  async function addExpense(){
    const acc = accounts[0];
    if(!acc) return alert('Создайте счёт');
    const amount = Number(prompt('Сумма расхода (например 5000):'));
    if(!amount) return;
    await createTransaction({ accountId: acc.id, amount: -Math.abs(amount), type: 'expense', category: 'purchase' });
    await loadSummary();
  }

  return (
    <div className="p-4">
      <h1 className="text-2xl font-semibold">Кабинет</h1>
      <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Всего на счетах</div>
          <div className="text-2xl font-bold">{(summary?.totalBalance || 0).toLocaleString()} ₸</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Доход (30 дней)</div>
          <div className="text-2xl font-bold">{(summary?.monthlyIncome || 0).toLocaleString()} ₸</div>
        </div>
        <div className="bg-white p-4 rounded shadow">
          <div className="text-sm text-gray-500">Расходы (30 дней)</div>
          <div className="text-2xl font-bold">{(summary?.monthlyExpenses || 0).toLocaleString()} ₸</div>
        </div>
      </div>

      <div className="mt-6">
        <h2 className="text-xl font-semibold">Счета</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3">
          {accounts.map(a=>(
            <div key={a.id} className="bg-white p-3 rounded shadow">
              <div className="flex justify-between">
                <div>
                  <div className="font-semibold">{a.name}</div>
                  <div className="text-sm text-gray-500">{a.type}</div>
                </div>
                <div className="text-lg font-bold">{(a.balance||0).toLocaleString()} ₸</div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 flex gap-2">
          <button onClick={()=>navigate('/products')} className="px-3 py-2 bg-emerald-600 text-white rounded">Подобрать продукт</button>
          <button onClick={addIncome} className="px-3 py-2 bg-blue-600 text-white rounded">Добавить доход</button>
          <button onClick={addExpense} className="px-3 py-2 bg-red-600 text-white rounded">Добавить расход</button>
        </div>
      </div>
    </div>
  );
}
