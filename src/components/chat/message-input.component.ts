import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'app-message-input',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatInputModule,
    MatIconModule,
    MatFormFieldModule
  ],
  templateUrl: './message-input.component.html',
  styleUrl: './message-input.component.scss'
})
export class MessageInputComponent {
  @Output() sendMessage = new EventEmitter<string>();
  messageText = '';
  isExpanded = false;

  onSend() {
    if (this.messageText.trim()) {
      this.sendMessage.emit(this.messageText.trim());
      this.messageText = '';
      this.isExpanded = false;
    }
  }

  onKeyDown(event: KeyboardEvent) {
    // 按下Ctrl+Enter发送消息
    if (event.ctrlKey && event.key === 'Enter') {
      this.onSend();
    }
    // 按下Enter键，根据是否展开决定是发送还是换行
    else if (event.key === 'Enter' && !event.shiftKey && !this.isExpanded) {
      event.preventDefault();
      this.onSend();
    }
  }

  toggleExpand() {
    this.isExpanded = !this.isExpanded;
  }

  // 可以添加附件上传、表情选择等功能
  uploadAttachment() {
    // TODO: 实现附件上传功能
    console.log('上传附件');
  }

  showEmojis() {
    // TODO: 实现表情选择功能
    console.log('显示表情');
  }

  insertQuickReply() {
    // TODO: 实现快捷回复功能
    console.log('插入快捷回复');
  }
}