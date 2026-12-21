import type {
  Customer,
  LoginInput,
  RegisterInput,
} from "@/api/auth/auth.contract";

export type AuthSession =
  | {
      status: "idle";
      customer: null;
    }
  | {
      status: "checking";
      customer: null;
    }
  | {
      status: "authenticated";
      customer: Customer;
    }
  | {
      status: "anonymous";
      customer: null;
    }
  | {
      status: "unavailable";
      customer: null;
      message: string;
    };

export type AuthAction =
  | "login"
  | "register"
  | "logout";

export interface AuthApi {
  getCurrentCustomer: () => Promise<Customer | null>;

  loginCustomer: (
    input: LoginInput,
  ) => Promise<Customer>;

  registerCustomer: (
    input: RegisterInput,
  ) => Promise<Customer>;

  logoutCustomer: () => Promise<void>;
}

export interface AuthState {
  session: AuthSession;

  pendingAction: AuthAction | null;

  actionError: string | null;

  initialize: () => Promise<void>;

  refreshSession: () => Promise<void>;

  login: (
    input: LoginInput,
  ) => Promise<Customer>;

  register: (
    input: RegisterInput,
  ) => Promise<Customer>;

  logout: () => Promise<void>;

  clearError: () => void;
}