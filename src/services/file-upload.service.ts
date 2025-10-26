import { Injectable } from '@angular/core';
import { environment } from '../environments/environment';
import { STORAGE_KEYS, MAX_FILE_SIZE, ALLOWED_FILE_TYPES, ERROR_MESSAGES } from '../shared/constants';
import { Observable, Subject } from 'rxjs';

interface UploadProgress {
  loaded: number;
  total: number;
  progress: number; // 0-100
  file: File;
}

interface UploadResult {
  success: boolean;
  url?: string;
  thumbnailUrl?: string;
  filename: string;
  fileSize: number;
  fileType: string;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})
export class FileUploadService {
  private uploadProgressSubject = new Subject<UploadProgress>();
  public uploadProgress$ = this.uploadProgressSubject.asObservable();

  /**
   * 上传单个文件
   * @param file 要上传的文件
   * @param type 文件类型分类 ('image', 'document', 'any')
   */
  uploadFile(file: File, type: 'image' | 'document' | 'any' = 'any'): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      // 验证文件大小
      if (file.size > MAX_FILE_SIZE) {
        const error = ERROR_MESSAGES.FILE_TOO_LARGE;
        console.error(error);
        return reject({ success: false, filename: file.name, fileSize: file.size, fileType: file.type, error });
      }

      // 验证文件类型
      const allowedTypes = this.getAllowedTypes(type);
      if (!allowedTypes.includes(file.type) && type !== 'any') {
        const error = ERROR_MESSAGES.INVALID_FILE_TYPE;
        console.error(error);
        return reject({ success: false, filename: file.name, fileSize: file.size, fileType: file.type, error });
      }

      // 在实际项目中，这里应该发送文件到服务器
      // 模拟上传过程
      this.simulateUpload(file).then(result => {
        resolve(result);
      }).catch(error => {
        reject(error);
      });
    });
  }

  /**
   * 上传多个文件
   * @param files 要上传的文件列表
   * @param type 文件类型分类
   */
  uploadMultipleFiles(files: File[], type: 'image' | 'document' | 'any' = 'any'): Promise<UploadResult[]> {
    const uploadPromises = files.map(file => this.uploadFile(file, type));
    return Promise.allSettled(uploadPromises).then(results => {
      return results.map((result, index) => {
        const file = files[index];
        if (result.status === 'fulfilled') {
          return result.value;
        } else {
          return {
            success: false,
            filename: file.name,
            fileSize: file.size,
            fileType: file.type,
            error: result.reason?.error || '上传失败'
          };
        }
      });
    });
  }

  /**
   * 检查文件类型是否被允许
   * @param file 文件
   * @param type 文件类型分类
   */
  isValidFileType(file: File, type: 'image' | 'document' | 'any' = 'any'): boolean {
    if (type === 'any') {
      return true;
    }
    const allowedTypes = this.getAllowedTypes(type);
    return allowedTypes.includes(file.type);
  }

  /**
   * 获取允许的文件类型
   * @param type 文件类型分类
   */
  private getAllowedTypes(type: 'image' | 'document' | 'any'): string[] {
    switch (type) {
      case 'image':
        return ALLOWED_FILE_TYPES.IMAGES;
      case 'document':
        return ALLOWED_FILE_TYPES.DOCUMENTS;
      default:
        return ALLOWED_FILE_TYPES.ALL;
    }
  }

  /**
   * 模拟文件上传过程
   * 实际项目中应该替换为真实的文件上传API调用
   */
  private simulateUpload(file: File): Promise<UploadResult> {
    return new Promise((resolve) => {
      let loaded = 0;
      const total = file.size;
      const chunkSize = 1024 * 100; // 100KB chunks
      
      const simulateProgress = () => {
        loaded += chunkSize;
        if (loaded > total) {
          loaded = total;
        }
        
        const progress = Math.round((loaded / total) * 100);
        
        this.uploadProgressSubject.next({
          loaded,
          total,
          progress,
          file
        });
        
        if (loaded < total) {
          setTimeout(simulateProgress, 100);
        } else {
          // 上传完成，返回模拟结果
          setTimeout(() => {
            resolve({
              success: true,
              url: `/uploads/${file.name}`,
              thumbnailUrl: this.isImageFile(file.type) ? `/uploads/thumbnails/${file.name}` : undefined,
              filename: file.name,
              fileSize: file.size,
              fileType: file.type
            });
          }, 500);
        }
      };
      
      // 开始模拟上传
      setTimeout(simulateProgress, 100);
    });
  }

  /**
   * 判断是否为图片文件
   */
  private isImageFile(mimeType: string): boolean {
    return mimeType.startsWith('image/');
  }

  /**
   * 获取文件的显示名称（限制长度）
   */
  getDisplayName(filename: string, maxLength: number = 20): string {
    if (filename.length <= maxLength) {
      return filename;
    }
    
    const extensionIndex = filename.lastIndexOf('.');
    if (extensionIndex === -1) {
      return filename.substring(0, maxLength) + '...';
    }
    
    const extension = filename.substring(extensionIndex);
    const name = filename.substring(0, extensionIndex);
    const availableLength = maxLength - extension.length - 3;
    
    return name.substring(0, availableLength) + '...' + extension;
  }

  /**
   * 格式化文件大小显示
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * 从Base64字符串创建Blob对象
   */
  base64ToBlob(base64: string, mimeType: string): Blob {
    const byteCharacters = atob(base64.split(',')[1]);
    const byteNumbers = new Array(byteCharacters.length);
    
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
  }

  /**
   * 生成文件的缩略图（仅图片）
   */
  generateThumbnail(file: File, maxWidth: number = 150, maxHeight: number = 150): Promise<string> {
    return new Promise((resolve, reject) => {
      if (!this.isImageFile(file.type)) {
        reject(new Error('非图片文件无法生成缩略图'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height *= maxWidth / width;
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width *= maxHeight / height;
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL(file.type));
          } else {
            reject(new Error('无法创建Canvas上下文'));
          }
        };
        img.onerror = () => reject(new Error('图片加载失败'));
        img.src = event.target?.result as string;
      };
      reader.onerror = () => reject(new Error('文件读取失败'));
      reader.readAsDataURL(file);
    });
  }
}