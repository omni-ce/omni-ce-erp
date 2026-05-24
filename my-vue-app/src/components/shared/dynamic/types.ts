import type { VNode } from "vue";
import type { MapCoordinates } from "@/components/ui/MapPicker.vue";
import { spanMap, mdMap, lgMap, xlMap } from "@/responsive";

export interface DynamicFormFieldOption<T = unknown> {
  value: string | number;
  label?: string;
  icon?: string;
  logo?: string;
  render?: VNode;
  default?: boolean;
  array?: string[];
}

export enum FileType {
  Jpeg = "image/jpeg",
  Png = "image/png",
  Gif = "image/gif",
  Webp = "image/webp",
  Svg = "image/svg+xml",
  AudioMpeg = "audio/mpeg",
  AudioWav = "audio/wav",
  AudioOgg = "audio/ogg",
  AudioWebm = "audio/webm",
  Mp4 = "video/mp4",
  Webm = "video/webm",
  Ogg = "video/ogg",
  Pdf = "application/pdf",
  Doc = "application/msword",
  Docx = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  Xls = "application/vnd.ms-excel",
  Xlsx = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  Zip = "application/zip",
  TextPlain = "text/plain",
  Csv = "text/csv",
}

export const FileTypeGroup = {
  Images: [
    FileType.Jpeg,
    FileType.Png,
    FileType.Gif,
    FileType.Webp,
    FileType.Svg,
  ],
  Audios: [
    FileType.AudioMpeg,
    FileType.AudioWav,
    FileType.AudioOgg,
    FileType.AudioWebm,
  ],
  Videos: [FileType.Mp4, FileType.Webm, FileType.Ogg],
  Documents: [
    FileType.Pdf,
    FileType.Doc,
    FileType.Docx,
    FileType.Xls,
    FileType.Xlsx,
    FileType.Zip,
    FileType.TextPlain,
    FileType.Csv,
  ],
} as const;

export type DynamicFormFieldType =
  | "text"
  | "email"
  | "number"
  | "address"
  | "file"
  | "select"
  | "textarea"
  | "array"
  | "object"
  | "col"
  | "key"
  | "camera"
  | "captcha"
  | "color"
  | "country"
  | "icon"
  | "phone"
  | "date"
  | "checkbox"
  | "switch"
  | "map"
  | "geolocation"
  | "price"
  | "username"
  | "password"
  | "weight";

export interface CaptchaSecurity {
  type: "simple" | "complex";
}

export interface DynamicFormFieldNormal<T = unknown> {
  key: string;
  type: DynamicFormFieldType;
  selectOptions?: DynamicFormFieldOption[] | string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  ref?: string | string[];
  debounce?: string;
  fileTarget?: string;
  fileMaxSize?: number;
  fileType?: (FileType | FileType[])[];
  fileTemplate?: "profile" | "company" | "product" | "default";
  captchaSecurity?: CaptchaSecurity;
  captchaLength?: number;
  phoneDefaultCountry?: string;
  phoneNonZeroPrefix?: boolean;
  children?: DynamicFormField[];
  textMultiLanguage?: boolean;
  rule?: string;
  numberSuffix?: string;
  textareaRows?: number;
  booleanDefault?: boolean;
  selectFormat?: (row: T) => DynamicFormFieldOption;
  options?: DynamicFormFieldOption[];
  pricePrefix?: string;
  placeholder?: string;
  showOnTrue?: string;
  onlySuperAdmin?: boolean;
  objectOutput?: "string" | "json";
}

interface DynamicFormFieldChildren {
  key?: never;
  type?: never;
  children: DynamicFormField[];
}

export type DynamicFormField<T = unknown> = {
  label: string;
  col?: number;
  row?: number;
  colMobile?: number;
  colTablet?: number;
  colLaptop?: number;
  colDesktop?: number;
  strict?: boolean;
  only?: "create" | "update";
} & (DynamicFormFieldNormal<T> | DynamicFormFieldChildren);

export interface ColValue {
  mobile: number;
  tablet: number;
  laptop: number;
  desktop: number;
}

export interface DynamicFormProps {
  fields: DynamicFormField[];
  formData: Record<string, unknown>;
  onChange: (key: string, value: unknown) => void;
  fieldErrors?: Record<string, string | null>;
  editingRow?: unknown;
  onError?: (key: string, err: string | null) => void;
  disabled?: boolean;
}

export const getColClass = (
  field: DynamicFormField | DynamicFormFieldNormal,
) => {
  const base =
    (field as DynamicFormField).col ?? (field as DynamicFormField).row ?? 12;
  const m = (field as DynamicFormField).colMobile ?? base;
  const t = (field as DynamicFormField).colTablet ?? base;
  const l = (field as DynamicFormField).colLaptop ?? base;
  const d = (field as DynamicFormField).colDesktop ?? base;
  return `${spanMap[m] || "col-span-12"} ${mdMap[t] || "md:col-span-12"} ${
    lgMap[l] || "lg:col-span-12"
  } ${xlMap[d] || "xl:col-span-12"}`;
};

export const COL_BREAKPOINTS: {
  key: keyof ColValue;
  label: string;
  icon: string;
  desc: string;
  defaultVal: number;
}[] = [
  {
    key: "mobile",
    label: "Mobile",
    icon: "📱",
    desc: "≤ 425px",
    defaultVal: 12,
  },
  {
    key: "tablet",
    label: "Tablet",
    icon: "📋",
    desc: "768px",
    defaultVal: 6,
  },
  {
    key: "laptop",
    label: "Laptop",
    icon: "💻",
    desc: "1024px",
    defaultVal: 4,
  },
  {
    key: "desktop",
    label: "Desktop",
    icon: "🖥️",
    desc: "≥ 1440px",
    defaultVal: 3,
  },
];

export function isDynamicFormValid(
  fields: DynamicFormField[],
  formData: Record<string, unknown>,
  editingRow?: unknown,
  fieldErrors: Record<string, string | null> = {},
): boolean {
  const flattenFields = (
    fieldsList: DynamicFormField[],
  ): DynamicFormField[] => {
    const result: DynamicFormField[] = [];
    for (const field of fieldsList) {
      if (!field.key && field.children) {
        result.push(...flattenFields(field.children));
      } else {
        result.push(field);
      }
    }
    return result;
  };

  const isCreate = !editingRow;
  const flatFields = flattenFields(fields);

  for (const field of flatFields) {
    if (field.only === "create" && !isCreate) continue;
    if (field.only === "update" && isCreate) continue;

    const showOnTrue = (field as DynamicFormFieldNormal).showOnTrue;
    if (showOnTrue) {
      const val = formData[showOnTrue];
      if (val !== true && val !== "true" && val !== 1 && val !== "1") {
        continue;
      }
    }

    if (field.type === "array") {
      const arr = (formData[field.key] ?? []) as Record<string, unknown>[];
      if (field.required && arr.length === 0) return false;
      if (field.minLength !== undefined && arr.length < field.minLength)
        return false;
      if (field.strict && field.children) {
        const childKeys = field.children.map((child) => child.key);
        const stringified = arr.map((item) => {
          const relevantData: Record<string, unknown> = {};
          for (const key of childKeys) {
            if (key) relevantData[key] = item[key];
          }
          return JSON.stringify(relevantData);
        });
        const unique = new Set(stringified);
        if (unique.size !== arr.length) return false;
      }
      if (field.children) {
        for (const item of arr) {
          for (const child of field.children) {
            const key = child.key;
            if (!key) continue;
            const val = item[key] ?? "";
            if (
              (child as DynamicFormFieldNormal).required &&
              !(
                typeof val === "string" ||
                typeof val === "number" ||
                typeof val === "boolean" ||
                (typeof val === "object" && val !== null)
                  ? String(val)
                  : ""
              ).trim()
            )
              return false;
          }
        }
      }
    } else if (field.type === "object") {
      const objVal = formData[field.key];
      const parsed = (() => {
        if (!objVal) return {};
        if (typeof objVal === "object") {
          return objVal as Record<string, unknown>;
        }
        if (typeof objVal === "string") {
          try {
            return JSON.parse(objVal) as Record<string, unknown>;
          } catch {
            return {};
          }
        }
        return {};
      })();

      if (field.required && Object.keys(parsed).length === 0) return false;
      if (field.children) {
        for (const child of field.children) {
          const key = child.key;
          if (!key) continue;
          const val = parsed[key] ?? "";
          if (
            (child as DynamicFormFieldNormal).required &&
            !(
              typeof val === "string" ||
              typeof val === "number" ||
              typeof val === "boolean" ||
              (typeof val === "object" && val !== null)
                ? String(val)
                : ""
            ).trim()
          )
            return false;
        }
      }
    } else {
      const val = formData[(field as DynamicFormFieldNormal).key] ?? "";
      if (
        (field as DynamicFormFieldNormal).required &&
        !(
          typeof val === "string" ||
          typeof val === "number" ||
          typeof val === "boolean" ||
          (typeof val === "object" && val !== null)
            ? String(val)
            : ""
        ).trim()
      )
        return false;

      if (
        field.type === "weight" &&
        (field as DynamicFormFieldNormal).required
      ) {
        const unitKey = `${(field as DynamicFormFieldNormal).key}_unit_id`;
        const unitVal = formData[unitKey] ?? "";
        if (
          !(
            typeof unitVal === "string" || typeof unitVal === "number"
              ? String(unitVal)
              : ""
          ).trim()
        )
          return false;
      }

      if (typeof val === "string") {
        if (
          (field as DynamicFormFieldNormal).minLength &&
          val.length < ((field as DynamicFormFieldNormal).minLength ?? 0)
        )
          return false;
        if (
          (field as DynamicFormFieldNormal).maxLength &&
          val.length > ((field as DynamicFormFieldNormal).maxLength ?? 0)
        )
          return false;
      }
    }
    if (field.key && fieldErrors[field.key]) return false;
  }
  return true;
}
