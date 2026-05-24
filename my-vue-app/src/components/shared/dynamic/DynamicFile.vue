<script setup lang="ts">
import { ref, computed } from "vue";
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/shared/IconSelector.vue";
import Image from "@/components/shared/Image.vue";
import satellite from "@/lib/satellite";
import type { Response } from "@/types/response";
import type { DynamicFormField, DynamicFormFieldNormal, FileType } from "./types";
import { formatFileSize } from "@/utils/format";
import { cn } from "@/lib/utils";
import BlankUser from "@/assets/blank-user.svg";
import BlankCompany from "@/assets/blank-company.svg";

const props = withDefaults(
  defineProps<{
    field: DynamicFormField;
    value: string;
    onChange: (val: string) => void;
    disabled?: boolean;
  }>(),
  { disabled: false },
);

const loading = ref(false);
const progress = ref(0);
const errorMsg = ref("");
const fileInputRef = ref<HTMLInputElement | null>(null);
const { language } = useLanguageStore();

const f = computed(() => props.field as DynamicFormFieldNormal);

const fileName = computed(() => {
  if (!props.value) return null;
  const parts = props.value.split("/");
  return parts[parts.length - 1];
});

function handleFileChange(e: Event) {
  errorMsg.value = "";
  const input = e.target as HTMLInputElement;
  const file = input.files?.[0];
  if (!file) return;

  if (f.value.fileMaxSize && file.size > f.value.fileMaxSize) {
    errorMsg.value = `Ukuran file melebihi batas ${(f.value.fileMaxSize / (1024 * 1024)).toFixed(2)} MB`;
    input.value = "";
    return;
  }

  let allowedTypes: FileType[] = [];
  if (f.value.fileType) {
    allowedTypes = (f.value.fileType as FileType[]).flat();
  }

  if (allowedTypes.length > 0) {
    if (!allowedTypes.includes(file.type as FileType)) {
      errorMsg.value = `Tipe file tidak valid. Diperbolehkan: ${allowedTypes.join(", ")}`;
      input.value = "";
      return;
    }
  }

  if (!f.value.fileTarget) {
    console.error("fileTarget is missing");
    return;
  }

  loading.value = true;
  progress.value = 0;
  const formData = new FormData();
  formData.append("file", file);

  satellite
    .post<Response<{ path: string }>>(
      `/api/upload/${f.value.fileTarget}`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            progress.value = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total,
            );
          }
        },
      },
    )
    .then((res) => {
      if (res.data.status === 200 && res.data.data.path) {
        props.onChange(res.data.data.path);
      }
    })
    .catch((err: unknown) => {
      console.error("Upload failed", err);
      errorMsg.value = "Gagal mengunggah file. Silakan coba lagi.";
    })
    .finally(() => {
      loading.value = false;
      progress.value = 0;
    });
}

function triggerFileInput() {
  if (!loading.value && !props.disabled) fileInputRef.value?.click();
}

const template = computed(() => f.value.fileTemplate);

const isImage = computed(() =>
  props.value
    ? /\.(jpeg|jpg|gif|png|webp|svg)$/i.test(props.value)
    : false,
);
const isAudio = computed(() =>
  props.value
    ? /\.(mp3|wav|ogg|m4a)$/i.test(props.value)
    : false,
);
const isVideo = computed(() =>
  props.value
    ? /\.(mp4|webm|mov)$/i.test(props.value)
    : false,
);
</script>

<template>
  <!-- Profile / Company template -->
  <div
    v-if="template === 'profile' || template === 'company'"
    class="mt-1.5 flex flex-row items-center gap-6 p-4 rounded-xl border border-dark-600 bg-dark-800"
  >
    <div
      :class="[
        'shrink-0 w-24 h-24 overflow-hidden border-2 border-dark-600 bg-dark-700',
        template === 'company' ? 'rounded-none' : 'rounded-full',
      ]"
    >
      <Image
        v-if="value !== ''"
        :src="value"
        alt="Preview"
        class="w-full h-full object-cover"
      />
      <img
        v-else
        :src="template === 'company' ? BlankCompany : BlankUser"
        alt="Preview"
        class="w-full h-full object-cover"
      >
    </div>
    <div class="flex flex-col gap-2 flex-1 w-full overflow-hidden">
      <!-- Uploader -->
      <div class="flex flex-col gap-1.5 w-full">
        <input
          ref="fileInputRef"
          type="file"
          :class="cn('hidden', `field-${field.type}-${field.key}`)"
          :accept="
            f.fileType
              ? (f.fileType as FileType[]).flat().join(',')
              : undefined
          "
          @change="handleFileChange"
        >
        <div
          role="button"
          tabindex="0"
          :class="[
            'group flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed transition-all cursor-pointer',
            loading
              ? 'border-accent-500/50 bg-accent-500/5'
              : 'border-dark-600 hover:border-accent-500/50 hover:bg-dark-800 bg-dark-900',
            disabled ? 'opacity-50 cursor-not-allowed' : '',
          ]"
          @click="triggerFileInput"
          @keydown.enter.space.prevent="triggerFileInput"
        >
          <div
            class="shrink-0 w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-dark-400 group-hover:text-accent-500 transition-colors"
          >
            <span
              v-if="loading"
              class="text-[10px] font-bold text-accent-500"
            >
              {{ progress }}%
            </span>
            <IconComponent
              v-else
              icon-name="Hi/HiOutlineCloudUpload"
              class="w-5 h-5"
            />
          </div>
          <div class="flex flex-col min-w-0 flex-1">
            <span class="text-sm font-medium text-foreground truncate">
              {{
                loading
                  ? language("shared_uploading") || "Mengunggah..."
                  : fileName
                    ? fileName
                    : language("shared_choose_file") || "Pilih File"
              }}
            </span>
            <div
              v-if="loading"
              class="mt-1 w-full h-1 bg-dark-700 rounded-full overflow-hidden"
            >
              <div
                class="h-full bg-accent-500 transition-all duration-300"
                :style="{ width: `${progress}%` }"
              />
            </div>
          </div>
        </div>
        <span
          v-if="errorMsg"
          class="text-xs text-neon-red"
        >{{
          errorMsg
        }}</span>
        <span
          v-if="!errorMsg && !loading && f.fileMaxSize"
          class="text-[10px] text-dark-400"
        >
          Max: {{ formatFileSize(f.fileMaxSize ?? 0) }}
        </span>
      </div>
    </div>
  </div>

  <!-- Product template -->
  <div
    v-else-if="template === 'product'"
    class="mt-1.5 flex flex-col gap-4"
  >
    <div
      v-if="value !== ''"
      class="w-full aspect-video rounded-2xl border-2 border-dark-600 bg-dark-800 overflow-hidden shadow-inner"
    >
      <Image
        :src="value"
        alt="Preview"
        class="w-full h-full object-cover"
      />
    </div>
    <div class="w-full">
      <div class="flex flex-col gap-1.5 w-full">
        <input
          ref="fileInputRef"
          type="file"
          :class="cn('hidden', `field-${field.type}-${field.key}`)"
          :accept="
            f.fileType
              ? (f.fileType as FileType[]).flat().join(',')
              : undefined
          "
          @change="handleFileChange"
        >
        <div
          role="button"
          tabindex="0"
          :class="[
            'group flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed transition-all cursor-pointer',
            loading
              ? 'border-accent-500/50 bg-accent-500/5'
              : 'border-dark-600 hover:border-accent-500/50 hover:bg-dark-800 bg-dark-900',
            disabled ? 'opacity-50 cursor-not-allowed' : '',
          ]"
          @click="triggerFileInput"
          @keydown.enter.space.prevent="triggerFileInput"
        >
          <div
            class="shrink-0 w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-dark-400 group-hover:text-accent-500 transition-colors"
          >
            <span
              v-if="loading"
              class="text-[10px] font-bold text-accent-500"
            >
              {{ progress }}%
            </span>
            <IconComponent
              v-else
              icon-name="Hi/HiOutlineCloudUpload"
              class="w-5 h-5"
            />
          </div>
          <div class="flex flex-col min-w-0 flex-1">
            <span class="text-sm font-medium text-foreground truncate">
              {{
                loading
                  ? "Mengunggah..."
                  : fileName
                    ? fileName
                    : "Pilih File"
              }}
            </span>
            <div
              v-if="loading"
              class="mt-1 w-full h-1 bg-dark-700 rounded-full overflow-hidden"
            >
              <div
                class="h-full bg-accent-500 transition-all duration-300"
                :style="{ width: `${progress}%` }"
              />
            </div>
          </div>
        </div>
        <span
          v-if="errorMsg"
          class="text-xs text-neon-red"
        >{{
          errorMsg
        }}</span>
        <span
          v-if="!errorMsg && !loading && f.fileMaxSize"
          class="text-[10px] text-dark-400"
        >
          Max: {{ formatFileSize(f.fileMaxSize ?? 0) }}
        </span>
      </div>
    </div>
  </div>

  <!-- Default template -->
  <div
    v-else
    class="mt-1.5 flex flex-col gap-2"
  >
    <div class="flex flex-col gap-1.5 w-full">
      <input
        ref="fileInputRef"
        type="file"
        :class="cn('hidden', `field-${field.type}-${field.key}`)"
        :accept="
          f.fileType
            ? (f.fileType as FileType[]).flat().join(',')
            : undefined
        "
        @change="handleFileChange"
      >
      <div
        role="button"
        tabindex="0"
        :class="[
          'group flex items-center gap-3 px-4 py-2.5 rounded-xl border border-dashed transition-all cursor-pointer',
          loading
            ? 'border-accent-500/50 bg-accent-500/5'
            : 'border-dark-600 hover:border-accent-500/50 hover:bg-dark-800 bg-dark-900',
          disabled ? 'opacity-50 cursor-not-allowed' : '',
        ]"
        @click="triggerFileInput"
        @keydown.enter.space.prevent="triggerFileInput"
      >
        <div
          class="shrink-0 w-8 h-8 rounded-lg bg-dark-700 flex items-center justify-center text-dark-400 group-hover:text-accent-500 transition-colors"
        >
          <span
            v-if="loading"
            class="text-[10px] font-bold text-accent-500"
          >
            {{ progress }}%
          </span>
          <IconComponent
            v-else
            icon-name="Hi/HiOutlineCloudUpload"
            class="w-5 h-5"
          />
        </div>
        <div class="flex flex-col min-w-0 flex-1">
          <span class="text-sm font-medium text-foreground truncate">
            {{
              loading
                ? "Mengunggah..."
                : fileName
                  ? fileName
                  : "Pilih File"
            }}
          </span>
          <div
            v-if="loading"
            class="mt-1 w-full h-1 bg-dark-700 rounded-full overflow-hidden"
          >
            <div
              class="h-full bg-accent-500 transition-all duration-300"
              :style="{ width: `${progress}%` }"
            />
          </div>
        </div>
      </div>
      <span
        v-if="errorMsg"
        class="text-xs text-neon-red"
      >{{
        errorMsg
      }}</span>
      <span
        v-if="!errorMsg && !loading && f.fileMaxSize"
        class="text-[10px] text-dark-400"
      >
        Max: {{ formatFileSize(f.fileMaxSize ?? 0) }}
      </span>
    </div>
    <!-- Preview -->
    <template v-if="value">
      <div
        v-if="isImage"
        class="mt-2 relative w-24 h-24 rounded-lg overflow-hidden border border-dark-600 bg-dark-800"
      >
        <Image
          :src="value"
          alt="Preview"
          class="w-full h-full object-cover"
        />
      </div>
      <div
        v-else-if="isAudio"
        class="mt-2"
      >
        <audio
          :src="value"
          controls
          class="w-full h-12"
        />
      </div>
      <div
        v-else-if="isVideo"
        class="mt-2"
      >
        <video
          :src="value"
          controls
          class="w-full max-w-sm rounded-lg border border-dark-600 bg-dark-800"
        />
      </div>
      <span
        v-else
        class="text-xs text-neon-green break-all mt-1 block"
      >
        Uploaded: {{ value }}
      </span>
    </template>
  </div>
</template>
