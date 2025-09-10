import { Component, EventEmitter, Input, Output, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from '@progress/kendo-angular-dialog';
import { ReactiveFormsModule, FormBuilder, Validators, FormGroup } from '@angular/forms';
import { TextBoxModule, TextAreaModule } from '@progress/kendo-angular-inputs';
import { DateInputsModule } from '@progress/kendo-angular-dateinputs';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { Task, Priority, TaskDraft } from '../../models/task.model';

@Component({
  standalone: true,
  selector: 'app-task-dialog',
  imports: [CommonModule, DialogModule, ReactiveFormsModule, TextBoxModule, TextAreaModule, DateInputsModule, DropDownsModule, ButtonsModule],
  templateUrl: './task-dialog.component.html',
  styleUrl: './task-dialog.component.scss'
})
export class TaskDialogComponent {
  @Input() opened = false;
  @Input() editingTask: Task | null = null;
  @Input() priorityOptions: Priority[] = ['Low', 'Medium', 'High'];

  @Output() cancelled = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<{ editingId: number | null; draft: TaskDraft }>();

  protected readonly isEditing = computed(() => !!this.editingTask);
  protected readonly form: FormGroup;

  constructor(private readonly formBuilder: FormBuilder) {
    this.form = this.formBuilder.nonNullable.group({
      title: ['', [Validators.required, Validators.minLength(2)]],
      description: ['', [Validators.maxLength(500)]],
      completed: [false],
      dueDate: [null as Date | null],
      priority: ['Medium' as Priority],
      assignee: ['']
    });
  }

  ngOnChanges(): void {
    if (this.editingTask) {
      const t = this.editingTask;
      this.form.reset({
        title: t.title,
        description: t.description,
        completed: t.completed,
        dueDate: t.dueDate ?? null,
        priority: t.priority ?? 'Medium',
        assignee: t.assignee ?? ''
      });
    } else {
      this.form.reset({ title: '', description: '', completed: false, dueDate: null, priority: 'Medium', assignee: '' });
    }
  }

  protected get descriptionCharsLeft(): number {
    const value: string = this.form.get('description')?.value ?? '';
    return 500 - value.length;
  }

  protected onClose(): void {
    this.cancelled.emit();
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { title, description, completed, dueDate, priority, assignee } = this.form.getRawValue();
    const draft: TaskDraft = { title, description, completed, dueDate, priority, assignee };
    this.submitted.emit({ editingId: this.editingTask?.id ?? null, draft });
  }
}
