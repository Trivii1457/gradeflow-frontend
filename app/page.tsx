import type { Metadata } from "next";
import Landing from "./landing";

export const metadata: Metadata = {
  title: { absolute: "GradeFlow: calificación automática de tareas de Python" },
  description:
    "GradeFlow califica automáticamente las tareas de programación en Python de tus estudiantes: nota de 0 a 5 y comentarios sobre su código en minutos.",
};

export default function Page() {
  return <Landing />;
}
