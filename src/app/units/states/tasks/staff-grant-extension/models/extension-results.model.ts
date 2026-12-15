export interface GrantExtensionPayload {
  project_ids: number[];
  task_definition_id: number;
  weeks_requested: number;
  comment: string;
}

export interface StaffExtensionSummary {
  project_id: number;
  extension_weeks: number;
  extension_date: string;
  pending_requests: number;
}
