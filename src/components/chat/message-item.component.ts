import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

interface MessageItem {
  id: string;
  content: string;
  sender: 'user' | 'assistant' | 'system';
  timestamp: Date;
  status?: 'sent' | 'delivered' | 'read' | 'failed';
  attachments?: Array<{
    type: 'image' | 'document' | 'file';
    url: string;
    name?: string;
    size?: number;
  }>;
}

@Component({
  selector: 'app-message-item',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule],
  templateUrl: './message-item.component.html',
  styleUrl: './message-item.component.scss'
})
export class MessageItemComponent {
  @Input() message!: MessageItem;
  @Input() showAvatar = true;

  get timeDisplay(): string {
    return this.formatTime(this.message.timestamp);
  }

  get isUserMessage(): boolean {
    return this.message.sender === 'user';
  }

  get isAssistantMessage(): boolean {
    return this.message.sender === 'assistant';
  }

  get isSystemMessage(): boolean {
    return this.message.sender === 'system';
  }

  private formatTime(date: Date): string {
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  getSenderAvatar(): string {
    if (this.isUserMessage) {
      return '👤'; // 用户头像
    } else if (this.isAssistantMessage) {
      return '🤖'; // 机器人头像
    } else {
      return '🔔'; // 系统消息图标
    }
  }

  getSenderName(): string {
    if (this.isUserMessage) {
      return '我';
    } else if (this.isAssistantMessage) {
      return '助手';
    } else {
      return '系统';
    }
  }

  getStatusIcon(): string {
    if (!this.message.status) return '';
    
    switch (this.message.status) {
      case 'sent':
        return 'check';
      case 'delivered':
        return 'done';
      case 'read':
        return 'done_all';
      case 'failed':
        return 'error';
      default:
        return '';
    }
  }

  // 复制消息内容
  copyMessage() {
    navigator.clipboard.writeText(this.message.content)
      .then(() => {
        console.log('消息已复制到剪贴板');
      })
      .catch(err => {
        console.error('复制失败:', err);
      });
  }

  // 下载附件
  downloadAttachment(attachment: any) {
    console.log('下载附件:', attachment.name || '文件');
  }

  // 预览附件
  previewAttachment(attachment: any) {
    console.log('预览附件:', attachment.url);
  }
}