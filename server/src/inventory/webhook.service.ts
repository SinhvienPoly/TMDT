import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(private readonly httpService: HttpService) {}

  async sendLowStockAlert(variantSku: string, availableQty: number) {
    const webhookUrl = process.env.WEBHOOK_URL; // Cấu hình trong .env
    if (!webhookUrl) return;

    const payload = {
      text: `⚠️ **CẢNH BÁO TỒN KHO THẤP**`,
      variant: variantSku,
      currentQuantity: availableQty,
      timestamp: new Date().toISOString(),
    };

    try {
      await lastValueFrom(this.httpService.post(webhookUrl, payload));
      this.logger.log(`Đã gửi cảnh báo cho SKU: ${variantSku}`);
    } catch (error: unknown) {
      // Ép kiểu an toàn để log lỗi
      const err = error as Error;
      this.logger.error(`Lỗi gửi webhook: ${err.message}`);
    }
  }
}
