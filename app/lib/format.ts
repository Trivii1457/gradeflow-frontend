const dateTime = new Intl.DateTimeFormat("es", { dateStyle: "medium", timeStyle: "short" });
const date = new Intl.DateTimeFormat("es", { dateStyle: "medium" });

export const formatDateTime = (iso: string) => dateTime.format(new Date(iso));
export const formatDate = (iso: string) => date.format(new Date(iso));
export const formatScore = (score: number | null) => (score === null ? "—" : score.toFixed(2));
export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
