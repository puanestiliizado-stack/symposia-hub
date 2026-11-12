import { useCallback, useEffect, useState } from "react";
import { EDITION_III_ID } from "@/config/editions";
import { CheckCircle2, Loader2 } from "lucide-react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { PRELAUNCH_CONFIG, SUGGESTION_CATEGORIES } from "@/config/prelaunch";
import { getUtmData, trackMetaRegistration, trackPrelaunchEvent } from "@/lib/prelaunchAnalytics";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const interestSchema = z.object({
  primeiro_nome: z.string().trim().min(2, "Informe seu primeiro nome.").max(80),
  canal: z.enum(["whatsapp", "email"]),
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
  whatsapp: z.string().refine((v) => { const d = v.replace(/\D/g, ""); return d.length >= 10 && d.length <= 13; }, "Informe um WhatsApp válido com DDD."),
  cidade_uf: z.string().trim().min(2, "Informe sua cidade/UF.").max(120),
  consentimento: z.literal(true, { errorMap: () => ({ message: "Marque o consentimento para continuar." }) }),
});

export function useBenefitRemaining() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    const { data, error } = await supabase.rpc("prelaunch_beneficio_restante", { p_edition_id: EDITION_III_ID });
    if (error || typeof data !== "number") { setFailed(true); setRemaining(null); return; }
    setFailed(false); setRemaining(data);
  }, []);
  useEffect(() => { refresh(); }, [refresh]);
  return { remaining, failed, refresh };
}

export function BenefitNotice({ remaining, failed }: { remaining: number | null; failed: boolean }) {
  if (failed) return <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">Contagem do benefício indisponível no momento.</p>;
  if (remaining === null) return null;
  if (remaining === 0) return <p className="rounded-md border bg-muted p-3 text-sm text-muted-foreground">Os benefícios de 15% para os primeiros 100 pré-inscritos foram esgotados. Você ainda pode se pré-inscrever para receber o aviso de abertura.</p>;
  return <p className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm font-medium text-foreground">Restam {remaining} benefícios de 15% para os primeiros 100 pré-inscritos.<span className="mt-1 block text-xs font-normal text-muted-foreground">Desconto válido no lançamento das inscrições. Não é vaga garantida.</span></p>;
}

export function InterestForm() {
  const benefit = useBenefitRemaining();
  const [result, setResult] = useState<"created" | "duplicate" | null>(null);
  const [granted, setGranted] = useState<boolean | null>(null);
  const [form, setForm] = useState({ primeiro_nome: "", canal: "whatsapp" as "whatsapp" | "email", email: "", whatsapp: "", cidade_uf: "", consentimento: false, website: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [started, setStarted] = useState(false);

  const markStarted = () => {
    if (!started) {
      setStarted(true);
      trackPrelaunchEvent("prelaunch_interest_start", true);
    }
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const parsed = interestSchema.safeParse(form);
    if (!parsed.success) {
      const errs = Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]));
      setErrors(errs);
      const ids: Record<string, string> = { primeiro_nome: "interest-name", whatsapp: "interest-whatsapp", email: "interest-email", cidade_uf: "interest-city", consentimento: "interest-consent" };
      const first = Object.keys(ids).find((k) => errs[k]);
      if (first) document.getElementById(ids[first])?.focus();
      return;
    }
    setErrors({}); setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-prelaunch-interest", { body: { ...parsed.data, website: form.website, consentimento_versao: PRELAUNCH_CONFIG.consentVersion, ...getUtmData() } });
      if (error || data?.error) throw new Error(data?.error || "Não foi possível registrar sua pré-inscrição agora. Seus dados continuam no formulário; tente novamente.");
      if (data?.status === "duplicate") { setResult("duplicate"); setSuccess(true); return; }
      if (data?.status !== "created") throw new Error("Não foi possível confirmar sua pré-inscrição. Tente novamente.");
      setGranted(typeof data?.beneficio === "boolean" ? data.beneficio : null); setResult("created"); setSuccess(true);
      trackPrelaunchEvent("prelaunch_interest_saved", true); trackMetaRegistration();
      benefit.refresh();
    } catch (error) {
      setErrors({ form: error instanceof Error ? error.message : "Não foi possível registrar seu interesse. Tente novamente." });
    } finally { setLoading(false); }
  };

  if (success && result === "duplicate") return <div role="status" className="rounded-md border bg-muted p-6"><p className="font-semibold">Recebemos seu envio.</p><p className="mt-1 text-sm text-muted-foreground">Se estes contatos já constarem na pré-inscrição, nenhum dado foi alterado. Em caso de dúvida, fale com o suporte pelo WhatsApp.</p></div>;
  if (success) return <div role="status" className="space-y-3 rounded-md border border-success/30 bg-success/10 p-6 text-success"><CheckCircle2 className="size-7" /><p className="font-semibold">Pronto! Sua pré-inscrição foi registrada.</p><p className="text-sm">Você receberá o aviso pelo canal escolhido quando a organização divulgar a abertura.</p>{granted === true && <p className="rounded-md border border-primary/30 bg-primary/5 p-3 text-sm font-medium text-foreground">Seu cadastro está entre os 100 primeiros: benefício de 15% registrado para o lançamento das inscrições.</p>}{granted === false && <p className="text-sm text-muted-foreground">Os 100 benefícios de 15% já foram atribuídos. Você receberá normalmente o aviso de abertura.</p>}</div>;

  return (
    <form onSubmit={submit} onFocus={markStarted} className="space-y-5" noValidate aria-busy={loading}>
      <BenefitNotice {...benefit} />
      <div className="absolute -left-[9999px]" aria-hidden="true"><Label htmlFor="interest-website">Site</Label><Input id="interest-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
      <div><Label htmlFor="interest-name">Primeiro nome</Label><Input id="interest-name" className="mt-2" value={form.primeiro_nome} onChange={(e) => setForm({ ...form, primeiro_nome: e.target.value })} maxLength={80} aria-invalid={!!errors.primeiro_nome} aria-describedby={errors.primeiro_nome ? "interest-name-error" : undefined} />{errors.primeiro_nome && <p id="interest-name-error" className="mt-1 text-sm text-destructive">{errors.primeiro_nome}</p>}</div>
      <fieldset><legend className="text-sm font-medium">Canal preferido para o aviso</legend><RadioGroup value={form.canal} onValueChange={(value) => setForm({ ...form, canal: value as "whatsapp" | "email", })} className="mt-2 flex gap-5"><div className="flex items-center gap-2"><RadioGroupItem id="canal-whatsapp" value="whatsapp" /><Label htmlFor="canal-whatsapp">WhatsApp</Label></div><div className="flex items-center gap-2"><RadioGroupItem id="canal-email" value="email" /><Label htmlFor="canal-email">E-mail</Label></div></RadioGroup></fieldset>
      <div><Label htmlFor="interest-whatsapp">WhatsApp</Label><Input id="interest-whatsapp" className="mt-2" inputMode="tel" autoComplete="tel" required placeholder="(86) 99999-9999" value={form.whatsapp} onChange={(e) => setForm({ ...form, whatsapp: e.target.value })} maxLength={20} aria-invalid={!!errors.whatsapp} aria-describedby={errors.whatsapp ? "interest-whatsapp-error" : undefined} />{errors.whatsapp && <p id="interest-whatsapp-error" className="mt-1 text-sm text-destructive">{errors.whatsapp}</p>}</div>
      <div><Label htmlFor="interest-email">E-mail</Label><Input id="interest-email" className="mt-2" type="email" autoComplete="email" required placeholder="voce@exemplo.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} aria-invalid={!!errors.email} aria-describedby={errors.email ? "interest-email-error" : undefined} />{errors.email && <p id="interest-email-error" className="mt-1 text-sm text-destructive">{errors.email}</p>}</div>
      <div><Label htmlFor="interest-city">Cidade/UF</Label><Input id="interest-city" className="mt-2" required placeholder="Teresina/PI" value={form.cidade_uf} onChange={(e) => setForm({ ...form, cidade_uf: e.target.value })} maxLength={120} aria-invalid={!!errors.cidade_uf} aria-describedby={errors.cidade_uf ? "interest-city-error" : undefined} />{errors.cidade_uf && <p id="interest-city-error" className="mt-1 text-sm text-destructive">{errors.cidade_uf}</p>}</div>
      <div className="flex items-start gap-3"><Checkbox id="interest-consent" checked={form.consentimento} onCheckedChange={(checked) => setForm({ ...form, consentimento: checked === true })} aria-invalid={!!errors.consentimento} aria-describedby={errors.consentimento ? "interest-consent-error" : undefined} /><div><Label htmlFor="interest-consent" className="leading-relaxed">Quero receber novidades do III Simpósio Piauiense de TEA e TDAH pelo canal escolhido. Posso cancelar a qualquer momento.</Label>{errors.consentimento && <p id="interest-consent-error" className="mt-1 text-sm text-destructive">{errors.consentimento}</p>}</div></div>
      {errors.form && <p role="alert" className="text-sm text-destructive">{errors.form}</p>}
      <Button type="submit" className="min-h-12 w-full" disabled={loading}>{loading && <Loader2 className="size-4 animate-spin" />}Quero fazer minha pré-inscrição</Button>
      <p className="text-xs leading-relaxed text-muted-foreground">A pré-inscrição registra seu interesse para receber o aviso de abertura. Não é ingresso confirmado nem reserva de vaga.</p>
    </form>
  );
}

export function SuggestionForm() {
  const [form, setForm] = useState({ categoria: "", sugestao: "", nome: "", website: "" });
  const [error, setError] = useState(""); const [loading, setLoading] = useState(false); const [success, setSuccess] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!(form.categoria in SUGGESTION_CATEGORIES) || form.sugestao.trim().length < 10 || form.sugestao.trim().length > 1500) { setError("Selecione uma categoria e escreva uma sugestão entre 10 e 1.500 caracteres."); return; }
    setError(""); setLoading(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("create-prelaunch-suggestion", { body: { ...form, nome: form.nome.trim() || null, ...getUtmData() } });
      if (invokeError || data?.error) throw new Error(data?.error || "Não foi possível receber sua sugestão.");
      setSuccess(true); trackPrelaunchEvent("prelaunch_suggestion_saved", true);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Não foi possível receber sua sugestão. Tente novamente."); }
    finally { setLoading(false); }
  };
  if (success) return <div role="status" className="rounded-md border border-success/30 bg-success/10 p-6 text-success"><CheckCircle2 className="mb-3 size-7" /><p className="font-semibold">Obrigado por contribuir!</p><p className="mt-1 text-sm">Sua sugestão foi recebida e será considerada no planejamento da terceira edição.</p><p className="mt-3 text-xs">O envio não garante a inclusão da sugestão na programação.</p></div>;
  return <form onSubmit={submit} className="space-y-5" noValidate>
    <div className="absolute -left-[9999px]" aria-hidden="true"><Label htmlFor="suggestion-website">Site</Label><Input id="suggestion-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} /></div>
    <div><Label htmlFor="suggestion-category">Categoria da sugestão</Label><Select value={form.categoria} onValueChange={(categoria) => setForm({ ...form, categoria })}><SelectTrigger id="suggestion-category" className="mt-2"><SelectValue placeholder="Selecione uma categoria" /></SelectTrigger><SelectContent position="popper">{Object.entries(SUGGESTION_CATEGORIES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
    <div><div className="flex items-center justify-between"><Label htmlFor="suggestion-text">Sugestão</Label><span className="text-xs text-muted-foreground">{form.sugestao.length}/1.500</span></div><Textarea id="suggestion-text" className="mt-2 min-h-36" placeholder="Ex.: gostaria de uma conversa prática sobre inclusão escolar e a comunicação entre família e professores." value={form.sugestao} onChange={(e) => setForm({ ...form, sugestao: e.target.value })} maxLength={1500} /></div>
    <div><Label htmlFor="suggestion-name">Nome <span className="text-muted-foreground">(opcional)</span></Label><Input id="suggestion-name" className="mt-2" value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} maxLength={100} /></div>
    <p className="rounded-md bg-muted p-3 text-xs leading-relaxed text-muted-foreground">Não inclua diagnósticos, documentos, dados de crianças ou informações pessoais de terceiros.</p>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <Button type="submit" className="min-h-12 w-full" disabled={loading}>{loading && <Loader2 className="size-4 animate-spin" />}Enviar minha sugestão</Button>
    <p className="text-xs text-muted-foreground">O envio não garante a inclusão da sugestão na programação.</p>
  </form>;
}