export type CategoryId =
  | "text"
  | "json"
  | "markdown"
  | "css"
  | "color"
  | "image"
  | "pdf"
  | "crypto"
  | "uuid"
  | "encoder"
  | "regex"
  | "date"
  | "github"
  | "ai";

export interface Category {
  id: CategoryId;
  label: string;
  icon: string; // lucide-react icon name
  color: string; // tailwind color token
  description: string;
}

export interface ToolMeta {
  id: string; // unique slug, e.g. "json-formatter"
  name: string; // display name, e.g. "JSON Formatter"
  description: string; // one-liner for cards/search
  category: CategoryId;
  tags: string[]; // search tags
  route: string; // route path, e.g. "/tools/json/json-formatter"
  keywords?: string[]; // extra search synonyms
  isNew?: boolean;
}
