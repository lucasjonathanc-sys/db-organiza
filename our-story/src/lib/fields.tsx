"use client";
// Formulários usados em mais de um módulo.
import type { Field } from "@/components/form";
import * as L from "./labels";
export const vendorFields: Field[] = [
  { name: "name", label: "Nome", required: true }, { name: "category_id", label: "Categoria", type: "category", project: "wedding" },
  { name: "is_venue", label: "É um espaço ou local do evento", type: "bool", full: true },
  { name: "status", label: "Negociação", type: "select", options: L.DEAL, required: true, hint: "Com contrato cadastrado, acompanha o contrato" }, { name: "city", label: "Cidade", suggestions: L.CITIES }, { name: "address", label: "Endereço", full: true },
  { name: "phone", label: "Telefone", type: "tel" }, { name: "email", label: "E-mail", type: "email" }, { name: "website", label: "Site", type: "url" }, { name: "instagram", label: "Instagram", placeholder: "@perfil" },
  { name: "capacity", label: "Capacidade (pessoas)", type: "int", max: 100000 }, { name: "published_price", label: "Preço publicado", type: "money" }, { name: "rating", label: "Avaliação (0 a 5)", type: "decimal", max: 5 }, { name: "rating_count", label: "Número de avaliações", type: "int" },
  { name: "services", label: "Serviços inclusos", type: "textarea" }, { name: "differentials", label: "Diferenciais", type: "textarea" }, { name: "photo_path", label: "Foto", type: "image" },
  { name: "source", label: "Fonte das informações", placeholder: "Site, indicação, visita…" }, { name: "source_url", label: "Link da fonte", type: "url" }, { name: "consulted_at", label: "Data da consulta", type: "date" },
  { name: "verified", label: "Confirmamos as informações com o fornecedor", type: "bool", full: true }, { name: "verified_notes", label: "O que foi confirmado e o que falta", type: "textarea" }, { name: "favorite", label: "Favorito", type: "bool" }, { name: "notes", label: "Observações", type: "textarea" }];
export const quoteFields: Field[] = [{ name: "vendor_id", label: "Fornecedor", type: "ref", table: "vendors", required: true }, { name: "description", label: "Descrição", required: true }, { name: "amount", label: "Valor", type: "money", required: true }, { name: "quoted_on", label: "Recebido em", type: "date" }, { name: "valid_until", label: "Válido até", type: "date" }, { name: "included", label: "O que inclui", type: "textarea" }, { name: "notes", label: "Observações", type: "textarea" }];
// "Parcialmente pago" e "Totalmente pago" não são escolhidos: resultam dos pagamentos registrados.
export const contractFields: Field[] = [
  { name: "vendor_name", label: "Fornecedor", required: true }, { name: "vendor_id", label: "Ligar a um fornecedor salvo", type: "ref", table: "vendors" }, { name: "service", label: "Serviço" }, { name: "contact", label: "Contato" },
  { name: "project", label: "Projeto", type: "select", options: L.PROJECT, required: true }, { name: "category_id", label: "Categoria", type: "category" },
  { name: "initial_quote", label: "Orçamento inicial", type: "money" }, { name: "negotiated_amount", label: "Valor negociado", type: "money" }, { name: "contracted_amount", label: "Valor contratado", type: "money" },
  { name: "status", label: "Status", type: "select", options: L.DEAL.filter(o => o[0] !== "partially_paid" && o[0] !== "paid"), required: true, hint: "Os status de pagamento mudam sozinhos conforme você registra pagamentos", show: v => v.status !== "partially_paid" && v.status !== "paid" },
  { name: "signed_on", label: "Assinado em", type: "date" }, { name: "notes", label: "Observações", type: "textarea" }];
export const taskFields: Field[] = [
  { name: "title", label: "Tarefa", required: true, full: true }, { name: "assignee_id", label: "Responsável", type: "member" }, { name: "status", label: "Status", type: "select", options: L.TASK, required: true, hint: "Atrasado aparece sozinho quando o prazo passa" },
  { name: "start_date", label: "Início", type: "date" }, { name: "due_date", label: "Prazo", type: "date" }, { name: "priority", label: "Prioridade", type: "select", options: L.PRIORITY, required: true }, { name: "project", label: "Projeto", type: "select", options: L.PROJECT, required: true },
  { name: "category_id", label: "Categoria", type: "category" }, { name: "vendor_id", label: "Fornecedor", type: "ref", table: "vendors" }, { name: "notes", label: "Observações", type: "textarea" }];
export const visitFields: Field[] = [
  { name: "vendor_id", label: "Fornecedor", type: "ref", table: "vendors", required: true, full: true }, { name: "visit_date", label: "Data", type: "date", required: true }, { name: "visit_time", label: "Horário", type: "time" }, { name: "address", label: "Endereço", full: true }, { name: "participants", label: "Quem vai", full: true },
  { name: "questions", label: "Perguntas para fazer", type: "textarea" }, { name: "impressions", label: "Impressões", type: "textarea" }, { name: "photo_paths", label: "Fotos", type: "images" }, { name: "quoted_amount", label: "Orçamento apresentado", type: "money" }, { name: "done", label: "Visita realizada", type: "bool" }, { name: "next_steps", label: "Próximos passos", type: "textarea" }];
