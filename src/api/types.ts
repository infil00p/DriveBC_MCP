export interface Event {
  id: string;
  url: string;
  headline: string;
  status: 'ACTIVE' | 'ARCHIVED';
  created: string;
  updated: string;
  description?: string;
  event_type: EventType;
  event_subtypes?: string[];
  severity: 'MINOR' | 'MODERATE' | 'MAJOR' | 'UNKNOWN';
  schedule?: {
    intervals: string[];
    recurring_schedules?: RecurringSchedule[];
  };
  geography?: {
    type: string;
    coordinates: number[] | number[][];
  };
  roads: Road[];
  areas: Area[];
}

export interface Road {
  name: string;
  from?: string;
  to?: string;
  direction?: string;
  state?: string;
}

export interface Area {
  id: string;
  name: string;
  url: string;
}

export interface RecurringSchedule {
  start_time?: string;
  end_time?: string;
  days?: number[];
}

export type EventType =
  | 'CONSTRUCTION'
  | 'INCIDENT'
  | 'SPECIAL_EVENT'
  | 'WEATHER_CONDITION'
  | 'ROAD_CONDITION';

export interface EventsResponse {
  meta?: {
    version: string;
    updated: string;
    url: string;
  };
  events: Event[];
  pagination?: {
    offset: number;
    limit: number;
  };
}

export interface EventQueryParams {
  status?: 'ACTIVE' | 'ARCHIVED';
  severity?: 'MINOR' | 'MODERATE' | 'MAJOR' | 'UNKNOWN';
  event_type?: EventType;
  road_name?: string;
  area_id?: string;
  limit?: number;
  offset?: number;
  format?: 'json' | 'xml';
}

export interface AreasResponse {
  meta?: {
    version: string;
    updated: string;
    url: string;
  };
  areas: Area[];
}
