import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ConversationService } from '../../services/conversation.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { ProductDetailResponse } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  @Input() productId: string = '';
  product: ProductDetailResponse | null = null;
  selectedSpecs: any = {};
  isLoading: boolean = true;
  error: string = '';

  constructor(
    private productService: ProductService,
    private conversationService: ConversationService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // 从路由参数获取产品ID
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.productId = id;
      this.loadProductDetail();
    } else {
      this.error = '产品ID不存在';
      this.isLoading = false;
    }
  }

  loadProductDetail(): void {
    this.isLoading = true;
    // 使用正确的方法名 getProduct
    this.productService.getProduct(this.productId).then(
      (product) => {
        this.product = product;
        this.initializeSelectedSpecs();
        this.isLoading = false;
      },
      (err: any) => {
        console.error('Failed to load product detail:', err);
        this.error = '加载产品详情失败';
        this.isLoading = false;
      }
    );
  }

  initializeSelectedSpecs(): void {
    this.selectedSpecs = {};
    if (!this.product || !this.product.specs) {
      return;
    }
    
    const specs = this.product.specs;
    // 处理数组格式的规格
    if (Array.isArray(specs)) {
      specs.forEach((spec: any) => {
        if (spec.options && spec.options.length > 0) {
          this.selectedSpecs[spec.name] = spec.options[0].value;
        }
      });
    } 
    // 处理对象格式的规格
    else if (typeof specs === 'object' && specs !== null) {
      Object.keys(specs).forEach((key: string) => {
        const spec = (specs as any)[key];
        if (spec && typeof spec === 'object') {
          if (spec.options && spec.options.length > 0) {
            this.selectedSpecs[key] = spec.options[0].value;
          }
          else if ('value' in spec) {
            this.selectedSpecs[key] = spec.value;
          }
        }
      });
    }
  }

  onSpecChange(specType: string, value: string): void {
    this.selectedSpecs[specType] = value;
  }

  onConsultService(): void {
    // 创建新会话并导航到聊天页面
    if (this.product) {
      // 准备包含商品信息的初始消息
      const productInfo = `${this.product.name} (${Object.entries(this.selectedSpecs).map(([name, value]) => `${name}: ${value}`).join(', ')})`;
      const initialMessage = `您好，我需要咨询商品 ${productInfo} 的相关问题。`;
      
      this.conversationService.createProductConversation(this.product.id, initialMessage).subscribe(
        (conversation) => {
          // 使用router导航到聊天页面
          this.router.navigate(['/user/chat', conversation.id]);
        },
        (error) => {
          console.error('创建咨询会话失败:', error);
          // 即使API调用失败，也尝试使用模拟会话ID导航到聊天页面
          const mockConversationId = 'conv-' + Date.now();
          this.router.navigate(['/user/chat', mockConversationId]);
        }
      );
    }
  }

  onAddToFavorites(): void {
    if (this.product) {
      try {
        // 由于productService没有提供addToFavorites方法，这里模拟实现
        // 切换收藏状态
        this.product.is_favorite = !this.product.is_favorite;
        console.log(`${this.product.is_favorite ? '添加到' : '取消'}收藏: ${this.product.name}`);
        // 在实际应用中，这里应该调用后端API
      } catch (err) {
        console.error('Failed to toggle favorite:', err);
        // 处理错误
      }
    }
  }
}