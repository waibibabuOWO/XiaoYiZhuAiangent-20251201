import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MerchantGroupChatsComponent } from './group-chats/merchant-group-chats.component';
import { MerchantGroupChatDetailsComponent } from './group-chats/merchant-group-chat-details.component';

const routes: Routes = [
  {
    path: 'merchant',
    children: [
      {
        path: 'group-chats',
        component: MerchantGroupChatsComponent,
        data: { roles: ['shop_owner'] }
      },
      {
        path: 'group-chats/:id',
        component: MerchantGroupChatDetailsComponent,
        data: { roles: ['shop_owner'] }
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MerchantRoutingModule { }
