/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import axios from 'axios';
import { ConfigService } from '@nestjs/config';
import { Token } from '../token/token.entity';

@Injectable()
export class AuthService {
  private readonly xeroBaseUrl = 'https://api.xero.com';
  private readonly tokenUrl = 'https://identity.xero.com/connect/token';

  constructor(
    @InjectRepository(Token)
    private tokenRepo: Repository<Token>,
    public configService: ConfigService,
  ) {}

  // Step 1: Generate auth URL for redirect

  getAuthUrl(state: string = 'demo_state'): string {
    const params = new URLSearchParams({
      response_type: 'code',
      client_id: String(this.configService.get('XERO_CLIENT_ID') ?? ''),
      redirect_uri: String(this.configService.get('XERO_REDIRECT_URI') ?? ''),
      scope:
        'openid profile email accounting.contacts accounting.transactions offline_access',
      state: String(state),
    });

    return `https://login.xero.com/identity/connect/authorize?${params.toString()}`;
  }

  async exchangeCodeForTokens(code: string, tenantId: string): Promise<Token> {
    const response = await axios.post(
      this.tokenUrl,
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: String(this.configService.get('XERO_REDIRECT_URI') ?? ''),
        client_id: String(this.configService.get('XERO_CLIENT_ID') ?? ''),
        client_secret: String(
          this.configService.get('XERO_CLIENT_SECRET') ?? '',
        ),
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    );

    console.log('Response from token exchange:', response.data); // Debugging line

    const { access_token, id_token, expires_in } = response.data;

    console.log('In service file', access_token, id_token, expires_in);

    let token = await this.tokenRepo.findOne({ where: { userId: tenantId } });

    console.log('Existing token:', token);

    if (token) {
      token.accessToken = access_token;
      token.refreshToken = id_token;
      token.expiresAt = new Date(Date.now() + expires_in * 1000);
    } else {
      token = this.tokenRepo.create({
        userId: tenantId,
        accessToken: access_token,
        refreshToken: id_token,
        expiresAt: new Date(Date.now() + expires_in * 1000),
      });
    }

    return this.tokenRepo.save(token);
  }

  async refreshToken(tenantId: string): Promise<Token> {
    const token = await this.tokenRepo.findOne({ where: { userId: tenantId } });

    if (!token || new Date() < token.expiresAt) {
      throw new Error('Token not expired ot not found');
    }

    const response = await axios.post(
      this.tokenUrl,
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: token.refreshToken,
        client_id: String(this.configService.get('XERO_CLIENT_ID') ?? ''),
        client_secret: String(
          this.configService.get('XERO_CLIENT_SECRET') ?? '',
        ),
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      },
    );

    const { access_token, refresh_token, expires_in } = response.data;

    token.accessToken = access_token;
    token.refreshToken = refresh_token;
    token.expiresAt = new Date(Date.now() + expires_in * 1000);

    return this.tokenRepo.save(token);
  }

  async getAccessToken(tenantId: string): Promise<string> {
    let token = await this.tokenRepo.findOne({ where: { userId: tenantId } });

    if (token && token.expiresAt && token.expiresAt < new Date()) {
      token = await this.refreshToken(tenantId);
    }

    console.log('Retrieved token for invoices in auth controller:', token);

    return token?.accessToken ?? '';
  }

  async getTenantId(accessToken: string): Promise<string> {
    try {
      const response = await axios.get('https://api.xero.com/connections', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Tenants Connections Response:', response.data); // Debugging line

      type Tenant = { tenantId: string };
      const tenants: Tenant[] = response.data;

      if (!Array.isArray(tenants) || tenants.length === 0)
        throw new Error('No tenants found');
      return tenants[0].tenantId;
    } catch (error: any) {
      throw new Error(`Failed to fetch tenant: ${error?.message}`);
    }
  }
}
