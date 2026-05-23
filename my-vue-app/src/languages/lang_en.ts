import Language from "@/types/language";
import { LanguageKey } from "@/types/world";

const lang: Language = {
  code: LanguageKey.EN,
  text: {
    // landing - hero
    landing_badge: "Open Source Starter Template",
    landing_title: "Build Full-Stack Apps",
    landing_subtitle:
      "Clone this project and start coding. Pre-configured with authentication, admin dashboard, dark/light theme, multi-language, and production-ready Docker setup.",
    landing_go_to_dashboard: "Go to Dashboard",
    landing_login_now: "Login Now",
    landing_view_on_github: "View on GitHub",
    landing_ready_in: "ready in",

    // landing - features
    landing_capabilities: "Capabilities",
    landing_everything_you_need: "Everything You Need",
    landing_features_description:
      "Pre-configured and production-ready. Just clone, customize, and deploy.",
    landing_learn_more: "Learn more",
    landing_feature_blazing_fast_title: "Blazing Fast",
    landing_feature_blazing_fast_desc:
      "Vue 3 + Vite for instant HMR, Go compiled backend for peak performance.",
    landing_feature_app_layout_title: "App Layout Ready",
    landing_feature_app_layout_desc:
      "Sidebar, top bar, responsive navigation, and dark/light mode built-in.",
    landing_feature_auth_roles_title: "Auth & Roles",
    landing_feature_auth_roles_desc:
      "JWT authentication with role-based access control out of the box.",
    landing_feature_theme_system_title: "Theme System",
    landing_feature_theme_system_desc:
      "CSS custom properties with TailwindCSS v4. Dark and light modes supported.",
    landing_feature_multi_language_title: "Multi-Language",
    landing_feature_multi_language_desc:
      "Built-in i18n store with toggle. Add new languages in minutes.",
    landing_feature_database_ready_title: "Database Ready",
    landing_feature_database_ready_desc:
      "GORM + SQLite (or PostgreSQL/MySQL). Auto-migration on startup.",

    // landing - requirements
    landing_minimum_requirements: "Minimum Requirements",

    // landing - quickstart
    landing_steps: "Steps",
    landing_get_started_in_seconds: "Get Started in Seconds",
    landing_three_steps: "Three steps to your new project.",
    landing_run: "Run",

    // landing - cta
    landing_get_started: "Get Started",
    landing_ready_to_build: "Ready to Build?",
    landing_cta_description:
      "This template is open source and free to use. Star it on GitHub and start shipping your next project.",
    landing_open_dashboard: "Open Dashboard",
    landing_read_docs: "Read Docs",

    // shared - nav
    shared_logout: "Logout",
    shared_login: "Login",
    shared_switch_language: "Switch language",
    shared_light_mode: "Switch to light mode",
    shared_dark_mode: "Switch to dark mode",

    // auth
    auth_admin_dashboard: "Admin Dashboard",
    auth_authentication_required: "authentication required",
    auth_username: "Username",
    auth_password: "Password",
    auth_connecting: "Connecting...",
    auth_sign_in: "Sign In",
    auth_secure_dashboard_access: "Secure Dashboard Access",
    auth_invalid_credentials: "Invalid username or password",
    auth_select_role: "Select Role",
    auth_select_division_and_role: "select division and role",
    auth_welcome: "Welcome,",

    // auth - register
    auth_create_account: "Create Account",
    auth_register: "Register",
    auth_full_name: "Full Name",
    auth_email: "Email",
    auth_confirm_password: "Confirm Password",
    auth_registering: "Registering...",
    auth_already_have_account: "Already have an account?",
    auth_dont_have_account: "Don't have an account?",
    auth_password_mismatch: "Passwords do not match",

    // auth - forgot password
    auth_forgot_password: "Forgot Password",
    auth_forgot_password_description:
      "Enter your email address and we'll send you a link to reset your password.",
    auth_send_reset_link: "Send Reset Link",
    auth_sending: "Sending...",
    auth_back_to_login: "Back to Login",
    auth_reset_link_sent:
      "If an account with that email exists, a reset link has been sent.",

    // auth - reset password
    auth_reset_password: "Reset Password",
    auth_new_password: "New Password",
    auth_resetting: "Resetting...",
    auth_password_reset_success:
      "Password reset successfully. You can now login.",

    // shared - error
    error: {
      client: {
        badRequest: "Bad Request",
        unauthorized: "Unauthorized",
        notFound: "Not Found",
        forbidden: "Forbidden",
      },
      server: {
        internalServerError: "Internal Server Error",
        serviceUnavailable: "Service Unavailable",
        unknownError: "Unknown Error",
        unknownErrorCode: "Unknown Error Code",
      },
    },
  },
};

export default lang;
