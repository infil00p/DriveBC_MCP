import { getEvents } from '../api/client.js';
import { normalizeHighwayName } from '../api/constants.js';
import { formatEventList } from '../utils/formatters.js';
import type { EventQueryParams } from '../api/types.js';

export const highwayConditionsTool = {
  name: 'get_highway_conditions',
  description: 'Get current conditions, incidents, and closures for a specific BC highway. Returns active events including construction, accidents, weather conditions, and road closures.',
  inputSchema: {
    type: 'object' as const,
    properties: {
      highway: {
        type: 'string',
        description: 'Highway number or name (e.g., "Highway 1", "Highway 99", "1", "99")',
      },
      severity: {
        type: 'string',
        enum: ['MINOR', 'MODERATE', 'MAJOR', 'UNKNOWN'],
        description: 'Filter by severity level (optional)',
      },
      includeScheduled: {
        type: 'boolean',
        description: 'Include scheduled construction/maintenance (default: true)',
      },
    },
    required: ['highway'],
  },
};

export async function handleHighwayConditions(args: {
  highway: string;
  severity?: 'MINOR' | 'MODERATE' | 'MAJOR' | 'UNKNOWN';
  includeScheduled?: boolean;
}): Promise<string> {
  try {
    const normalizedHighway = normalizeHighwayName(args.highway);
    const includeScheduled = args.includeScheduled ?? true;

    const params: EventQueryParams = {
      status: 'ACTIVE',
      road_name: normalizedHighway,
    };

    if (args.severity) {
      params.severity = args.severity;
    }

    const events = await getEvents(params);

    let filteredEvents = events;
    if (!includeScheduled) {
      filteredEvents = events.filter(e => e.event_type !== 'CONSTRUCTION');
    }

    if (filteredEvents.length === 0) {
      return `No current events found for ${normalizedHighway}.`;
    }

    return `Highway Conditions for ${normalizedHighway}\n\n${formatEventList(filteredEvents)}`;
  } catch (error) {
    if (error instanceof Error) {
      return `Error fetching highway conditions: ${error.message}`;
    }
    return 'Error fetching highway conditions: Unknown error';
  }
}
