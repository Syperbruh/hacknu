import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import "../styles/AccountsPage.css"; 

export default function AccountsPage() {
  const [accounts, setAccounts] = useState([]);
  const [form, setForm] = useState({ name: "", balance: 0, salary: 0, notes: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadAccounts();
  }, []);

  async function loadAccounts() {
    try {
      setLoading(true);
      const res = await api.get("/accounts"); 
      setAccounts(res.data || []);
    } catch (e) {
      console.error("loadAccounts", e);
      setError("Ошибка при загрузке счетов");
    } finally {
      setLoading(false);
    }
  }

  function fmt(v) {
    return Number(v || 0).toLocaleString("ru-RU");
  }

  async function addAccount() {
    if (!form.name.trim()) {
      setError("Введите название счёта");
      return;
    }
    try {
      setSaving(true);
      setError("");
      const payload = { ...form, balance: Number(form.balance || 0), salary: Number(form.salary || 0) };
      const res = await api.post("/accounts", payload);
      await loadAccounts();
      setForm({ name: "", balance: 0, salary: 0, notes: "" });
    } catch (e) {
      console.error("addAccount error", e);
      setError("Ошибка при добавлении");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAccount(id) {
    if (!window.confirm("Удалить счёт?")) return;
    try {
      setSaving(true);
      await api.delete(`/accounts/${id}`);
      await loadAccounts();
    } catch (e) {
      console.error("deleteAccount", e);
      setError("Ошибка при удалении");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="accounts-page">
      <h2>Счёта и зарплата</h2>

      <div className="account-form-card">
        <div className="form-row single">
          <div>
            <label className="field-label">Название</label>
            <input
              className="field-input"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Введите название"
            />
          </div>
        </div>

        <div className="form-row">
          <div>
            <label className="field-label">Баланс</label>
            <input
              className="field-input"
              type="number"
              value={form.balance}
              onChange={(e) => setForm((p) => ({ ...p, balance: e.target.value }))}
            />
          </div>

          <div>
            <label className="field-label">Зарплата</label>
            <input
              className="field-input"
              type="number"
              value={form.salary}
              onChange={(e) => setForm((p) => ({ ...p, salary: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-row single">
          <div>
            <label className="field-label">Примечания</label>
            <textarea
              className="field-input"
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
              placeholder="Дополнительная информация"
            />
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-primary" onClick={addAccount} disabled={saving}>
            {saving ? "Сохранение..." : "Добавить счёт"}
          </button>

          <button className="btn btn-ghost" onClick={() => setForm({ name: "", balance: 0, salary: 0, notes: "" })}>
            Очистить
          </button>

          {error && <div className="error-msg">{error}</div>}
        </div>
      </div>

      <div className="section-title">Мои счета</div>

      {loading ? (
        <div>Загрузка...</div>
      ) : (
        <div className="accounts-grid">
          {accounts.length === 0 && <div className="text-gray-500">Нет счетов</div>}

          {accounts.map((a) => (
            <div key={a.id} className="account-card">
              <div className="card-title">{a.name || "Без названия"}</div>

              <div className="account-fields">
                <div className="field">
                  <div className="label">Баланс:</div>
                  <div className="value">{fmt(a.balance)}</div>
                </div>

                <div className="field">
                  <div className="label">Зарплата:</div>
                  <div className="value">{fmt(a.salary)}</div>
                </div>
              </div>

              {a.notes && <div className="text-sm" style={{ color: "#6b7280" }}>{a.notes}</div>}

              <div className="account-actions">
                <button className="btn-delete" onClick={() => deleteAccount(a.id)}>Удалить</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
