import type { SourceFile } from "./api";
import { LIMITS } from "./rules";

/** Lee los .py elegidos del disco. Rechaza antes de leer lo que nunca se podría entregar. */
export async function readPyFiles(
  list: File[],
): Promise<{ files: SourceFile[]; warnings: string[] }> {
  const skipped: string[] = [];
  const picked: { path: string; file: File }[] = [];
  for (const file of list) {
    // Al subir una carpeta, la ruta trae delante la carpeta elegida: se quita.
    const path = file.webkitRelativePath
      ? file.webkitRelativePath.split("/").slice(1).join("/")
      : file.name;
    if (path.endsWith(".py") && !path.split("/").includes("__pycache__")) picked.push({ path, file });
    else skipped.push(path);
  }
  if (picked.length > LIMITS.files) {
    return {
      files: [],
      warnings: [`Elegiste ${picked.length} archivos .py; el máximo es ${LIMITS.files}. No se cargó ninguno.`],
    };
  }
  if (picked.reduce((n, p) => n + p.file.size, 0) > LIMITS.totalBytes) {
    return { files: [], warnings: ["Los archivos superan 256 KB en total. No se cargó ninguno."] };
  }
  const files = await Promise.all(
    picked.map(async ({ path, file }) => ({ path, content: await file.text() })),
  );
  const warnings: string[] = [];
  if (skipped.length) {
    const more = skipped.length > 5 ? ` y ${skipped.length - 5} más` : "";
    warnings.push(`Se omitieron por no ser .py: ${skipped.slice(0, 5).join(", ")}${more}.`);
  }
  const broken = files.filter((f) => f.content.includes("�")).map((f) => f.path);
  if (broken.length) {
    warnings.push(`Revisa los caracteres especiales de ${broken.join(", ")}: no está en UTF-8.`);
  }
  return { files, warnings };
}
