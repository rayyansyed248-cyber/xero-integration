import { Controller, Get, Query } from '@nestjs/common';
import { InvoicesService } from './invoices.service';

@Controller('invoices')
export class InvoicesController {
  constructor(private invoicesService: InvoicesService) {}

  @Get()
  async findAll(@Query('tenantId') tenantId: string) {
    if (!tenantId) throw new Error('Tenant ID is required');

    return this.invoicesService.getInvoices(tenantId);
  }
}
