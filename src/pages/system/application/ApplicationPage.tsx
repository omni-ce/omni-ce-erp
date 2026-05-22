import { useState } from "react";
import GuardLayout from "@/components/GuardLayout";
import DynamicForm, { type DynamicFormField } from "@/components/DynamicForm";
import { useLanguageStore } from "@/stores/languageStore";
import { IconComponent } from "@/components/ui/IconSelector";
import SectionTitle from "@/components/SectionTitle";
import { useSettingStore } from "@/stores/settingStore";
import { LanguageKey } from "@/types/world";

interface Props {
  ruleKey: string;
}

export default function ApplicationPage({ ruleKey }: Props) {
  const { language } = useLanguageStore();
  const setSettingsState = useSettingStore((state) => state.setSettingsState);
  const settings = useSettingStore(
    (state) => state.settings as Record<string, string | undefined>,
  );

  const [formData, setFormData] = useState<Record<string, string>>(() => ({
    app_name: settings.app_name ?? "React Go",
    is_force_login: settings.is_force_login ?? "false",
    is_hide_maintenance: settings.is_hide_maintenance ?? "false",
    is_hide_dev_info: settings.is_hide_dev_info ?? "false",
    is_hide_documentation: settings.is_hide_documentation ?? "false",
    is_show_chat_button_side: settings.is_show_chat_button_side ?? "false",
    is_use_register: settings.is_use_register ?? "false",
    register: settings.register ?? "",
  }));

  const [isSaving, setIsSaving] = useState(false);

  const fields: DynamicFormField[] = [
    {
      key: "app_name",
      label: language({ id: "Nama Aplikasi", en: "Application Name" }),
      type: "text",
      required: true,
      col: 6,
    },
    {
      key: "app_logo_url",
      label: language({ id: "Logo Aplikasi", en: "Application Logo" }),
      type: "file",
      required: true,
      col: 6,
      fileMaxSize: 1024 * 1024 * 2, // MB
      fileTemplate: "company",
    },
    {
      key: "is_force_login",
      label: language({ id: "Paksa Login", en: "Force Login" }),
      type: "switch",
      col: 3,
    },
    {
      key: "is_hide_maintenance",
      label: language({
        id: "Sembunyikan Pemeliharaan",
        en: "Hide Maintenance",
      }),
      type: "switch",
      col: 3,
    },
    {
      key: "is_hide_dev_info",
      label: language({
        id: "Sembunyikan Info Dev",
        en: "Hide Dev Info",
      }),
      type: "switch",
      col: 3,
    },
    {
      key: "is_hide_documentation",
      label: language({
        id: "Sembunyikan Dokumentasi",
        en: "Hide Documentation",
      }),
      type: "switch",
      col: 3,
    },
    {
      key: "is_show_chat_button_side",
      label: language({ id: "Tampilkan Tombol Chat", en: "Show Chat Button" }),
      type: "switch",
      col: 3,
    },

    {
      key: "is_use_register",
      label: language({ id: "Gunakan Registrasi", en: "Use Register" }),
      type: "switch",
      col: 3,
    },

    // ----------------------------------------------------------------------- //

    {
      key: "register",
      label: language({ id: "Registrasi", en: "Register" }),
      type: "object",
      col: 12,
      showOnTrue: "is_use_register",
      objectOutput: "string", // string | json
      children: [
        {
          key: "default_role_id",
          label: language({ id: "Role Default", en: "Default Role" }),
          type: "select",
          col: 3,
          selectOptions: "roles",
        },
      ],
    },
  ];

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);

    try {
      await setSettingsState(formData);
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <GuardLayout
      ruleKey={ruleKey}
      title={{
        id: "Aplikasi",
        en: "Application",
      }}
      subtitle={{
        id: "ini adalah halaman setup aplikasi",
        en: "this is application setup page",
      }}
    >
      <div className="max-w-7xl mx-auto space-y-6 animate-fade-in">
        <form
          onSubmit={handleSubmit}
          className="bg-dark-800 border border-dark-600/40 rounded-2xl p-6 space-y-6 animate-fade-in"
        >
          <SectionTitle>
            {language({
              id: "Konfigurasi Sistem",
              en: "System Configuration",
            })}
          </SectionTitle>

          <DynamicForm
            fields={fields}
            formData={formData}
            onChange={(key, val) =>
              setFormData((prev) => ({ ...prev, [key]: String(val) }))
            }
            disabled={isSaving}
          />

          <div className="flex justify-end pt-4 border-t border-dark-600/40">
            <button
              type="submit"
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 bg-accent-500 hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-accent-500/25 active:scale-[0.98]"
            >
              {isSaving ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <IconComponent iconName="Ri/RiSaveLine" className="w-4 h-4" />
              )}
              {language({ id: "Simpan Perubahan", en: "Save Changes" })}
            </button>
          </div>
        </form>
      </div>
    </GuardLayout>
  );
}
