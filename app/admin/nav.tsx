import { SectionNav } from "@/app/components/ui";

export const AdminNav = () => (
  <SectionNav
    label="Administración"
    links={[
      { href: "/admin/organizacion", label: "Organización" },
      { href: "/admin/miembros", label: "Miembros" },
      { href: "/admin/plan", label: "Plan" },
    ]}
  />
);
