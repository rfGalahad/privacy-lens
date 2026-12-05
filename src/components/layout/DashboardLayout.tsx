import { Outlet } from 'react-router-dom';

import Breadcrumbs from '../ui/Breadcrumbs';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import { useBreadcrumbs } from '@/hooks/useBreadcrumbs';
import { useSidebarCollapsed } from './hooks/useSidebarCollapsed'; // adjust path

const DashboardLayout = () => {
  const breadcrumbs = useBreadcrumbs();
  const { collapsed, toggle } = useSidebarCollapsed();

  return (
    <div className="h-screen flex flex-col">
      <Topbar />
      <div className="flex-1 flex min-h-0">
        <Sidebar collapsed={collapsed} onToggle={toggle} />
        <main className="flex-1 flex justify-center overflow-y-auto bg-bg">
          <div className='mx-auto w-full max-w-6xl py-6 px-6'>
            <Breadcrumbs items={breadcrumbs} />
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;