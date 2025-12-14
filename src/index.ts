#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import {
  highwayConditionsTool,
  handleHighwayConditions,
} from './tools/highway-conditions.js';
import {
  regionalConditionsTool,
  handleRegionalConditions,
} from './tools/regional-conditions.js';
import {
  roadClosuresTool,
  handleRoadClosures,
} from './tools/road-closures.js';
import {
  weatherAlertsTool,
  handleWeatherAlerts,
} from './tools/weather-alerts.js';

const server = new Server(
  {
    name: 'drivebc-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      highwayConditionsTool,
      regionalConditionsTool,
      roadClosuresTool,
      weatherAlertsTool,
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    let result: string;

    switch (name) {
      case 'get_highway_conditions':
        result = await handleHighwayConditions(args as any);
        break;

      case 'get_regional_conditions':
        result = await handleRegionalConditions(args as any);
        break;

      case 'get_road_closures':
        result = await handleRoadClosures(args as any);
        break;

      case 'get_weather_alerts':
        result = await handleWeatherAlerts(args as any);
        break;

      default:
        throw new Error(`Unknown tool: ${name}`);
    }

    return {
      content: [
        {
          type: 'text',
          text: result,
        },
      ],
    };
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : 'Unknown error occurred';
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('DriveBC MCP Server running on stdio');
}

main().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
