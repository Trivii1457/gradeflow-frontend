import { SectionNav } from "@/app/components/ui";

export const PlatformNav = () => (
  <SectionNav
    label="Panel del propietario"
    links={[
      { href: "/plataforma", label: "Resumen" },
      { href: "/plataforma/organizaciones", label: "Organizaciones" },
    ]}
  />
);
