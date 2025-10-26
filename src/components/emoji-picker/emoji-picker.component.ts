import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-emoji-picker',
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatInputModule],
  templateUrl: './emoji-picker.component.html',
  styleUrl: './emoji-picker.component.scss'
})
export class EmojiPickerComponent {
  @Input() visible = false;
  @Output() emojiSelected = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  selectedCategory = 'people';
  searchQuery = '';
  
  // 简化的emoji列表
  simpleEmojis = ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍'];

  // 简化的方法实现
  onSearchInput() {
    console.log('搜索emoji:', this.searchQuery);
  }

  closePicker() {
    this.closed.emit();
  }

  selectCategory(categoryId: string) {
    this.selectedCategory = categoryId;
  }

  selectEmoji(emoji: string) {
    this.emojiSelected.emit(emoji);
    this.closePicker();
  }

  getEmojiName(emoji: string): string {
    return emoji;
  }
}