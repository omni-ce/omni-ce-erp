import { useEffect, useState } from "react";
import GuardLayout from "@/components/GuardLayout";
import DynamicForm, { type DynamicFormField } from "@/components/DynamicForm";
import { useLanguageStore } from "@/stores/languageStore";
import { settingService } from "@/services/setting.service";
import { IconComponent } from "@/components/ui/IconSelector";
import SectionTitle from "@/components/SectionTitle";
import { useSettingStore } from "@/stores/settingStore";

interface Props {
  ruleKey: string;
}

export default function ApplicationPage({ ruleKey }: Props) {
  const { language } = useLanguageStore();
  const setSettingsState = useSettingStore((state) => state.setSettingsState);

  const [formData, setFormData] = useState<Record<string, string>>({
    app_name: "",
    is_force_login: "false",
    is_hide_maintenance: "false",
    is_hide_dev_info: "false",
    is_hide_documentation: "false",
    is_show_chat_button_side: "false",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");

  // Fetch settings on mount
  useEffect(() => {
    settingService
      .getAll()
      .then((settings) => {
        setFormData({
          app_name: settings.app_name ?? "React Go",
          is_force_login: settings.is_force_login ?? "false",
          is_hide_maintenance: settings.is_hide_maintenance ?? "false",
          is_hide_dev_info: settings.is_hide_dev_info ?? "false",
          is_hide_documentation: settings.is_hide_documentation ?? "false",
          is_show_chat_button_side: settings.is_show_chat_button_side ?? "false",
        });
      })
      .catch((err: unknown) => {
        console.error("Failed to load application settings:", err);
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, []);

  const fields: DynamicFormField[] = [
    {
      key: "app_name",
      label: language({ id: "Nama Aplikasi", en: "Application Name" }),
      type: "text",
      required: true,
      col: 12,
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
  ];

  const handleSubmit = async (e: React.SyntheticEvent) => {
    e.preventDefault();
    if (isSaving) return;

    setIsSaving(true);
    setToastMsg("");

    try {
      await setSettingsState(formData);
      setToastType("success");
      setToastMsg(
        language({
          id: "Pengaturan aplikasi berhasil disimpan.",
          en: "Application settings saved successfully.",
        }),
      );
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: unknown) {
      console.error(err);
      setToastType("error");
      setToastMsg(
        language({
          id: "Gagal menyimpan pengaturan aplikasi.",
          en: "Failed to save application settings.",
        }),
      );
    } finally {
      setIsSaving(false);
      setTimeout(() => setToastMsg(""), 3500);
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
        {/* Toast */}
        {toastMsg && (
          <div
            className={`px-4 py-3 rounded-xl text-sm fixed top-4 right-4 z-50 shadow-lg animate-slide-in-right ${
              toastType === "success"
                ? "bg-neon-green/10 border border-neon-green/20 text-neon-green"
                : "bg-neon-red/10 border border-neon-red/20 text-neon-red"
            }`}
          >
            {toastMsg}
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-accent-500/30 border-t-accent-500 rounded-full animate-spin" />
            <p className="text-xs text-dark-400 mt-3">
              {language({
                id: "Memuat pengaturan...",
                en: "Loading settings...",
              })}
            </p>
          </div>
        ) : (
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
        )}
      </div>
    </GuardLayout>
  );
}
