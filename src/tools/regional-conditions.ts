import { getEvents } from '../api/client.js';
import { findRegionId, BC_REGIONS } from '../api/constants.js';
import { formatEventList } from '../utils/formatters.js';
import type { EventQueryParams, EventType } from '../api/types.js';

export const regionalConditionsTool = {
  name: 'get_regional_conditions',
  description: 'Get road conditions and events for a specific BC region. Useful for planning trips within a geographic area.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      region: {
        type: 'string',
        description: `BC region name. Options: ${Object.keys(BC_REGIONS).join(', ')}`,
      },
      eventType: {
        type: 'string',
        enum: ['CONSTRUCTION', 'INCIDENT', 'WEATHER_CONDITION', 'ROAD_CONDITION', 'SPECIAL_EVENT'],
        description: 'Filter by event type (optional)',
      },
      limit: {
        type: 'number',
        description: 'Maximum number of events to return (default: 50, max: 500)',
        minimum: 1,
        maximum: 500,
      },
    },
    required: ['region'],
  },
};

export async function handleRegionalConditions(args: {
  region: string;
  eventType?: EventType;
  limit?: number;
}): Promise<string> {
  try {
    const regionId = findRegionId(args.region);

    if (!regionId) {
      const validRegions = Object.keys(BC_REGIONS).join(', ');
      return `Invalid region "${args.region}". Valid regions are: ${validRegions}`;
    }

    const params: EventQueryParams = {
      status: 'ACTIVE',
      area_id: regionId,
      limit: args.limit ?? 50,
    };

    if (args.eventType) {
      params.event_type = args.eventType;
    }

    const events = await getEvents(params);

    if (events.length === 0) {
      return `No current events found for ${args.region} region.`;
    }

    return `Regional Conditions for ${args.region}\n\n${formatEventList(events)}`;
  } catch (error) {
    if (error instanceof Error) {
      return `Error fetching regional conditions: ${error.message}`;
    }
    return 'Error fetching regional conditions: Unknown error';
  }
}
