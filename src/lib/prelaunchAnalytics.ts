declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  }
}

const sentConversions = new Set<string>();

export type PrelaunchEvent =
  | "prelaunch_primary_cta_click"
  | "prelaunch_interest_start"
  | "prelaunch_interest_saved"
  | "prelaunch_suggestion_saved"
  | "prelaunch_support_click"
  | "prelaunch_partnership_click";

export function trackPrelaunchEvent(event: PrelaunchEvent, once = false) {
  if (once && sentConversions.has(event)) return;
  if (once) sentConversions.add(event);

  window.gtag?.("event", event, {
    event_category: "prelaunch",
    event_label: event,
  });
}

/**
 * Envia "CompleteRegistration" à Meta apenas após pré-inscrição confirmada pelo servidor.
 * DESLIGADO até a regra antiga de "Cadastro concluído" ser desativada no Gerenciador de Eventos da Meta
 * (ela hoje dispara em visitas comuns; ligar antes duplicaria a contagem).
 */
export const META_REGISTRATION_ENABLED = true;

export function trackMetaRegistration() {
  if (!META_REGISTRATION_ENABLED || sentConversions.has("meta_registration")) return;
  sentConversions.add("meta_registration");
  // Sem dados pessoais: apenas o evento e um ID para a Meta não contar repetido.
  window.fbq?.("track", "CompleteRegistration", { content_name: "pre_inscricao_iii", currency: "BRL", value: 0 }, { eventID: crypto.randomUUID() });
}

export function getUtmData() {
  const params = new URLSearchParams(window.location.search);
  const value = (key: string) => params.get(key)?.slice(0, 200) || null;
  return {
    utm_source: value("utm_source"),
    utm_medium: value("utm_medium"),
    utm_campaign: value("utm_campaign"),
    utm_content: value("utm_content"),
    utm_term: value("utm_term"),
  };
}