import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GridModule } from '@progress/kendo-angular-grid';
import { TextBoxModule } from '@progress/kendo-angular-inputs';
import { ReactiveFormsModule } from '@angular/forms';
import { TaskDialogComponent } from './components/task-dialog/task-dialog.component';
import { Task, Priority, TaskDraft } from './models/task.model';

@Component({
  standalone: true,
  selector: 'app-root',
  imports: [CommonModule, GridModule, TextBoxModule, ReactiveFormsModule, TaskDialogComponent],
  templateUrl: './app.html', 
  styleUrl: './app.scss'
})
export class App {
  protected readonly title = signal('my-angular-app');

  protected readonly tasks = signal<Task[]>([
    { id: 1, title: 'Buy milk', description: '2L low-fat milk from store', completed: false },
    { id: 2, title: 'Walk the dog', description: 'Evening walk around the park', completed: true },
    { id: 3, title: 'Read a book', description: 'Finish chapter 5 of current novel', completed: false },
    { id: 4, title: 'Cook dinner', description: 'Prepare pasta with salad', completed: false },
    { id: 5, title: 'Buy groceries', description: 'Fruits, veggies, and snacks', completed: true },
    { id: 6, title: 'Clean the house', description: 'Vacuum and dust living room', completed: false },
    { id: 7, title: 'Wash the car', description: 'Car wash and interior clean', completed: false },
    { id: 8, title: 'Do the laundry', description: 'Whites and colors separately', completed: true },
    { id: 9, title: 'Mow the lawn', description: 'Front yard, bag the clippings', completed: false },
    { id: 10, title: 'Fix the bike', description: 'Replace flat tire tube', completed: false },
  ]);

  // Search/filter state
  protected readonly searchQuery = signal<string>('');
  protected readonly activeFilter = computed(() => this.searchQuery().trim());

  // Derived view data based on search
  protected readonly viewData = computed<Task[]>(() => {
    const query = this.activeFilter().toLowerCase();
    if (!query) {
      return this.tasks();
    }
    return this.tasks().filter((task) =>
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query)
    );
  });

  protected readonly filteredCount = computed<number>(() => this.viewData().length);
  protected readonly pagedCount = computed<number>(() => Math.min(this.filteredCount(), 10));

  protected removeTask(id: number) {
    this.tasks.update(list => list.filter(t => t.id !== id));
  }

  protected toggleComplete(id: number) {
    this.tasks.update(list => list.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  }

  // Dialog + edit state
  protected readonly isAddDialogOpen = signal<boolean>(false);
  protected readonly priorityOptions: Priority[] = ['Low', 'Medium', 'High'];
  protected readonly editingTaskId = signal<number | null>(null);
  protected readonly isEditing = computed(() => this.editingTaskId() !== null);
  protected readonly editingTask = computed<Task | null>(() => {
    const id = this.editingTaskId();
    if (id === null) { return null; }
    const found = this.tasks().find(t => t.id === id);
    return found ?? null;
  });

  protected onAddTask() {
    this.editingTaskId.set(null);
    this.isAddDialogOpen.set(true);
  }

  protected onEditTask(taskId: number) {
    this.editingTaskId.set(taskId);
    this.isAddDialogOpen.set(true);
  }

  protected onAddDialogClose() {
    this.isAddDialogOpen.set(false);
    this.editingTaskId.set(null);
  }

  protected onTaskDialogSubmitted(event: { editingId: number | null; draft: TaskDraft }) {
    const { editingId, draft } = event;
    if (editingId !== null) {
      this.tasks.update(list => list.map(task => task.id === editingId ? ({ ...task, ...draft }) : task));
    } else {
      const nextId = (this.tasks().at(-1)?.id ?? 0) + 1;
      const newTask: Task = { id: nextId, ...draft };
      this.tasks.update(list => [newTask, ...list]);
    }
    this.isAddDialogOpen.set(false);
    this.editingTaskId.set(null);
  }

  protected onSearchChange(value: string) {
    this.searchQuery.set(value ?? '');
  }

  protected clearSearch() {
    this.searchQuery.set('');
  }
}