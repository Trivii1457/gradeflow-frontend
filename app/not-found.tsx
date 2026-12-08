import type { Metadata } from "next";
import { ButtonLink } from "./components/Button";
import { Empty, Page } from "./components/ui";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NotFound() {
  return (
    <Page>
      <Empty title="Esta página no existe">
        <ButtonLink href="/">Ir al inicio</ButtonLink>
      </Empty>
    </Page>
  );
}
