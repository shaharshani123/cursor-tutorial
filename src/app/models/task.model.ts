export type Priority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  dueDate?: Date | null;
  priority?: Priority;
  assignee?: string | null;
}

export interface TaskDraft {
  title: string;
  description: string;
  completed: boolean;
  dueDate: Date | null;
  priority: Priority;
  assignee: string;
}
