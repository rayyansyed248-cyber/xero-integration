import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ContactsService } from './contacts.service';

@Controller('contacts')
export class ContactsController {
  constructor(private contactsService: ContactsService) {}

  @Get()
  async findAll(@Query('tenantId') tenantId: string) {
    if (!tenantId) throw new Error('TenantId is required');

    return this.contactsService.getContacts(tenantId);
  }

  @Post()
  async create(
    @Query('tenantId') tenantId: string,
    @Body() contactData: { Name: string; EmailAddress?: string },
  ) {
    if (!tenantId) throw new Error('TenantId is required');
    if (!contactData?.Name) throw new Error('Contact Name is required');

    return this.contactsService.createContact(tenantId, contactData);
  }
}
