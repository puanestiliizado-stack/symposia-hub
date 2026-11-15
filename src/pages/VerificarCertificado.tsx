import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, ShieldCheck, Loader2, ArrowLeft } from "lucide-react";

type VerifyResult =
  | {
      valid: true;
      nome: string;
      perfil: string;
      tipo_ingresso: string;
      status_pagamento: string;
      presente: boolean;
      data_inscricao: string;
      data_emissao: string | null;
      fonte: "oficial" | "legado";
    }
  | { valid: false; reason: string; nome?: string };

const PERFIL_LABELS: Record<string, string> = {
  pai_cuidador: "Pai/Cuidador",
  profissional_saude: "Profissional da Saúde",
  educador: "Educador",
  estudante: "Estudante",
};

export default function VerificarCertificado() {
  const { token } = useParams<{ token: string }>();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<VerifyResult | null>(null);

  useEffect(() => {
    (async () => {
      if (!token) {
        setResult({ valid: false, reason: "token_invalido" });
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await supabase.rpc("verificar_certificado_oficial", {
          p_token: token,
        });
        if (error) throw error;
        setResult(data as VerifyResult);
      } catch (e) {
        console.error(e);
        setResult({ valid: false, reason: "erro_servidor" });
      } finally {
        setLoading(false);
      }
    })();
  }, [token]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/40 flex items-center justify-center p-4">
      <h1 className="sr-only">Verificação de certificado · III Simpósio Piauiense de TEA e TDAH</h1>
      <div className="w-full max-w-xl space-y-4">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-primary font-semibold">
            <ShieldCheck className="w-5 h-5" />
            Verificação de Certificado
          </div>
          <p className="text-sm text-muted-foreground mt-1">
            II Simpósio Piauiense de TEA &amp; TDAH
          </p>
        </div>

        <Card>
          {loading ? (
            <CardContent className="p-10 flex flex-col items-center gap-3 text-muted-foreground">
              <Loader2 className="w-6 h-6 animate-spin" />
              <span>Verificando autenticidade...</span>
            </CardContent>
          ) : result?.valid ? (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                </div>
                <CardTitle className="text-emerald-700">Certificado autêntico</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    Participante
                  </p>
                  <p className="text-2xl font-bold">{result.nome}</p>
                  <div className="mt-2 flex justify-center">
                    <Badge variant="outline" className="text-[10px]">
                      Token {token?.slice(0, 8).toUpperCase()} · {result.fonte === "oficial" ? "emissão oficial" : "registro legado"}
                    </Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info label="Perfil" value={PERFIL_LABELS[result.perfil] || result.perfil} />
                  <Info label="Ingresso" value={result.tipo_ingresso} />
                  <Info
                    label="Pagamento"
                    value={
                      <Badge variant="default" className="bg-emerald-600">
                        {result.status_pagamento}
                      </Badge>
                    }
                  />
                  <Info
                    label="Presença"
                    value={
                      <Badge variant={result.presente ? "default" : "secondary"}>
                        {result.presente ? "Confirmada" : "Não confirmada"}
                      </Badge>
                    }
                  />
                  <Info
                    label="Inscrito em"
                    value={new Date(result.data_inscricao).toLocaleDateString("pt-BR")}
                  />
                  {result.data_emissao && (
                    <Info
                      label="Emitido em"
                      value={new Date(result.data_emissao).toLocaleDateString("pt-BR")}
                    />
                  )}
                </div>
                <p className="text-xs text-muted-foreground text-center pt-3 border-t">
                  Este certificado foi emitido pela organização do evento e validado pelo
                  sistema oficial.
                </p>
              </CardContent>
            </>
          ) : (
            <>
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <XCircle className="w-7 h-7 text-red-600" />
                </div>
                <CardTitle className="text-red-700">Certificado não validado</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm text-center">
                <p className="text-muted-foreground">
                  {reasonLabel((result as any)?.reason)}
                </p>
                {(result as any)?.nome && (
                  <p>
                    Registro encontrado para <strong>{(result as any).nome}</strong>, mas
                    sem aprovação válida.
                  </p>
                )}
              </CardContent>
            </>
          )}
        </Card>

        <div className="text-center">
          <Button asChild variant="ghost" size="sm">
            <Link to="/">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Voltar ao site do evento
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-muted/40 rounded-md p-3">
      <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-0.5 font-medium">{value}</div>
    </div>
  );
}

function reasonLabel(reason?: string): string {
  switch (reason) {
    case "token_invalido":
      return "Código de verificação inválido ou ausente.";
    case "nao_encontrado":
      return "Nenhum certificado corresponde a este código.";
    case "pagamento_nao_aprovado":
      return "A inscrição existe, mas ainda não foi aprovada.";
    case "erro_servidor":
      return "Não foi possível verificar agora. Tente novamente em instantes.";
    default:
      return "Não foi possível validar este certificado.";
  }
}
