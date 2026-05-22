import satellite from "@/lib/satellite";
import type { Response } from "@/types/response";

export const settingService = {
  getAll: async () => {
    const response =
      await satellite.get<Response<Record<string, string | undefined>>>(
        "/api/setting/all",
      );
    const data = response.data.data;
    Object.entries(data).forEach(([key, val]) => {
      if (val !== undefined) {
        localStorage.setItem(`setting:${key}`, val);
      }
    });
    return data;
  },

  setSettings: async (data: Record<string, string>) => {
    const response = await satellite.put<Response<unknown>>(
      "/api/setting/set",
      data,
    );
    Object.entries(data).forEach(([key, val]) => {
      localStorage.setItem(`setting:${key}`, val);
    });
    return response.data;
  },

  changePassword: async (previous_password: string, password: string) => {
    const response = await satellite.post<Response<unknown>>(
      "/api/user/change-password",
      {
        previous_password,
        password,
      },
    );
    return response.data;
  },

  toggleMaintenance: async () => {
    const response = await satellite.post<
      Response<{ maintenance_mode: boolean }>
    >("/api/setting/toggle-maintenance");
    return response.data;
  },
};
