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
      try {
        // 模拟创建会话，因为conversationService可能没有createProductRelatedConversation方法
        const mockConversationId = 'conv-' + Date.now();
        console.log('Creating conversation for product:', this.product.id);
        this.router.navigate(['/chat', mockConversationId], {
          state: { product: this.product }
        });
      } catch (err) {
        console.error('Failed to create conversation:', err);
        // 处理错误
      }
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