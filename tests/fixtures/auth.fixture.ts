import type {
  Customer,
  LoginInput,
  RegisterInput,
  AuthResponse,
} from "@/api/auth/auth.contract";

export const validCustomer: Customer = {
  id: "customer-1",
  firstName: "Example",
  lastName: "Customer",
  email: "customer@example.com",
  emailVerifiedAt: null,
};

export const validRegistration: RegisterInput = {
  firstName: validCustomer.firstName,
  lastName: validCustomer.lastName,
  email: validCustomer.email,
  password: "Example-secure-password-2026!",
};

export const validLogin: LoginInput = {
  email: validRegistration.email,
  password: validRegistration.password,
};

export const validSessionToken = Buffer.alloc(
  32,
  1,
).toString("base64url");

export const validAuthResponse: AuthResponse = {
  success: true,
  message: "Logged in successfully.",

  data: {
    customer: validCustomer,
  },
};

export function createBackendAuthResponse() {
  return {
    ...validAuthResponse,

    data: {
      customer: validCustomer,

      session: {
        token: validSessionToken,

        expiresAt: new Date(
          Date.now() + 60 * 60 * 1000,
        ).toISOString(),
      },
    },
  };
}

export const validLogoutResponse = {
  success: true,
  message: "Logged out successfully.",
  data: null,
} as const;