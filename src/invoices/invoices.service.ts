/* eslint-disable @typescript-eslint/no-unsafe-return */
import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { AuthService } from 'src/auth/auth.service';

@Injectable()
export class InvoicesService {
  constructor(private authService: AuthService) {}

  async getInvoices(tenantId: string) {
    const accessToken = await this.authService.getAccessToken(tenantId);

    console.log('Using access token in invoice controller:', accessToken); // Debug log

    try {
      interface XeroInvoicesResponse {
        Invoices: any[]; // Replace 'any' with your Invoice type if available
        [key: string]: unknown;
      }

      const response = await axios.get<XeroInvoicesResponse>(
        'https://api.xero.com/api.xro/2.0/Invoices',
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'xero-tenant-id': tenantId,
          },
          params: { page: 1, pageSize: 10 }, // Basic pagination
        },
      );
      console.log('Xero Invoices Response:', response.data); // Debug log
      return response.data.Invoices;
    } catch (error) {
      throw new Error(`Failed to fetch invoices: ${error}`);
    }
  }
}
