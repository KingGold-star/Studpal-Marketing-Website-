export interface BotIdProtectedRoute {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | '*';
  advancedOptions?: {
    checkLevel?: 'deepAnalysis' | 'basic';
  };
}

/**
 * Single source of truth for routes protected by Vercel BotID.
 * Every server endpoint calling `checkBotId()` MUST be listed here
 * so `initBotId()` attaches the required verification headers on the client.
 */
export const BOTID_PROTECTED_ROUTES: BotIdProtectedRoute[] = [
  {
    path: '/api/contact',
    method: 'POST',
  },
];
