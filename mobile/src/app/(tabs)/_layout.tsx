import BookUser from 'lucide-react-native/icons/book-user';
import ChartColumn from 'lucide-react-native/icons/chart-column';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Khata', icon: BookUser },
        { name: 'overview', href: '/overview', label: 'Overview', icon: ChartColumn },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
