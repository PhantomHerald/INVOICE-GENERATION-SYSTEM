import TasksCalendar from './TasksCalendar';
import { requireCurrentContext } from '@/lib/auth/requireCurrentContext';


export default async function TasksPage() {
  await requireCurrentContext();
  return <TasksCalendar />;
}
