import LeftNav from './LeftNav';
export default function MainLayout({ children, userName }){
  return (
    <div className="flex bg-gray-50 min-h-screen">
      <LeftNav userName={userName}/>
      <div className="flex-1">
        {children}
      </div>
    </div>
  );
}
