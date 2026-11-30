export interface GrantExtensionPayload {
  project_ids: number[];
  task_definition_id: number;
  weeks_requested: number;
  comment: string;
}
