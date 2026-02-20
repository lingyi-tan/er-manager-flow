export interface RelatedProject {
  id: string;
  opportunity_name: string;
  explanation: string;
  assets?: { [key: string]: string };
  industry?: string;
  product?: string;
  stage?: string;
  genai_summary?: string;
  genai_tldr?: string;
  details?: string;
  account_name?: string;
}

export interface ER {
  id: string;
  er_name?: string;
  opportunity_name?: string;
  stage?: string;
  genai_tldr?: string;
  genai_summary?: string;
  industry?: string;
  workload_solution?: string;
  product?: string;
  details?: string;
  questions?: string;
  similar_documents?: RelatedProject[];
  account_name?: string;
  workload_progress?: string;
  account_segment?: string;
  opportunity_stage?: string;
  last_search_at?: string | { seconds: number; nanoseconds: number };
  [key: string]: any;
}
