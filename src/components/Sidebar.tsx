import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  Settings,
  Users,
  BarChart2,
  ChartNoAxesCombined
} from 'lucide-react';
import { cn } from '../utils/cn';

interface SidebarItemProps {
  icon: React.ElementType;
  label: string;
  active?: boolean;
  onClick: () => void;
}

function SidebarItem({ icon: Icon, label, active, onClick }: SidebarItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "w-full flex items-center space-x-3 px-4 py-3 text-sm font-medium transition-colors rounded-lg",
        active
          ? "bg-blue-50 text-blue-700"
          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
      )}
    >
      <Icon className={cn("h-5 w-5", active ? "text-blue-600" : "text-slate-400")} />
      <span>{label}</span>
      {active && <div className="ml-auto h-2 w-2 rounded-full bg-blue-600" />}
    </button>
  );
}

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col h-screen fixed left-0 top-0 z-40">
      <div className="h-16 flex items-center px-6 border-b border-slate-200">
        <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
                <ChartNoAxesCombined className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-900">Financial Analysis</span>
        </div>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1">
        <SidebarItem
          icon={LayoutDashboard}
          label="Dashboard"
          active={isActive('/')}
          onClick={() => navigate('/')}
        />
        
        <SidebarItem
          icon={BarChart2}
          label="Rule Configuration"
          active={isActive('/spreading-rules')}
          onClick={() => navigate('/spreading-rules')}
        />
        <SidebarItem
          icon={FileText}
          label="Documents"
          active={location.pathname.includes('/documents')} // Mock path
          onClick={() => {}} // Placeholder
        />
        <SidebarItem
          icon={Users}
          label="Team"
          active={location.pathname.includes('/team')} // Mock path
          onClick={() => {}} // Placeholder
        />
        <SidebarItem
          icon={Settings}
          label="Settings"
          active={location.pathname.includes('/settings')} // Mock path
          onClick={() => {}} // Placeholder
        />
      </div>

      <div className="p-4 border-t border-slate-200">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex items-center space-x-3 mb-3">
                <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 font-bold text-xs">
                    SO
                </div>
                <div>
                    <p className="text-sm font-semibold text-slate-900">Sarah Olsen</p>
                    <p className="text-xs text-slate-500">sarah@example.com</p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
