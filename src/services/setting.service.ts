import satellite from "@/lib/satellite";
import type { Response } from "@/types/response";

export const settingService = {
  getAll: async () => {
    const response =
      await satellite.get<Response<Record<string, string | undefined>>>(
        "/api/setting/all",
      );
    return response.data.data;
  },

  setSettings: async (data: Record<string, string>) => {
    const response = await satellite.put<Response<unknown>>(
      "/api/setting/set",
      data,
    );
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
