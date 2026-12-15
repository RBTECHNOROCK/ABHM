// src/lib/resources.ts
//
// Single source of truth for admin content resources.
//
// ⚠️ VERIFY: every `fields` entry below must match the actual backend
// create/update DTO. Placeholder fields are marked with ⚠️.
// Do NOT ship a resource whose fields have not been confirmed against
// a real GET /admin/<resource> response.

export type FieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "select"
  | "checkbox"
  | "image";

export interface FieldConfig {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  help?: string;
  placeholder?: string;
}

export interface ResourceConfig {
  key: string;
  path: string; // e.g. "/admin/notices"
  labelSingular: string;
  labelPlural: string;
  columns: string[]; // field names shown in the list table
  fields: FieldConfig[];
  hasUpload?: boolean; // gallery only
}

export const resources: Record<string, ResourceConfig> = {
  notices: {
    key: "notices",
    path: "/admin/notices",
    labelSingular: "Notice",
    labelPlural: "Notices",
    columns: ["title", "status", "createdAt"],
    fields: [
      // ⚠️ VERIFY these against the backend notices schema
      { name: "title", label: "Title", type: "text", required: true },
      { name: "body", label: "Body", type: "textarea", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "DRAFT", label: "Draft" },
          { value: "PUBLISHED", label: "Published" },
        ],
      },
    ],
  },

  blogs: {
    key: "blogs",
    path: "/admin/blogs",
    labelSingular: "Blog Post",
    labelPlural: "Blog Posts",
    columns: ["title", "status", "createdAt"],
    fields: [
      // ⚠️ VERIFY
      { name: "title", label: "Title", type: "text", required: true },
      { name: "excerpt", label: "Excerpt", type: "textarea" },
      { name: "body", label: "Body", type: "textarea", required: true },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "DRAFT", label: "Draft" },
          { value: "PUBLISHED", label: "Published" },
        ],
      },
    ],
  },

  movements: {
    key: "movements",
    path: "/admin/movements",
    labelSingular: "Movement",
    labelPlural: "Movements",
    columns: ["title", "status", "createdAt"],
    fields: [
      // ⚠️ VERIFY
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        options: [
          { value: "DRAFT", label: "Draft" },
          { value: "PUBLISHED", label: "Published" },
        ],
      },
    ],
  },

  impact: {
    key: "impact",
    path: "/admin/impact",
    labelSingular: "Impact Entry",
    labelPlural: "Impact",
    columns: ["title", "value", "createdAt"],
    fields: [
      // ⚠️ VERIFY
      { name: "title", label: "Title", type: "text", required: true },
      { name: "value", label: "Value", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
    ],
  },

  gallery: {
    key: "gallery",
    path: "/admin/gallery",
    labelSingular: "Gallery Item",
    labelPlural: "Gallery",
    columns: ["title", "imageUrl", "createdAt"],
    hasUpload: true,
    fields: [
      // ⚠️ VERIFY
      { name: "title", label: "Title", type: "text" },
      { name: "imageUrl", label: "Image", type: "image", required: true },
    ],
  },
};