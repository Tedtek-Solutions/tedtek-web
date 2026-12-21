import type {
  Customer,
} from "@/api/auth/auth.contract";

import {
  LogoutButton,
} from "@/features/auth/components/logout-button";

import {
  WebsiteDraftsList,
} from "@/features/website-drafts/components/website-drafts-list";

interface CustomerDashboardProps {
  customer: Customer;
}

export function CustomerDashboard({
  customer,
}: CustomerDashboardProps) {
  return (
    <div className="space-y-10">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Welcome, {customer.firstName}
          </h1>

          <p className="mt-2 text-muted-foreground">
            Manage your Tedtek websites
            from one place.
          </p>

          <p className="mt-1 text-sm text-muted-foreground">
            {customer.email}
          </p>
        </div>

        <LogoutButton />
      </div>

      <WebsiteDraftsList
        key={customer.id}
      />
    </div>
  );
}