import React, { useEffect, useState } from "react";
import { api } from "../services/api";
import "../styles/GoalsPage.css";

export default function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [depositInputs, setDepositInputs] = useState({});
  const [newGoal, setNewGoal] = useState({ title: "", targetAmount: "", months: "" });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchGoals();
  }, []);

  async function fetchGoals() {
    try {
      setLoading(true);
      const res = await api.get("/goals");
      setGoals(res.data || []);
    } catch (e) {
      console.error("fetchGoals error", e);
      setError("Ошибка при получении целей");
    } finally {
      setLoading(false);
    }
  }

  const formatCurrency = (v) =>
    `${(Number(v) || 0).toLocaleString("ru-RU")} ₸`;

  async function addGoal() {
    if (!newGoal.title.trim() || !newGoal.targetAmount) {
      setError("Введите название и сумму цели");
      return;
    }
    try {
      setError("");
      setSaving(true);
      await api.post("/goals", {
        title: newGoal.title.trim(),
        targetAmount: Number(newGoal.targetAmount),
        months: newGoal.months ? Number(newGoal.months) : undefined,
      });
      setNewGoal({ title: "", targetAmount: "", months: "" });
      await fetchGoals();
    } catch (e) {
      console.error(e);
      setError("Ошибка при добавлении цели");
    } finally {
      setSaving(false);
    }
  }

  async function depositToGoal(id) {
    const amount = Number(depositInputs[id]);
    if (!amount || amount <= 0) {
      setError("Введите корректную сумму для внесения");
      return;
    }
    try {
      setError("");
      setSaving(true);
      await api.post(`/goals/${id}/deposit`, { amount });
      setDepositInputs((p) => ({ ...p, [id]: "" }));
      await fetchGoals();
    } catch (e) {
      console.error(e);
      setError("Ошибка при внесении суммы");
    } finally {
      setSaving(false);
    }
  }

  async function deleteGoal(id) {
    try {
      setError("");
      setSaving(true);
      await api.delete(`/goals/${id}`);
      await fetchGoals();
    } catch (e) {
      console.error("Ошибка при удалении цели:", e);
      setError("Ошибка при удалении цели");
    } finally {
      setSaving(false);
    }
  }

  const Spinner = ({ className = "h-4 w-4" }) => (
    <svg className={className + " animate-spin"} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" opacity="0.2" />
      <path d="M22 12a10 10 0 00-10-10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );

  return (
    <div className="goals-container">
      <div className="page-header flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title text-3xl font-extrabold text-sky-700 flex items-center gap-2">
            🎯 Мои цели
          </h1>
          <p className="text-sm text-slate-500">
            Отслеживайте прогресс, вносите суммы и планируйте накопления.
          </p>
        </div>
        <div className="text-sm text-slate-500 flex items-center gap-2">
          {loading ? (
            <>
              <Spinner className="h-4 w-4 text-slate-400" /> <span>Загрузка...</span>
            </>
          ) : (
            <span>Обновлено</span>
          )}
        </div>
      </div>

      {error && <div className="error-msg mb-4">{error}</div>}

      <div className="goals-grid">
        {goals.length === 0 && !loading && (
          <div className="col-span-full text-slate-500 p-6 bg-white rounded-lg shadow">
            Пока нет целей — добавьте первую ниже.
          </div>
        )}

        {goals.map((g) => {
          const target = Number(g.targetAmount) || 0;
          const saved = Number(g.savedAmount) || 0;
          const percent = target > 0 ? Math.round((saved / target) * 100) : 0;
          const safePercent = Math.max(0, Math.min(100, percent));

          return (
            <div key={g.id} className="goal-card">
              <div className="goal-status">
                <div className="flex-1">
                  <h3 className="goal-title">{g.title}</h3>
                  <div className="goal-description">
                    Цель: {formatCurrency(target)}
                    {g.months ? ` • ${g.months} мес` : ""}
                  </div>
                </div>
                <div className="percent">{safePercent}%</div>
              </div>

              <div className="progress-bar">
                <div className="progress" style={{ width: `${safePercent}%` }} />
              </div>

              <div className="goal-actions">
                <input
                  type="number"
                  placeholder="Сумма"
                  value={depositInputs[g.id] ?? ""}
                  onChange={(e) =>
                    setDepositInputs((p) => ({ ...p, [g.id]: e.target.value }))
                  }
                />
                <button
                  onClick={() => depositToGoal(g.id)}
                  disabled={saving}
                  className="button bg-sky-600"
                >
                  {saving ? <Spinner className="h-4 w-4 text-white" /> : "💰 Внести"}
                </button>
                <button
                  onClick={() => deleteGoal(g.id)}
                  disabled={saving}
                  className="button bg-red-500 ml-auto"
                >
                  {saving ? <Spinner className="h-4 w-4 text-white" /> : "🗑️ Удалить"}
                </button>
              </div>

              <div className="text-sm text-slate-500">
                Накоплено: {formatCurrency(saved)}
              </div>
            </div>
          );
        })}
      </div>

      <div className="add-goal-section">
        <div className="add-goal-header">
          <h3 className="text-lg font-semibold">Добавить новую цель</h3>
          <div className="text-sm text-slate-500">{goals.length} целей</div>
        </div>

        <div className="add-goal-form grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="field-label">Название</label>
            <input
              value={newGoal.title}
              onChange={(e) => setNewGoal({ ...newGoal, title: e.target.value })}
              placeholder="Например: Отпуск на Бали"
              className="field-input"
            />
          </div>

          <div>
            <label className="field-label">Сумма</label>
            <div className="input-with-currency">
              <input
                value={newGoal.targetAmount}
                onChange={(e) =>
                  setNewGoal({ ...newGoal, targetAmount: e.target.value })
                }
                placeholder="100 000"
                className="field-input"
                type="number"
              />
              <span className="currency">₸</span>
            </div>
          </div>

          <div>
            <label className="field-label">Месяцев (опционально)</label>
            <input
              value={newGoal.months}
              onChange={(e) => setNewGoal({ ...newGoal, months: e.target.value })}
              placeholder="Например: 6"
              className="field-input"
              type="number"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button onClick={addGoal} disabled={saving} className="btn-primary">
            {saving ? <Spinner className="h-4 w-4 text-white" /> : "Добавить цель"}
          </button>

          <button
            onClick={() => setNewGoal({ title: "", targetAmount: "", months: "" })}
            className="btn-secondary"
          >
            Очистить
          </button>

          {error && <div className="error-msg ml-4">{error}</div>}
        </div>
      </div>
    </div>
  );
}
