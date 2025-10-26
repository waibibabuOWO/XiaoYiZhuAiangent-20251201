import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { FormsModule } from '@angular/forms';

interface SettingOption {
  id: string;
  name: string;
  description: string;
  value: any;
  type: 'boolean' | 'string' | 'number' | 'select';
  options?: Array<{ value: any; label: string }>;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatListModule,
    MatIconModule,
    MatDividerModule
  ],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss'
})
export class SettingsComponent {
  selectedTabIndex = 0;

  // 系统设置选项
  systemSettings: SettingOption[] = [
    {
      id: 'enableRealTimeChat',
      name: '实时聊天',
      description: '启用WebSocket实时消息推送',
      value: true,
      type: 'boolean'
    },
    {
      id: 'autoAcceptConversations',
      name: '自动接受对话',
      description: '新对话自动分配给在线客服',
      value: false,
      type: 'boolean'
    },
    {
      id: 'maxConversationsPerAgent',
      name: '客服最大会话数',
      description: '单个客服同时处理的最大会话数',
      value: 5,
      type: 'number'
    },
    {
      id: 'defaultLanguage',
      name: '默认语言',
      description: '系统默认显示语言',
      value: 'zh-CN',
      type: 'select',
      options: [
        { value: 'zh-CN', label: '简体中文' },
        { value: 'en-US', label: 'English' },
        { value: 'ja-JP', label: '日本語' }
      ]
    },
    {
      id: 'sessionTimeout',
      name: '会话超时时间',
      description: '空闲会话自动结束的时间（分钟）',
      value: 30,
      type: 'number'
    }
  ];

  // 通知设置选项
  notificationSettings: SettingOption[] = [
    {
      id: 'notifyNewConversation',
      name: '新对话通知',
      description: '收到新对话时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notifyMessageReceived',
      name: '新消息通知',
      description: '收到新消息时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notifyTransferRequest',
      name: '转接请求通知',
      description: '收到转接请求时发送通知',
      value: true,
      type: 'boolean'
    },
    {
      id: 'notificationSound',
      name: '通知声音',
      description: '收到通知时播放声音',
      value: true,
      type: 'boolean'
    }
  ];

  // 保存设置
  saveSettings(settings: SettingOption[]) {
    console.log('保存设置:', settings);
    // 这里应该发送请求到服务器保存设置
    // 模拟保存成功
    alert('设置已保存！');
  }

  // 恢复默认设置
  restoreDefaults(settings: SettingOption[]) {
    if (confirm('确定要恢复默认设置吗？这将丢失所有自定义设置。')) {
      // 恢复默认值的逻辑
      console.log('恢复默认设置');
      alert('已恢复默认设置！');
    }
  }

  // 获取当前选中的设置组
  getCurrentSettings(): SettingOption[] {
    switch (this.selectedTabIndex) {
      case 0:
        return this.systemSettings;
      case 1:
        return this.notificationSettings;
      default:
        return [];
    }
  }

  // 处理设置值变更
  onSettingChange(setting: SettingOption, event: any) {
    setting.value = event.target?.checked ?? event.target?.value ?? event;
  }
}