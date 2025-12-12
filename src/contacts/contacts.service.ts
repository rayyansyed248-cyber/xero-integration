/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { BadRequestException, Injectable } from '@nestjs/common';
import { AuthService } from 'src/auth/auth.service';
import axios from 'axios';

@Injectable()
export class ContactsService {
  constructor(private authService: AuthService) {}

  async getContacts(tenantId: string): Promise<any[]> {
    const accessToken = await this.authService.getAccessToken(tenantId);

    // const accessToken =
    //   'eyJhbGciOiJSUzI1NiIsImtpZCI6IjFDQUY4RTY2NzcyRDZEQzAyOEQ2NzI2RkQwMjYxNTgxNTcwRUZDMTkiLCJ0eXAiOiJKV1QiLCJ4NXQiOiJISy1PWm5jdGJjQW8xbkp2MENZVmdWY09fQmsifQ.eyJuYmYiOjE3NTkyNDQ2NzIsImV4cCI6MTc1OTI0NjQ3MiwiaXNzIjoiaHR0cHM6Ly9pZGVudGl0eS54ZXJvLmNvbSIsImF1ZCI6Imh0dHBzOi8vaWRlbnRpdHkueGVyby5jb20vcmVzb3VyY2VzIiwiY2xpZW50X2lkIjoiRDgxOUI0OEJDOTIxNDE3Njk4NkFERUM1NDNEMDI5MDUiLCJzdWIiOiI0NzVlZTdmYjNiNjI1YWY1YWRiYjFiMzE3MWRhNjBkMSIsImF1dGhfdGltZSI6MTc1OTI0NDI0OSwieGVyb191c2VyaWQiOiI3Y2FlYTg3NC03ODQ5LTRlYTItYmRjMS0yOWVmYTljYTc1N2YiLCJnbG9iYWxfc2Vzc2lvbl9pZCI6ImViMmFjMjg3MDcyNzQyMWVhNTdlOGY4Zjg2M2ZmOTA4Iiwic2lkIjoiZWIyYWMyODcwNzI3NDIxZWE1N2U4ZjhmODYzZmY5MDgiLCJhdXRoZW50aWNhdGlvbl9ldmVudF9pZCI6IjNlYjVmYzA3LWFlOWItNDA2OS05MmM5LTM5NDZiNTdjYTEwYiIsImp0aSI6IkRDMDJEOTUyNzc3RTE1RkRFQjI1REE3QjJEMEEzMTkyIiwic2NvcGUiOlsiZW1haWwiLCJwcm9maWxlIiwib3BlbmlkIiwiYWNjb3VudGluZy5jb250YWN0cy5yZWFkIl0sImFtciI6WyJsZWdhY3kiXX0.quTkT7TsApkHkeddFUIAoSU2PUSl_O5ba-DvJhQel3KbksJ_YYTEr2Gu3pvUQex9GAT6nrlpixm6c92r4F9fwa2IYWOKRJNfVC3JAbyauJrvKnFIH_DZN2msQJp2zieJZKqzhWLTvwoAjICDFaMAp9RZFD5bYimYbacFixm2O8AcNQ9Y_tNZbQaukEcEO3rPhBedPj3Gln8LjpbXxPukhGcNbCGwT4HVSBAbI895OgI11KL-6VRgL9Vc3H4svheLaiSK5M6VqYfJINHeRQmJFZoNyOZcPRlIKKZ7zxp85JgX0uENn0rzBvwCfXxtrS9Hhzi-vcdnKxjzqC4e2nChIw';

    interface XeroContactsResponse {
      Contacts: any[];
      [key: string]: unknown;
    }

    try {
      const response = await axios.get<XeroContactsResponse>(
        `${this.authService['xeroBaseUrl']}/api.xro/2.0/Contacts`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'xero-tenant-id': tenantId, // Required for multi-tenant
          },
        },
      );
      return response.data.Contacts;
    } catch (error: any) {
      if (error.response?.status === 401) {
        throw new BadRequestException('Unauthorized: Invalid or expired token');
      }

      throw error;
    }
  }

  async createContact(
    tenantId: string,
    contactData: { Name: string; EmailAddress?: string },
  ) {
    const accessToken = await this.authService.getAccessToken(tenantId);

    try {
      const response = await axios.post(
        'https://api.xero.com/api.xro/2.0/Contacts',
        { Contacts: [contactData] },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
            'xero-tenant-id': tenantId, // Required for multi-tenant
          },
        },
      );

      console.log('Create Contact Response:', response.data);

      return response.data.Contacts && response.data.Contacts.length > 0
        ? (response.data.Contacts[0] as { Name: string; EmailAddress?: string })
        : null;
    } catch (error: any) {
      throw new Error('Failed to create contact: ' + error);
    }
  }
}
