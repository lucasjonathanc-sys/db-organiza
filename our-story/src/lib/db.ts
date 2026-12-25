import type { Database } from "./database.types";
export type Tables = Database["public"]["Tables"];
export type Table = keyof Tables;
export type Row<T extends Table> = Tables[T]["Row"];
export type Insert<T extends Table> = Tables[T]["Insert"];

const CODES: Record<string, string> = {
  "23505": "Já existe um registro igual a este.",
  "23503": "Este registro está em uso (por exemplo, tem pagamentos registrados). Remova antes o que depende dele.",
  "42501": "Você não tem permissão para fazer isso.",
  "23502": "Falta preencher um campo obrigatório.",
  "22P02": "Um dos valores está em formato inválido.",
  "22003": "Valor alto demais.",
  PGRST116: "Este registro não existe mais. Talvez tenha sido apagado pelo seu par.",
};
const AUTH: Record<string, string> = {
  invalid_credentials: "E-mail ou senha incorretos.",
  email_not_confirmed: "Confirme seu e-mail pelo link que enviamos antes de entrar.",
  user_already_exists: "Já existe uma conta com este e-mail.",
  weak_password: "Use uma senha mais forte, com pelo menos 8 caracteres.",
  same_password: "A nova senha precisa ser diferente da atual.",
  over_email_send_rate_limit: "Muitos e-mails em pouco tempo. Espere alguns minutos e tente de novo.",
  over_request_rate_limit: "Muitas tentativas. Espere alguns minutos.",
  otp_expired: "Este link expirou ou já foi usado. Peça um novo.",
};
export function errorText(e: unknown): string {
  const x = e as { code?: string; message?: string } | null;
  const m = x?.message ?? "";
  if (/fetch|network|load failed/i.test(m)) return "Sem conexão. Verifique a internet e tente de novo.";
  if (x?.code && AUTH[x.code]) return AUTH[x.code];
  // mensagens das regras do banco já estão em português; as do próprio Postgres, não
  if (x?.code && CODES[x.code] && /violates|duplicate key|permission denied|invalid input|overflow|JSON object|cannot coerce/i.test(m)) return CODES[x.code];
  if (x?.code === "23514" && /violates/.test(m)) return "Um dos valores não é permitido. Confira os campos.";
  return m || "Algo deu errado. Tente de novo.";
}
