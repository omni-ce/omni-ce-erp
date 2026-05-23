import { LanguageKey } from "@/types/world";

export interface LanguageText {
  // landing - hero
  landing_badge: string;
  landing_title: string;
  landing_subtitle: string;
  landing_go_to_dashboard: string;
  landing_login_now: string;
  landing_view_on_github: string;
  landing_ready_in: string;

  // landing - features
  landing_capabilities: string;
  landing_everything_you_need: string;
  landing_features_description: string;
  landing_learn_more: string;
  landing_feature_blazing_fast_title: string;
  landing_feature_blazing_fast_desc: string;
  landing_feature_app_layout_title: string;
  landing_feature_app_layout_desc: string;
  landing_feature_auth_roles_title: string;
  landing_feature_auth_roles_desc: string;
  landing_feature_theme_system_title: string;
  landing_feature_theme_system_desc: string;
  landing_feature_multi_language_title: string;
  landing_feature_multi_language_desc: string;
  landing_feature_database_ready_title: string;
  landing_feature_database_ready_desc: string;

  // landing - requirements
  landing_minimum_requirements: string;

  // landing - quickstart
  landing_steps: string;
  landing_get_started_in_seconds: string;
  landing_three_steps: string;
  landing_run: string;

  // landing - cta
  landing_get_started: string;
  landing_ready_to_build: string;
  landing_cta_description: string;
  landing_open_dashboard: string;
  landing_read_docs: string;

  // shared - nav
  shared_logout: string;
  shared_login: string;
  shared_switch_language: string;
  shared_light_mode: string;
  shared_dark_mode: string;

  // auth
  auth_admin_dashboard: string;
  auth_authentication_required: string;
  auth_username: string;
  auth_password: string;
  auth_connecting: string;
  auth_sign_in: string;
  auth_secure_dashboard_access: string;
  auth_invalid_credentials: string;
  auth_select_role: string;
  auth_select_division_and_role: string;
  auth_welcome: string;

  // auth - register
  auth_create_account: string;
  auth_register: string;
  auth_full_name: string;
  auth_email: string;
  auth_confirm_password: string;
  auth_registering: string;
  auth_already_have_account: string;
  auth_dont_have_account: string;
  auth_password_mismatch: string;

  // auth - forgot password
  auth_forgot_password: string;
  auth_forgot_password_description: string;
  auth_send_reset_link: string;
  auth_sending: string;
  auth_back_to_login: string;
  auth_reset_link_sent: string;

  // auth - reset password
  auth_reset_password: string;
  auth_new_password: string;
  auth_resetting: string;
  auth_password_reset_success: string;

  // shared - error
  error: {
    client: {
      badRequest: string;
      unauthorized: string;
      notFound: string;
      forbidden: string;
    };
    server: {
      internalServerError: string;
      serviceUnavailable: string;
      unknownError: string;
      unknownErrorCode: string;
    };
  };
}

interface Language {
  code: LanguageKey;
  text: LanguageText;
}

export default Language;
