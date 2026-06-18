import * as lucide from 'lucide-react';
const icons = ['ListTodo', 'CheckSquare', 'Square', 'Clock', 'Send', 'Sparkles', 'ShieldAlert', 'DollarSign', 'AlertTriangle', 'Package', 'CheckCircle2', 'RefreshCw', 'UserCheck', 'CalendarDays'];
const missing = icons.filter(name => !lucide[name]);
if (missing.length > 0) {
  console.error('MISSING ICONS:', missing.join(', '));
} else {
  console.log('All icons OK');
}
