import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { ConversationCategory } from '../../models/conversation.model';

@Component({
  selector: 'app-category-manager',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatSnackBarModule
  ],
  templateUrl: './category-manager.component.html',
  styleUrl: './category-manager.component.scss'
})
export class CategoryManagerComponent implements OnInit {
  @Input() categories: ConversationCategory[] = [];
  @Output() categoryCreated = new EventEmitter<ConversationCategory>();
  @Output() categoryUpdated = new EventEmitter<ConversationCategory>();
  @Output() categoryDeleted = new EventEmitter<string>();

  newCategory: Partial<ConversationCategory> = {
    name: '',
    color: '#3f51b5'
  };

  editingCategory: ConversationCategory | null = null;
  editForm: Partial<ConversationCategory> = {};

  availableColors = [
    '#3f51b5', '#4caf50', '#ff9800', '#f44336', '#9c27b0',
    '#00bcd4', '#ffc107', '#795548', '#607d8b', '#e91e63'
  ];

  constructor(
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {}

  createCategory() {
    if (!this.newCategory.name?.trim()) {
      this.snackBar.open('分类名称不能为空', '关闭', { duration: 3000 });
      return;
    }

    const category: ConversationCategory = {
      id: Date.now().toString(),
      name: this.newCategory.name.trim(),
      color: this.newCategory.color || '#3f51b5',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    this.categoryCreated.emit(category);
    this.newCategory = { name: '', color: '#3f51b5' };
    this.snackBar.open('分类创建成功', '关闭', { duration: 2000 });
  }

  startEditCategory(category: ConversationCategory) {
    this.editingCategory = { ...category };
    this.editForm = { ...category };
  }

  updateCategory() {
    if (!this.editingCategory || !this.editForm.name?.trim()) {
      this.snackBar.open('分类名称不能为空', '关闭', { duration: 3000 });
      return;
    }

    const updatedCategory: ConversationCategory = {
      ...this.editingCategory,
      name: this.editForm.name.trim(),
      color: this.editForm.color || this.editingCategory.color,
      updated_at: new Date().toISOString()
    };

    this.categoryUpdated.emit(updatedCategory);
    this.editingCategory = null;
    this.editForm = {};
    this.snackBar.open('分类更新成功', '关闭', { duration: 2000 });
  }

  cancelEdit() {
    this.editingCategory = null;
    this.editForm = {};
  }

  deleteCategory(id: string) {
    if (confirm('确定要删除这个分类吗？所有使用该分类的会话将被移除分类。')) {
      this.categoryDeleted.emit(id);
      this.snackBar.open('分类删除成功', '关闭', { duration: 2000 });
    }
  }

  /**
   * 格式化日期
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  }
}
