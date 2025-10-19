import { Link } from 'react-router-dom';
export default function LeftNav({ userName='Гость' }){
  return (
    <aside className="w-64 bg-white h-screen p-4 border-r">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">Z</div>
        <div>
          <div className="font-semibold">{userName}</div>
          <div className="text-xs text-gray-500">Добро пожаловать</div>
        </div>
      </div>

      <nav className="space-y-2 text-gray-700">
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/">💬 Диалог</Link>
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/goals">🎯 Мои цели</Link>
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/finance">📊 Финансы</Link>
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/products">🏦 Продукты</Link>
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/care">🌱 Забота</Link>
        <Link className="block p-2 hover:bg-gray-100 rounded" to="/settings">⚙️ Настройки</Link>
      </nav>
    </aside>
  );
}
