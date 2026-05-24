<script setup lang="ts" generic="T extends Record<string, unknown>">
import { ref, computed, watch, onMounted, type VNode } from "vue";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card.vue";
import Input from "@/components/ui/Input.vue";
import Select from "@/components/ui/Select.vue";
import SearchableSelect from "@/components/ui/SearchableSelect.vue";
import Button from "@/components/ui/Button.vue";
import Switch from "@/components/ui/Switch.vue";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/Table.vue";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/Dialog.vue";
import { useLanguageStore, type LanguageCode } from "@/stores/languageStore";
import { useAuthStore } from "@/stores/authStore";
import { usePermission } from "@/composables/usePermission";
import { useToast } from "@/composables/useToast";
import satellite from "@/lib/satellite";
import type { Response, WithPagination } from "@/types/response";
import DynamicForm from "@/components/shared/DynamicForm.vue";
import { isDynamicFormValid } from "@/components/shared/dynamic/types";
import type {
  DynamicFormField,
  DynamicFormFieldNormal,
  DynamicFormFieldOption,
} from "@/components/shared/dynamic/types";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import type { RuleType } from "@/stores/ruleStore";
import { cn } from "@/lib/utils";
import type { LanguageKey } from "@/types/world";

// ─── Types ─────────────────────────────────────────────────

interface PaginationFetchParams {
  page: number;
  limit: number;
  search?: string;
  sort_by?: string;
  sort_order?: "ASC" | "DESC";
  search_fields?: string;
  [key: `col_${string}`]: string | undefined;
}

export interface DataTableHelpers<T> {
  reload: () => Promise<void>;
  setRows: (updater: T[] | ((prev: T[]) => T[])) => void;
}

export interface DataTableColumn<T, TFilter = unknown> {
  key: string;
  header: string;
  strict?: boolean;
  align?: "left" | "center" | "right";
  sort?: boolean;
  search?: boolean;
  options?: { label: string; value: string | number }[] | string;
  ref?: string | string[];
  headerClassName?: string;
  cellClassName?: string;
  rule?: RuleType;
  onlySuperAdmin?: boolean;
  selectFormat?: (
    row: TFilter,
  ) => { label: string; value: string | number };
  render?: (
    row: T,
    index: number,
    helpers: DataTableHelpers<T>,
  ) => VNode | string;
}

export interface DataTableExtraAction<T> {
  icon?: string;
  label: Record<LanguageCode, string>;
  width?: string | number;
  height?: string | number;
  button?: (row: T, onClose: () => void) => VNode | void;
  component?: VNode | ((row: T, onClose: () => void) => VNode);
}

// ─── Props ─────────────────────────────────────────────────

const props = withDefaults(
  defineProps<{
    title: string;
    columns: DataTableColumn<T>[];
    module: string;
    fields?: DynamicFormField[];
    useIsActive?: boolean;
    extraActions?: DataTableExtraAction<T>[];
    dataSelected?:
      | string
      | number
      | string[]
      | number[]
      | (string | number)[];
    ruleKey?: string;
    dataDeleteName?: (row: T) => string;
    onSelectRow?: (row: T) => void;
    onUpdate?: (row: T) => void;
    onDelete?: (row: T) => void;
    dummyData?: unknown[];
    popupWidth?: string | number;
    popupHeight?: string | number;
  }>(),
  {
    fields: () => [],
    useIsActive: true,
    extraActions: () => [],
    dataSelected: undefined,
    ruleKey: undefined,
    dataDeleteName: undefined,
    onSelectRow: undefined,
    onUpdate: undefined,
    onDelete: undefined,
    dummyData: undefined,
    popupWidth: undefined,
    popupHeight: undefined,
  },
);

// ─── Stores / composables ──────────────────────────────────

const perm = usePermission(props.ruleKey);
const { language, rawLanguageToString } = useLanguageStore();
const { user } = useAuthStore();
const { showToast } = useToast();

const sanitizedModule = computed(() => props.module.replace(/\//g, "-"));

// ─── State ─────────────────────────────────────────────────

const rows = ref<T[]>([]) as { value: T[] };
const search = ref("");
const debouncedSearch = ref("");
const limit = ref(10);
const currentPage = ref(1);
const sortBy = ref<string | undefined>(undefined);
const sortOrder = ref<"ASC" | "DESC" | undefined>(undefined);
const total = ref(0);
const totalPages = ref(1);
const isLoading = ref(false);
let isFetching = false;

// CRUD state
const dialogOpen = ref(false);
const deleteDialogOpen = ref(false);
const editingRow = ref<T | null>(null) as { value: T | null };
const deletingRow = ref<T | null>(null) as { value: T | null };
const formData = ref<Record<string, unknown>>({});
const fieldErrors = ref<Record<string, string | null>>({});
const isSubmitting = ref(false);
const togglingActiveId = ref<string | number | null>(null);
const saveError = ref<Record<LanguageKey, string> | null>(null);

// Column search
const columnSearches = ref<Record<string, string>>({});
const debouncedColumnSearches = ref<Record<string, string>>({});
const dynamicOptions = ref<
  Record<string, { label: string; value: string | number }[]>
>({});

// Bulk select
const selectedIds = ref(new Set<string | number>());
const isBulkDeleting = ref(false);
const bulkDeleteDialogOpen = ref(false);

// Extra actions
const extraActionState = ref<{ actionIndex: number; row: T } | null>(
  null,
) as { value: { actionIndex: number; row: T } | null };

// ─── URLs ──────────────────────────────────────────────────

const baseUrl = computed(() => `/api/${props.module}`);
const paginateUrl = computed(() => `${baseUrl.value}/paginate`);
const createUrl = computed(() => `${baseUrl.value}/create`);
const editUrl = (id: string | number) => `${baseUrl.value}/edit/${id}`;
const removeUrl = (id: string | number) => `${baseUrl.value}/remove/${id}`;
const bulkRemoveUrl = computed(() => `${baseUrl.value}/bulk-remove`);
const setActiveUrl = (id: string | number) =>
  `${baseUrl.value}/set-active/${id}`;

// ─── Computed ──────────────────────────────────────────────

const filteredFields = computed(() => {
  const isSuperAdmin = user?.role === "su";
  return props.fields.filter((field) => {
    const f = field as DynamicFormFieldNormal;
    if (f.onlySuperAdmin && !isSuperAdmin) return false;
    if (!f.rule) return true;
    if (f.rule === "create") return perm.canCreate;
    if (f.rule === "read") return perm.canRead;
    if (f.rule === "update") return perm.canUpdate;
    if (f.rule === "delete") return perm.canDelete;
    if (f.rule === "set") return perm.canSet;
    return true;
  });
});

const hasCrud = computed(() => filteredFields.value.length > 0);

const flattenFields = (fieldsList: DynamicFormField[]): DynamicFormField[] => {
  const result: DynamicFormField[] = [];
  for (const field of fieldsList) {
    if (!field.key && field.children && field.type !== "array") {
      result.push(...flattenFields(field.children));
    } else {
      result.push(field);
    }
  }
  return result;
};

// ─── Helpers ───────────────────────────────────────────────

function getRowId(row: T): string | number {
  if (typeof row === "object" && row !== null && "id" in row) {
    return (row as { id: string | number }).id;
  }
  return 0;
}

function getRowIsActive(row: T): boolean {
  if (typeof row === "object" && row !== null && "is_active" in row) {
    return Boolean((row as { is_active: unknown }).is_active);
  }
  return false;
}

function getRowLabel(row: T): string {
  if (props.dataDeleteName) return props.dataDeleteName(row);
  if (typeof row === "object" && row !== null) {
    const obj = row as Record<string, unknown>;
    if (typeof obj.name === "string") return obj.name;
    if (typeof obj.title === "string") return obj.title;
    if (typeof obj.key === "string") return obj.key;
  }
  return String(getRowId(row));
}

function getAlignClassName(align?: "left" | "center" | "right") {
  if (align === "center") return "text-center";
  if (align === "right") return "text-right";
  return "text-left";
}

function getHeaderButtonClassName(align?: "left" | "center" | "right") {
  if (align === "center") return "justify-center";
  if (align === "right") return "justify-end";
  return "justify-start";
}

function getStrictHeaderButtonClassName(
  align?: "left" | "center" | "right",
) {
  if (align === "center") return "mx-auto";
  if (align === "right") return "ml-auto";
  return "";
}

// ─── Merged columns ────────────────────────────────────────

const mergedColumns = computed<DataTableColumn<T>[]>(() => {
  const isSuperAdmin = user?.role === "su";
  const baseColumns = props.columns.filter((col) => {
    if (col.onlySuperAdmin) return isSuperAdmin;
    return true;
  });

  if (!hasCrud.value || filteredFields.value.length === 0) return baseColumns;

  const showToggle = props.useIsActive && perm.canSet;
  const showEdit = perm.canUpdate;
  const showDelete = perm.canDelete;
  const hasAnyAction =
    showToggle || showEdit || showDelete || props.extraActions.length > 0;

  const result: DataTableColumn<T>[] = [];

  if (hasAnyAction) {
    result.push({
      key: "__action__",
      header: language({ id: "AKSI", en: "ACTION" }),
      strict: true,
      align: "center",
    });
  }

  if (perm.canDelete) {
    result.push({
      key: "__checkbox__",
      header: "#",
      strict: true,
      align: "center",
    });
  }

  const filteredColumns = props.columns.filter((col) => {
    if (col.onlySuperAdmin && !isSuperAdmin) return false;
    if (!col.rule) return true;
    if (col.rule === "create") return perm.canCreate;
    if (col.rule === "read") return perm.canRead;
    if (col.rule === "update") return perm.canUpdate;
    if (col.rule === "delete") return perm.canDelete;
    return perm.canSet;
  });

  return [...result, ...filteredColumns];
});

const searchableFields = computed(() => {
  return mergedColumns.value
    .filter((c) => c.search)
    .map((c) => c.key);
});

const hasColumnSearch = computed(() =>
  mergedColumns.value.some((col) => col.search ?? col.options),
);

// ─── Fetch ─────────────────────────────────────────────────

async function fetchRows(
  page: number,
  q: string,
  l: number,
  sb: string | undefined,
  so: "ASC" | "DESC" | undefined,
  colSearches: Record<string, string>,
) {
  if (props.dummyData && props.dummyData.length > 0) {
    let filtered = [...props.dummyData] as Record<string, unknown>[];

    if (q) {
      const lowerQ = q.toLowerCase();
      filtered = filtered.filter((item) =>
        searchableFields.value.some((field) => {
          const val = item[field];
          return (
            (typeof val === "string" || typeof val === "number") &&
            String(val).toLowerCase().includes(lowerQ)
          );
        }),
      );
    }

    for (const [key, val] of Object.entries(colSearches)) {
      if (val.trim()) {
        const lowerVal = val.trim().toLowerCase();
        filtered = filtered.filter((item) => {
          const itemVal = item[key];
          return (
            (typeof itemVal === "string" || typeof itemVal === "number") &&
            String(itemVal).toLowerCase().includes(lowerVal)
          );
        });
      }
    }

    if (sb) {
      filtered.sort((a, b) => {
        const valA = a[sb] ?? "";
        const valB = b[sb] ?? "";
        if (valA < valB) return so === "ASC" ? -1 : 1;
        if (valA > valB) return so === "ASC" ? 1 : -1;
        return 0;
      });
    }

    const start = (page - 1) * l;
    const paged = filtered.slice(start, start + l);

    rows.value = paged as T[];
    total.value = filtered.length;
    totalPages.value = Math.max(1, Math.ceil(filtered.length / l));
    isLoading.value = false;
    return;
  }

  if (isFetching) return;
  isFetching = true;
  isLoading.value = true;
  try {
    const params: PaginationFetchParams = {
      page,
      limit: l,
      search: q || undefined,
      sort_by: sb,
      sort_order: so,
      search_fields:
        searchableFields.value.length > 0
          ? searchableFields.value.join(",")
          : undefined,
    };

    for (const [key, val] of Object.entries(colSearches)) {
      if (val.trim()) {
        params[`col_${key}`] = val.trim();
      }
    }

    const response = await satellite.get<Response<WithPagination<T>>>(
      paginateUrl.value,
      { params },
    );
    const data = response.data.data;

    rows.value = data.rows;
    total.value = data.pagination.total;
    totalPages.value = Math.max(1, data.pagination.total_pages);

    if (page > data.pagination.total_pages && data.pagination.total_pages > 0) {
      currentPage.value = data.pagination.total_pages;
    }
  } finally {
    isLoading.value = false;
    isFetching = false;
  }
}

async function reload() {
  await fetchRows(
    currentPage.value,
    debouncedSearch.value,
    limit.value,
    sortBy.value,
    sortOrder.value,
    debouncedColumnSearches.value,
  );
}

const helpers = computed<DataTableHelpers<T>>(() => ({
  reload,
  setRows: (updater: T[] | ((prev: T[]) => T[])) => {
    if (typeof updater === "function") {
      rows.value = updater(rows.value);
    } else {
      rows.value = updater;
    }
  },
}));

// ─── Debounced search ──────────────────────────────────────

let searchTimer: ReturnType<typeof setTimeout>;
watch(search, (val) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    debouncedSearch.value = val;
  }, 500);
});

let colSearchTimer: ReturnType<typeof setTimeout>;
watch(
  columnSearches,
  (val) => {
    clearTimeout(colSearchTimer);
    colSearchTimer = setTimeout(() => {
      if (
        JSON.stringify(debouncedColumnSearches.value) !== JSON.stringify(val)
      ) {
        debouncedColumnSearches.value = { ...val };
      }
    }, 500);
  },
  { deep: true },
);

// ─── Triggers ──────────────────────────────────────────────

watch(
  [currentPage, debouncedSearch, limit, sortBy, sortOrder, debouncedColumnSearches],
  () => {
    fetchRows(
      currentPage.value,
      debouncedSearch.value,
      limit.value,
      sortBy.value,
      sortOrder.value,
      debouncedColumnSearches.value,
    );
  },
);

watch(rows, () => {
  selectedIds.value = new Set();
});

onMounted(() => {
  fetchRows(
    currentPage.value,
    debouncedSearch.value,
    limit.value,
    sortBy.value,
    sortOrder.value,
    debouncedColumnSearches.value,
  );
});

// ─── CRUD ──────────────────────────────────────────────────

function initFormData(row?: T) {
  if (filteredFields.value.length === 0) return {};
  const data: Record<string, unknown> = {};
  const flatFields = flattenFields(filteredFields.value);
  for (const field of flatFields) {
    if (row !== undefined && typeof row === "object" && row !== null) {
      const key = field.key;
      if (!key) continue;
      const val = (row as Record<string, unknown>)[key];
      if (field.type === "array") {
        data[key] = Array.isArray(val) ? val : [];
      } else if (typeof val === "object" && val !== null) {
        data[key] = val;
      } else {
        data[key] =
          typeof val === "string" || typeof val === "number"
            ? String(val)
            : typeof val === "boolean"
              ? val
              : "";
      }
      if (field.type === "weight") {
        const unitKey = `${key}_unit_id`;
        const unitVal = (row as Record<string, unknown>)[unitKey];
        data[unitKey] =
          typeof unitVal === "string" || typeof unitVal === "number"
            ? String(unitVal)
            : "";
      }
    } else {
      if (field.type === "array") {
        data[field.key!] = [];
      } else if (
        field.type === "select" &&
        Array.isArray((field as DynamicFormFieldNormal).selectOptions) &&
        (
          (field as DynamicFormFieldNormal)
            .selectOptions as DynamicFormFieldOption[]
        ).length > 0
      ) {
        const options = (field as DynamicFormFieldNormal)
          .selectOptions as DynamicFormFieldOption[];
        const defaultOption = options.find((opt) => opt.default === true);
        data[field.key!] = defaultOption ? defaultOption.value : "";
      } else if (
        (field.type === "switch" || field.type === "checkbox") &&
        (field as DynamicFormFieldNormal).booleanDefault !== undefined
      ) {
        data[field.key!] = (field as DynamicFormFieldNormal).booleanDefault;
      } else {
        if (field.key) data[field.key] = "";
      }
    }
  }
  return data;
}

function openCreate() {
  editingRow.value = null;
  formData.value = initFormData();
  fieldErrors.value = {};
  saveError.value = null;
  dialogOpen.value = true;
}

function openEdit(row: T) {
  editingRow.value = row;
  formData.value = initFormData(row);
  fieldErrors.value = {};
  saveError.value = null;
  dialogOpen.value = true;
}

function openDelete(row: T) {
  deletingRow.value = row;
  deleteDialogOpen.value = true;
}

function isFormValid() {
  return isDynamicFormValid(
    filteredFields.value,
    formData.value,
    editingRow.value,
    fieldErrors.value,
  );
}

async function handleSave() {
  if (!isFormValid()) return;
  isSubmitting.value = true;
  saveError.value = null;
  try {
    const payload: Record<string, unknown> = {};
    const flatFields = flattenFields(filteredFields.value);
    for (const field of flatFields) {
      const isCreate = !editingRow.value;
      if (field.only === "create" && !isCreate) continue;
      if (field.only === "update" && isCreate) continue;

      const showOnTrue = (field as DynamicFormFieldNormal).showOnTrue;
      if (showOnTrue) {
        const val = formData.value[showOnTrue];
        if (val !== true && val !== "true" && val !== 1 && val !== "1") continue;
      }

      const fieldKey = (field as DynamicFormFieldNormal).key;
      if (!fieldKey) continue;

      const rawVal = formData.value[fieldKey];
      if (field.type === "number" || field.type === "weight") {
        payload[fieldKey] =
          rawVal === "" || rawVal === undefined || rawVal === null
            ? null
            : Number(rawVal);
      } else if (field.type === "select") {
        if (typeof rawVal === "string" && /^(0|[1-9]\d*)$/.test(rawVal)) {
          payload[fieldKey] = Number(rawVal);
        } else {
          payload[fieldKey] =
            typeof rawVal === "string" ? rawVal.trim() : rawVal;
        }
      } else if (field.type === "array") {
        payload[fieldKey] = rawVal ?? [];
      } else {
        payload[fieldKey] =
          typeof rawVal === "string" ? rawVal.trim() : rawVal;
      }

      if (field.type === "weight") {
        const unitKey = `${fieldKey}_unit_id`;
        const unitVal = formData.value[unitKey];
        if (typeof unitVal === "string" && /^(0|[1-9]\d*)$/.test(unitVal)) {
          payload[unitKey] = Number(unitVal);
        } else {
          payload[unitKey] = unitVal ?? null;
        }
      }
    }

    if (editingRow.value) {
      await satellite.put<Response<unknown>>(
        editUrl(getRowId(editingRow.value)),
        payload,
      );
      dialogOpen.value = false;
      await reload();
      props.onUpdate?.(editingRow.value);
    } else {
      await satellite.post<Response<unknown>>(createUrl.value, payload);
      dialogOpen.value = false;
      await reload();
    }
  } catch (err: unknown) {
    const error = err as {
      response?: { data?: { message?: Record<LanguageKey, string> } };
    };
    saveError.value = error.response?.data?.message ?? null;
  } finally {
    isSubmitting.value = false;
  }
}

async function handleDelete() {
  if (!deletingRow.value) return;
  isSubmitting.value = true;
  const deletedRow = deletingRow.value;
  try {
    await satellite.delete<Response<unknown>>(removeUrl(getRowId(deletedRow)));
    deleteDialogOpen.value = false;
    deletingRow.value = null;
    await reload();
    props.onDelete?.(deletedRow);
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? "Delete failed";
    showToast(msg, "error");
  } finally {
    isSubmitting.value = false;
  }
}

async function handleToggleActive(row: T) {
  const id = getRowId(row);
  togglingActiveId.value = id;
  try {
    await satellite.patch<Response<unknown>>(setActiveUrl(id));
    rows.value = rows.value.map((r) => {
      if (getRowId(r) === id) {
        return { ...r, is_active: !getRowIsActive(r) };
      }
      return r;
    });
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? "Toggle failed";
    showToast(msg, "error");
  } finally {
    togglingActiveId.value = null;
  }
}

// Bulk operations
const isAllChecked = computed(
  () =>
    rows.value.length > 0 &&
    rows.value.every((r) => selectedIds.value.has(getRowId(r))),
);

function toggleSelectAll() {
  if (isAllChecked.value) {
    selectedIds.value = new Set();
  } else {
    selectedIds.value = new Set(rows.value.map((r) => getRowId(r)));
  }
}

async function handleBulkDelete() {
  if (selectedIds.value.size === 0) return;
  isBulkDeleting.value = true;
  try {
    await satellite.post<Response<unknown>>(bulkRemoveUrl.value, {
      ids: Array.from(selectedIds.value),
    });
    bulkDeleteDialogOpen.value = false;
    selectedIds.value = new Set();
    await reload();
  } catch (err: unknown) {
    const msg =
      (err as { response?: { data?: { message?: string } } }).response?.data
        ?.message ?? "Bulk delete failed";
    showToast(msg, "error");
  } finally {
    isBulkDeleting.value = false;
  }
}

// ─── Pagination ────────────────────────────────────────────

const safeCurrentPage = computed(() =>
  Math.min(currentPage.value, totalPages.value),
);

const paginationWindow = computed(() => {
  const windowSize = 5;
  let start = Math.max(
    1,
    safeCurrentPage.value - Math.floor(windowSize / 2),
  );
  const end = Math.min(totalPages.value, start + windowSize - 1);
  if (end - start + 1 < windowSize) {
    start = Math.max(1, end - windowSize + 1);
  }
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
});

const from = computed(() =>
  total.value === 0
    ? 0
    : (safeCurrentPage.value - 1) * limit.value + 1,
);
const to = computed(() =>
  total.value === 0
    ? 0
    : Math.min(
        (safeCurrentPage.value - 1) * limit.value + rows.value.length,
        total.value,
      ),
);

// Sorting
function handleSort(colKey: string) {
  if (sortBy.value === colKey) {
    if (sortOrder.value === "DESC") {
      sortOrder.value = "ASC";
    } else {
      sortBy.value = undefined;
      sortOrder.value = undefined;
    }
  } else {
    sortBy.value = colKey;
    sortOrder.value = "DESC";
  }
  currentPage.value = 1;
}

// Expose ref for parent
defineExpose({ reload });
</script>

<template>
  <Card>
    <CardHeader>
      <div
        class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <CardTitle class="text-base">
          {{ title }}
        </CardTitle>
        <div class="flex items-center gap-3">
          <Button
            v-if="hasCrud && perm.canCreate"
            :class="
              cn(
                'flex items-center gap-2',
                `${sanitizedModule}-pagination-button-add`,
              )
            "
            size="sm"
            @click="openCreate"
          >
            <IconComponent
              icon-name="Hi/HiOutlinePlus"
              class="w-4 h-4"
            />
            {{ language({ id: "Tambah Data", en: "Add Data" }) }}
          </Button>

          <Button
            variant="outline"
            size="icon"
            :disabled="isLoading"
            :class="
              cn(
                'w-9 h-9 rounded-full border-dark-600/40 bg-dark-900 text-dark-400 hover:text-foreground transition-all shrink-0',
                `${sanitizedModule}-pagination-button-reload`,
              )
            "
            @click="reload"
          >
            <IconComponent
              icon-name="Hi/HiOutlineRefresh"
              :class="cn('w-4 h-4', isLoading && 'animate-spin text-accent-500')"
            />
          </Button>

          <div class="relative">
            <IconComponent
              icon-name="Hi/HiOutlineSearch"
              class="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400 w-4 h-4"
            />
            <Input
              :placeholder="language({ id: 'Cari data...', en: 'Search data...' })"
              :model-value="search"
              class="w-64 pl-9"
              @update:model-value="
                (val: string) => {
                  search = val;
                  currentPage = 1;
                }
              "
            />
          </div>
        </div>
      </div>
    </CardHeader>

    <CardContent>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead
              v-for="column in mergedColumns"
              :key="column.key"
              :class="
                column.key === '__checkbox__'
                  ? 'w-px whitespace-nowrap text-center'
                  : `${getAlignClassName(column.align)} ${column.strict ? 'w-px whitespace-nowrap' : ''} ${column.headerClassName ?? ''}`.trim()
              "
            >
              <!-- Checkbox header -->
              <input
                v-if="column.key === '__checkbox__'"
                type="checkbox"
                :checked="isAllChecked"
                class="h-4 w-4 rounded border-dark-600 bg-dark-900 text-accent-500 focus:ring-accent-500/30 cursor-pointer accent-accent-500"
                @change="toggleSelectAll"
              >
              <!-- Sortable header -->
              <button
                v-else-if="column.sort"
                type="button"
                :class="
                  (column.strict
                    ? `inline-flex items-center gap-2 ${getStrictHeaderButtonClassName(column.align)}`
                    : `flex w-full items-center gap-2 ${getHeaderButtonClassName(column.align)}`
                  ).trim()
                "
                @click="handleSort(column.key)"
              >
                <span>{{ column.header }}</span>
                <span class="text-dark-400">
                  <IconComponent
                    v-if="sortBy === column.key && sortOrder === 'DESC'"
                    icon-name="Hi/HiOutlineChevronDown"
                    class="w-3.5 h-3.5"
                  />
                  <IconComponent
                    v-else-if="sortBy === column.key && sortOrder === 'ASC'"
                    icon-name="Hi/HiOutlineChevronUp"
                    class="w-3.5 h-3.5"
                  />
                  <IconComponent
                    v-else
                    icon-name="Hi/HiOutlineChevronUp"
                    class="w-3.5 h-3.5 opacity-30"
                  />
                </span>
              </button>
              <!-- Plain header -->
              <template v-else>
                {{ column.header }}
              </template>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="rows.length === 0">
            <TableCell
              :colspan="mergedColumns.length"
              class="py-8 text-center text-dark-400"
            >
              {{
                isLoading
                  ? language({ id: "Memuat data...", en: "Loading data..." })
                  : language({
                    id: "Tidak ada data ditemukan",
                    en: "No data found",
                  })
              }}
            </TableCell>
          </TableRow>
          <TableRow
            v-for="(row, idx) in rows"
            :key="
              typeof row === 'object' && row !== null && 'id' in row
                ? String((row as { id?: string | number }).id ?? idx)
                : String(idx)
            "
            :class="
              (() => {
                if (dataSelected === undefined) return '';
                const rowId = getRowId(row);
                const isSelected = Array.isArray(dataSelected)
                  ? dataSelected.some((id) => String(id) === String(rowId))
                  : String(dataSelected) === String(rowId);
                return isSelected
                  ? 'bg-accent-500/10 hover:bg-accent-500/15'
                  : '';
              })()
            "
          >
            <TableCell
              v-for="column in mergedColumns"
              :key="`${idx}-${column.key}`"
              :class="
                `${getAlignClassName(column.align)} ${column.strict ? 'w-px whitespace-nowrap' : ''} ${column.cellClassName ?? ''}`.trim()
              "
            >
              <!-- Action column -->
              <template v-if="column.key === '__action__'">
                <div class="flex flex-col items-center gap-1">
                  <div class="flex items-center justify-center gap-1">
                    <Switch
                      v-if="useIsActive && perm.canSet"
                      :checked="getRowIsActive(row)"
                      :disabled="togglingActiveId === getRowId(row)"
                      @update:checked="() => handleToggleActive(row)"
                    />
                    <Button
                      v-if="perm.canUpdate"
                      variant="ghost"
                      size="icon"
                      :title="language({ id: 'Ubah', en: 'Edit' })"
                      @click="openEdit(row)"
                    >
                      <IconComponent
                        icon-name="Hi/HiOutlinePencil"
                        class="w-4 h-4"
                      />
                    </Button>
                    <Button
                      v-if="perm.canDelete"
                      variant="ghost"
                      size="icon"
                      :title="language({ id: 'Hapus', en: 'Delete' })"
                      class="text-neon-red hover:bg-neon-red/10"
                      @click="openDelete(row)"
                    >
                      <IconComponent
                        icon-name="Hi/HiOutlineTrash"
                        class="w-4 h-4"
                      />
                    </Button>
                  </div>
                </div>
              </template>
              <!-- Checkbox column -->
              <template v-else-if="column.key === '__checkbox__'">
                <input
                  type="checkbox"
                  :checked="selectedIds.has(getRowId(row))"
                  class="h-4 w-4 rounded border-dark-600 bg-dark-900 text-accent-500 focus:ring-accent-500/30 cursor-pointer accent-accent-500"
                  @change="
                    (e: Event) => {
                      const id = getRowId(row);
                      const next = new Set(selectedIds);
                      if ((e.target as HTMLInputElement).checked) {
                        next.add(id);
                      } else {
                        next.delete(id);
                      }
                      selectedIds = next;
                    }
                  "
                >
              </template>
              <!-- Custom render / data column -->
              <template v-else-if="column.render">
                <component
                  :is="() => column.render!(row, idx, helpers)"
                />
              </template>
              <template v-else>
                {{
                  rawLanguageToString(
                    typeof (row as Record<string, unknown>)[column.key] ===
                      "string"
                      ? ((row as Record<string, unknown>)[column.key] as string)
                      : (row as Record<string, unknown>)[column.key] !==
                        undefined &&
                        (row as Record<string, unknown>)[column.key] !== null
                        ? String(
                          (row as Record<string, unknown>)[column.key],
                        )
                        : "",
                  )
                }}
              </template>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <!-- Bulk delete -->
      <div
        v-if="hasCrud && perm.canDelete && selectedIds.size > 0"
        class="mt-3"
      >
        <Button
          variant="destructive"
          size="sm"
          class="flex items-center gap-2"
          @click="bulkDeleteDialogOpen = true"
        >
          <IconComponent
            icon-name="Hi/HiOutlineTrash"
            class="w-3.5 h-3.5"
          />
          {{ language({ id: "Hapus", en: "Delete" }) }}
          {{ selectedIds.size }}
          {{ language({ id: "data", en: "items" }) }}
        </Button>
      </div>

      <!-- Pagination footer -->
      <div
        class="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row"
      >
        <div class="flex items-center gap-3">
          <p class="text-xs text-dark-400">
            {{ language({ id: "Menampilkan", en: "Showing" }) }} {{ from }}
            - {{ to }} {{ language({ id: "dari", en: "of" }) }}
            {{ total }} {{ language({ id: "data", en: "items" }) }}
          </p>
          <Select
            :model-value="String(limit)"
            class="w-16 h-8 px-0 py-0 text-[11px] border-dark-600 bg-dark-900 hover:border-accent-500/40 transition-all text-center"
            @update:model-value="
              (val: string) => {
                limit = Number(val);
                currentPage = 1;
              }
            "
          >
            <option value="5">
              5
            </option>
            <option value="10">
              10
            </option>
            <option value="25">
              25
            </option>
            <option value="50">
              50
            </option>
            <option value="100">
              100
            </option>
          </Select>
        </div>
        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            :disabled="safeCurrentPage <= 1"
            class="w-8 h-8 p-0 rounded-full"
            @click="currentPage--"
          >
            <IconComponent
              icon-name="Hi/HiOutlineChevronLeft"
              class="w-3.5 h-3.5"
            />
          </Button>

          <template v-if="paginationWindow[0] > 1">
            <Button
              variant="outline"
              size="sm"
              class="w-8 h-8 p-0 rounded-full"
              @click="currentPage = 1"
            >
              1
            </Button>
            <span
              v-if="paginationWindow[0] > 2"
              class="px-1 text-xs text-dark-400"
            >...</span>
          </template>

          <Button
            v-for="page in paginationWindow"
            :key="page"
            :variant="page === safeCurrentPage ? 'default' : 'outline'"
            size="sm"
            class="w-8 h-8 p-0 rounded-full"
            @click="currentPage = page"
          >
            {{ page }}
          </Button>

          <template
            v-if="
              paginationWindow[paginationWindow.length - 1] < totalPages
            "
          >
            <span
              v-if="
                paginationWindow[paginationWindow.length - 1] <
                  totalPages - 1
              "
              class="px-1 text-xs text-dark-400"
            >...</span>
            <Button
              variant="outline"
              size="sm"
              class="w-8 h-8 p-0 rounded-full"
              @click="currentPage = totalPages"
            >
              {{ totalPages }}
            </Button>
          </template>

          <Button
            variant="outline"
            size="sm"
            :disabled="safeCurrentPage >= totalPages"
            class="w-8 h-8 p-0 rounded-full"
            @click="currentPage++"
          >
            <IconComponent
              icon-name="Hi/HiOutlineChevronRight"
              class="w-3.5 h-3.5"
            />
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>

  <!-- Add/Edit Dialog -->
  <Dialog
    v-if="hasCrud"
    :open="dialogOpen"
    :width="popupWidth ? String(popupWidth) : '520px'"
    :height="popupHeight ? String(popupHeight) : 'auto'"
    @close="dialogOpen = false"
  >
    <DialogContent
      :class="popupHeight ? 'h-full flex flex-col' : ''"
      @close="dialogOpen = false"
    >
      <DialogHeader>
        <DialogTitle>
          {{
            editingRow
              ? language({ id: "Edit Data", en: "Edit Data" })
              : language({ id: "Tambah Data", en: "Add Data" })
          }}:
          {{ title }}
        </DialogTitle>
      </DialogHeader>
      <div
        :class="
          cn(
            'overflow-y-auto -mx-6 px-6 py-1',
            popupHeight ? 'flex-1' : 'max-h-[60vh]',
          )
        "
      >
        <DynamicForm
          :fields="filteredFields"
          :form-data="formData"
          :on-change="
            (key: string, val: unknown) => {
              formData = { ...formData, [key]: val };
            }
          "
          :field-errors="fieldErrors"
          :editing-row="editingRow"
          :on-error="
            (key: string, err: string | null) => {
              fieldErrors = { ...fieldErrors, [key]: err };
            }
          "
        />
      </div>
      <p
        v-if="saveError"
        class="px-6 text-xs text-neon-red font-semibold"
      >
        {{ language(saveError) }}
      </p>
      <DialogFooter>
        <Button
          variant="outline"
          @click="dialogOpen = false"
        >
          {{ language({ id: "Batal", en: "Cancel" }) }}
        </Button>
        <Button
          :disabled="isSubmitting || !isFormValid()"
          @click="handleSave"
        >
          {{ language({ id: "Simpan", en: "Save" }) }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <!-- Delete Dialog -->
  <Dialog
    v-if="hasCrud"
    :open="deleteDialogOpen"
    @close="deleteDialogOpen = false"
  >
    <DialogContent @close="deleteDialogOpen = false">
      <DialogHeader>
        <DialogTitle>
          {{ language({ id: "Hapus Data", en: "Delete Data" }) }}:
          {{ title }}
        </DialogTitle>
      </DialogHeader>
      <p class="text-sm text-dark-300">
        {{
          language({
            id: "Apakah Anda yakin ingin menghapus",
            en: "Are you sure you want to delete",
          })
        }}
        <strong class="text-foreground">
          {{
            deletingRow
              ? rawLanguageToString(getRowLabel(deletingRow))
              : ""
          }}
        </strong>
        ?
        {{
          language({
            id: "Tindakan ini tidak dapat dibatalkan.",
            en: "This action cannot be undone.",
          })
        }}
      </p>
      <DialogFooter>
        <Button
          variant="outline"
          @click="deleteDialogOpen = false"
        >
          {{ language({ id: "Batal", en: "Cancel" }) }}
        </Button>
        <Button
          variant="destructive"
          :disabled="isSubmitting"
          @click="handleDelete"
        >
          {{ language({ id: "Hapus", en: "Delete" }) }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>

  <!-- Bulk Delete Dialog -->
  <Dialog
    v-if="hasCrud"
    :open="bulkDeleteDialogOpen"
    @close="bulkDeleteDialogOpen = false"
  >
    <DialogContent @close="bulkDeleteDialogOpen = false">
      <DialogHeader>
        <DialogTitle>
          {{ language({ id: "Hapus Data", en: "Delete Data" }) }}:
          {{ title }}
        </DialogTitle>
      </DialogHeader>
      <p class="text-sm text-dark-300">
        {{
          language({
            id: "Apakah Anda yakin ingin menghapus",
            en: "Are you sure you want to delete",
          })
        }}
        <strong class="text-foreground">
          {{ selectedIds.size }}
          {{ language({ id: "data", en: "items" }) }}
        </strong>
        ?
        {{
          language({
            id: "Tindakan ini tidak dapat dibatalkan.",
            en: "This action cannot be undone.",
          })
        }}
      </p>
      <DialogFooter>
        <Button
          variant="outline"
          @click="bulkDeleteDialogOpen = false"
        >
          {{ language({ id: "Batal", en: "Cancel" }) }}
        </Button>
        <Button
          variant="destructive"
          :disabled="isBulkDeleting"
          @click="handleBulkDelete"
        >
          {{ language({ id: "Hapus", en: "Delete" }) }}
          {{ selectedIds.size }}
          {{ language({ id: "data", en: "items" }) }}
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
