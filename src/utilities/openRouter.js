export const openRouterConfig = {
    apiKey: process.env.OPENAI_API_KEY,
    baseUrl: 'https://openrouter.ai/api/v1',
    endpoints: {
      convert: '/convert',
      templates: '/templates'
    }
  };