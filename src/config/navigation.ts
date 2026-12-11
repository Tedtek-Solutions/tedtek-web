export interface NavigationItem {
  label: string;
  href: string;
  children?: readonly NavigationItem[];
}

export const navigation = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Solutions",
    href: "/#solutions",
  },
  {
    label: "Pricing",
    href: "/pricing",
  },
  {
    label: "Free Tools",
    href: "/tools",
  }
] as const satisfies readonly NavigationItem[];