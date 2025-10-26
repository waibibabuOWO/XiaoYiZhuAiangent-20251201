import { Component, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../services/product.service';
import { ConversationService } from '../../services/conversation.service';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit {
  @Input() productId: string = '';
  product: Product | null = null;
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
    this.productService.getProductById(this.productId).subscribe({
      next: (product) => {
        this.product = product;
        this.initializeSelectedSpecs();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load product detail:', err);
        this.error = '加载产品详情失败';
        this.isLoading = false;
      }
    });
  }

  initializeSelectedSpecs(): void {
    if (this.product?.specs) {
      Object.keys(this.product.specs).forEach(key => {
        const specOptions = this.product.specs![key];
        if (Array.isArray(specOptions) && specOptions.length > 0) {
          this.selectedSpecs[key] = specOptions[0];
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
      this.conversationService.createProductRelatedConversation(this.product.id).subscribe({
        next: (conversationId) => {
          this.router.navigate(['/chat', conversationId], {
            state: { product: this.product }
          });
        },
        error: (err) => {
          console.error('Failed to create conversation:', err);
          // 处理错误
        }
      });
    }
  }

  onAddToFavorites(): void {
    if (this.product) {
      this.productService.toggleFavorite(this.product.id).subscribe({
        next: () => {
          if (this.product) {
            this.product.isFavorite = !this.product.isFavorite;
          }
        },
        error: (err) => {
          console.error('Failed to toggle favorite:', err);
          // 处理错误
        }
      });
    }
  }
}