import type { VNode } from "vue";

export interface Option {
  value: unknown;
  label?: string;
  render?: VNode;
  array?: string[];
  meta?: Record<string, unknown>;
}

export enum Gender {
  Male = "L",
  Female = "P",
}
