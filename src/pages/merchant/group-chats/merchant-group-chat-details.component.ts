import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatListModule } from '@angular/material/list';
import { GroupChatService } from '../../../services/group-chat.service';
import { AuthService } from '../../../services/auth.service';
import { GroupChat, GroupChatMessage, GroupChatMember } from '../../../models/group-chat.model';

@Component({
  selector: 'app-merchant-group-chat-details',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatProgressSpinnerModule,
    MatListModule
  ],
  templateUrl: './merchant-group-chat-details.component.html',
  styleUrls: ['./merchant-group-chat-details.component.css']
})
export class MerchantGroupChatDetailsComponent implements OnInit, OnDestroy {
  groupChatId: string;
  groupChat: GroupChat = {
    _id: '',
    name: '',
    product_name: '',
    description: '',
    shop_id: '',
    merchant_id: '',
    members: [],
    owner_id: '',
    owner_type: 'merchant',
    status: 'active',
    visibility: 'public',
    join_method: 'open',
    welcome_message: '',
    max_members: 0,
    current_promotions: [],
    coupons: [],
    ai_settings: undefined,
    statistics: {
      total_members: 0,
      active_members: 0,
      merchant_message_count: 0,
      customer_message_count: 0,
      ai_message_count: 0,
      total_messages: 0
    },
    settings: {
      allow_merchant_message: true,
      allow_user_message: true,
      ai_enabled: false
    },
    created_at: new Date(),
    updated_at: new Date(),
    unread_count: 0
  };
  messages: GroupChatMessage[] = [];
  loading: boolean = false;
  error: string | null = null;
  newMessage: string = '';
  isSending: boolean = false;
  showSettings: boolean = false;
  showCouponsModal: boolean = false;
  newCoupon: any = {
    coupon_id: '',
    name: '',
    description: '',
    discount: 0,
    start_time: new Date().toISOString().split('T')[0],
    end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'active'
  };

  private subscriptions: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private groupChatService: GroupChatService,
    private authService: AuthService
  ) {
    this.groupChatId = this.route.snapshot.paramMap.get('id') || '';
  }

  ngOnInit(): void {
    // 验证用户是否为商家
    if (this.authService.getUser()?.role !== 'shop_owner') {
      this.router.navigate(['/']);
      return;
    }

    if (!this.groupChatId) {
      this.router.navigate(['/merchant/group-chats']);
      return;
    }

    this.loadGroupChatDetails();
    this.loadGroupMessages();
  }

  loadGroupChatDetails(): void {
    this.loading = true;
    this.error = null;

    this.subscriptions.add(
      this.groupChatService.getGroupChatDetail(this.groupChatId).subscribe(
        (groupChat: GroupChat) => {
          this.groupChat = groupChat;
          this.loading = false;
        },
        (error: any) => {
          this.error = error.message || '加载群聊详情失败';
          this.loading = false;
          console.error('Error loading group chat details:', error);
        }
      )
    );
  }

  loadGroupMessages(): void {
    this.loading = true;
    this.error = null;

    this.subscriptions.add(
      this.groupChatService.getGroupChatMessages(this.groupChatId).subscribe(
        (messages) => {
          this.messages = messages;
          this.loading = false;
        },
        (error) => {
          this.error = '加载消息失败';
          this.loading = false;
          console.error('Error loading group chat messages:', error);
        }
      )
    );
  }

  sendMessage(event?: Event): void {
    // 如果是键盘事件且按下了shift键，则不发送消息
    if (event && (event as KeyboardEvent).shiftKey) {
      return;
    }
    if (!this.newMessage?.trim() || !this.groupChatId || this.isSending) {
      return;
    }

    const message = this.newMessage;
    this.newMessage = '';
    this.isSending = true;

    this.subscriptions.add(
      this.groupChatService.sendGroupChatMessage(this.groupChatId, message).subscribe(
        (sentMessage: GroupChatMessage) => {
          this.messages.push(sentMessage);
          this.isSending = false;
          this.scrollToBottom();
        },
        (error: any) => {
          this.error = error.message || '发送消息失败';
          this.isSending = false;
          this.newMessage = message;
          console.error('Error sending message:', error);
        }
      )
    );
  }

  updateGroupChatSettings(): void {
    if (!this.groupChatId || !this.groupChat?.settings) return;

    this.loading = true;

    this.subscriptions.add(
      this.groupChatService.updateGroupChatSettings(this.groupChatId, this.groupChat.settings).subscribe(
        () => {
          this.loadGroupChatDetails();
          this.showSettings = false;
          this.loading = false;
        },
        (error) => {
          this.error = '更新设置失败';
          this.loading = false;
          console.error('Failed to update settings:', error);
        }
      )
    );
  }

  addCoupon(): void {
    if (!this.groupChatId || !this.newCoupon.coupon_id || !this.newCoupon.name || !this.newCoupon.discount) {
      this.error = '请填写完整的优惠券信息';
      return;
    }

    this.loading = true;

    this.subscriptions.add(
      this.groupChatService.addCouponToGroupChat(this.groupChatId, [this.newCoupon]).subscribe(
        () => {
          this.loadGroupChatDetails();
          this.showCouponsModal = false;
          this.resetNewCoupon();
          this.loading = false;
        },
        (error) => {
          this.error = '添加优惠券失败';
          this.loading = false;
          console.error('Error adding coupon:', error);
        }
      )
    );
  }

  viewMemberDetails(memberId: string): void {
    // 可以添加查看成员详情的逻辑
    console.log('View member details:', memberId);
  }

  closeSettings(): void {
    this.showSettings = false;
  }

  openCouponsModal(): void {
    this.showCouponsModal = true;
  }

  closeCouponsModal(): void {
    this.showCouponsModal = false;
    this.resetNewCoupon();
  }

  resetNewCoupon(): void {
    this.newCoupon = {
      coupon_id: '',
      name: '',
      description: '',
      discount: 0,
      start_time: new Date().toISOString().split('T')[0],
      end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'active'
    };
  }

  backToGroupChats(): void {
    this.router.navigate(['/merchant/group-chats']);
  }

  scrollToBottom() {
    try {
      const messageContainer = document.querySelector('.chat-messages-container');
      if (messageContainer) {
        messageContainer.scrollTop = messageContainer.scrollHeight;
      }
    } catch (error) {
      console.error('Failed to scroll to bottom:', error);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}
