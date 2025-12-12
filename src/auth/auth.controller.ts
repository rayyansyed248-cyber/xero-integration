/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Controller, Get, Query, Res } from '@nestjs/common';
import express from 'express';
import { AuthService } from './auth.service';
import axios from 'axios';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Get('login')
  login(@Res() res: express.Response) {
    const authUrl = this.authService.getAuthUrl('demo_state');

    res.redirect(authUrl);
  }

  // @Get('callback')
  // async callBack(
  //   @Query('code') code: string,
  //   @Query('state') state: string,
  //   @Res() res: express.Response,
  // ) {
  //   try {
  //     if (state !== 'demo_state') throw new Error('Invalid Satt');

  //     const response = await axios.post(
  //       'https://identity.xero.com/connect/token',
  //       new URLSearchParams({
  //         grant_type: 'authorization_code',
  //         code,
  //         redirect_uri: String(
  //           this.authService.configService.get('XERO_REDIRECT_URI') ?? '',
  //         ),
  //         client_id: String(
  //           this.authService.configService.get('XERO_CLIENT_ID') ?? '',
  //         ),
  //         client_secret: String(
  //           this.authService.configService.get('XERO_CLIENT_SECRET') ?? '',
  //         ),
  //       }),
  //       {
  //         headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  //       },
  //     );

  //     console.log('Response Data:', response.data); // Debugging line
  //     const { access_token } = response.data;

  //     const tenantId = await this.authService.getTenantId(access_token);

  //     console.log('Obtained tenantId:', tenantId); // Debugging line
  //     console.log('Authorization code:', code); // Debugging line

  //     await this.authService.exchangeCodeForTokens(code, tenantId);
  //     console.log('Callback successful, tenantId:', tenantId); // Debug
  //     res.redirect(`/contacts?tenantId=${tenantId}`); // Pass tenantId in redirect
  //   } catch (error) {
  //     console.error('Callback error:', error); // Debug
  //     res.status(500).send(`Authentication failed: ${error.message}`);
  //   }
  // }

  @Get('callback')
  async callBack(
    @Query('code') code: string,
    @Query('state') state: string,
    @Res() res: express.Response,
  ) {
    try {
      if (state !== 'demo_state') throw new Error('Invalid State');

      // Only call your service once
      const tenantId = '5189298a-abc1-4d70-8451-7a66a0a4d415'; // Replace with actual (e.g., from /Connections endpoint)

      const response = await this.authService.exchangeCodeForTokens(
        code,
        tenantId,
      );
      console.log('Callback successful, tenantId:', tenantId); // Debug
      console.log('Response Data:', response); // Debugging line
      res.redirect(`/invoices?tenantId=${tenantId}`);
    } catch (error) {
      console.error('Callback error:', error);
      res.status(500).send(`Authentication failed: ${error.message}`);
    }
  }
}
