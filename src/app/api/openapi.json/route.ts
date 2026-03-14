import { NextResponse } from 'next/server'

const spec = {
  openapi: '3.0.0',
  info: {
    title: 'CreatorFind API',
    description: 'Discover MENA & Africa content creators with verified contact info. Use natural language search to find creators by niche, country, platform, and follower count.',
    version: '1.0.0',
  },
  servers: [
    { url: process.env.NEXT_PUBLIC_APP_URL || 'https://creatorfind.com' },
  ],
  paths: {
    '/api/creators/search': {
      post: {
        operationId: 'searchCreators',
        summary: 'Search for content creators',
        description: 'Search for MENA/Africa content creators using natural language or structured filters.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  query: { type: 'string', description: 'Natural language search query' },
                  filters: {
                    type: 'object',
                    properties: {
                      niches: { type: 'array', items: { type: 'string' } },
                      countries: { type: 'array', items: { type: 'string' } },
                      platforms: { type: 'array', items: { type: 'string' } },
                      follower_min: { type: 'integer' },
                      follower_max: { type: 'integer' },
                      engagement_min: { type: 'number' },
                    },
                  },
                  page: { type: 'integer', default: 1 },
                  pageSize: { type: 'integer', default: 20 },
                },
              },
            },
          },
        },
        responses: {
          '200': {
            description: 'Search results',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    creators: { type: 'array', items: { $ref: '#/components/schemas/CreatorSearchResult' } },
                    total: { type: 'integer' },
                    page: { type: 'integer' },
                    totalPages: { type: 'integer' },
                  },
                },
              },
            },
          },
        },
        security: [{ BearerAuth: [] }],
      },
    },
    '/api/creators/{id}': {
      get: {
        operationId: 'getCreatorProfile',
        summary: 'Get creator profile',
        description: 'Get detailed profile for a specific creator.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Creator profile' },
          '404': { description: 'Creator not found' },
        },
        security: [{ BearerAuth: [] }],
      },
    },
    '/api/creators/{id}/unlock': {
      post: {
        operationId: 'unlockCreatorContact',
        summary: 'Unlock creator contact info',
        description: 'Spend 1 credit to reveal a creator\'s contact information.',
        parameters: [
          { name: 'id', in: 'path', required: true, schema: { type: 'string', format: 'uuid' } },
        ],
        responses: {
          '200': { description: 'Creator with contact info' },
          '400': { description: 'Insufficient credits or no contact info' },
          '401': { description: 'Authentication required' },
        },
        security: [{ BearerAuth: [] }],
      },
    },
    '/api/credits/balance': {
      get: {
        operationId: 'getCreditBalance',
        summary: 'Get credit balance',
        description: 'Check current credit balance and plan.',
        responses: {
          '200': {
            description: 'Credit balance',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    balance: { type: 'integer' },
                    canUnlock: { type: 'boolean' },
                    plan: { type: 'string' },
                  },
                },
              },
            },
          },
        },
        security: [{ BearerAuth: [] }],
      },
    },
  },
  components: {
    schemas: {
      CreatorSearchResult: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          display_name: { type: 'string' },
          username: { type: 'string' },
          bio: { type: 'string' },
          country: { type: 'string' },
          country_name: { type: 'string' },
          primary_niche: { type: 'string' },
          platforms: { type: 'array', items: { type: 'object' } },
          max_followers: { type: 'integer' },
          avg_engagement_rate: { type: 'number' },
          has_contact_info: { type: 'boolean' },
          is_unlocked: { type: 'boolean' },
        },
      },
    },
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        description: 'Your CreatorFind API key',
      },
    },
  },
}

export async function GET() {
  return NextResponse.json(spec)
}
