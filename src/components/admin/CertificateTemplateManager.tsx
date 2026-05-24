import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Upload, ImageIcon, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { clearCertificateTemplateCache } from "@/lib/certificateOfficial";

const BUCKET = "certificate-template";
const PATH = "modelo-certificado.png";

interface TemplateInfo {
  url: string;
  updatedAt: string | null;
  sizeBytes: number | null;
}

export function CertificateTemplateManager() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [info, setInfo] = useState<TemplateInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    try {
      const { data: files, error } = await supabase.storage
        .from(BUCKET)
        .list("", { search: PATH });
      if (error) throw error;
      const found = files?.find((f) => f.name === PATH);
      if (!found) {
        setInfo(null);
      } else {
        const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(PATH);
        const updatedAt = found.updated_at || found.created_at || null;
        setInfo({
          url: `${pub.publicUrl}?v=${encodeURIComponent(updatedAt || "")}`,
          updatedAt,
          sizeBytes:
            (found.metadata as { size?: number } | null)?.size ?? null,
        });
      }
    } catch (e) {
      console.error(e);
      toast.error("Erro ao consultar template atual");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const handleUpload = async (file: File) => {
    if (!file.type.includes("png")) {
      toast.error("Envie um arquivo PNG");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Arquivo maior que 8MB. Otimize o PNG antes de enviar.");
      return;
    }
    setUploading(true);
    try {
      const { error } = await supabase.storage.from(BUCKET).upload(PATH, file, {
        upsert: true,
        contentType: "image/png",
        cacheControl: "60",
      });
      if (error) throw error;
      clearCertificateTemplateCache();
      toast.success("Modelo atualizado. Próximos certificados usarão a nova arte.");
      await refresh();
    } catch (e) {
      console.error(e);
      toast.error(e instanceof Error ? e.message : "Falha ao enviar PNG");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const onPick = () => fileRef.current?.click();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <ImageIcon className="w-4 h-4 text-primary" />
          Modelo oficial do certificado
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid md:grid-cols-[260px_1fr] gap-4 items-start">
          <div className="border rounded-md bg-muted/30 aspect-[297/210] overflow-hidden flex items-center justify-center">
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            ) : info ? (
              <img
                src={info.url}
                alt="Modelo do certificado"
                className="w-full h-full object-contain"
              />
            ) : (
              <span className="text-xs text-muted-foreground p-3 text-center">
                Nenhum PNG enviado ainda.<br />Usando o modelo padrão da plataforma.
              </span>
            )}
          </div>

          <div className="space-y-3 text-sm">
            <p className="text-muted-foreground">
              Envie um PNG em A4 paisagem (proporção 297×210mm, ideal 1920×1414px) para
              substituir a arte de fundo do certificado. Vale para emissões futuras.
            </p>
            <div className="flex flex-wrap gap-2 items-center">
              {info?.updatedAt && (
                <Badge variant="secondary">
                  Atualizado em {new Date(info.updatedAt).toLocaleString("pt-BR")}
                </Badge>
              )}
              {info?.sizeBytes != null && (
                <Badge variant="outline">
                  {(info.sizeBytes / 1024).toFixed(0)} KB
                </Badge>
              )}
              {!info && !loading && <Badge variant="outline">Usando padrão</Badge>}
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                ref={fileRef}
                type="file"
                accept="image/png"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleUpload(f);
                }}
              />
              <Button onClick={onPick} disabled={uploading}>
                {uploading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Upload className="w-4 h-4 mr-2" />
                )}
                {info ? "Substituir PNG" : "Enviar PNG"}
              </Button>
              <Button variant="outline" onClick={refresh} disabled={loading || uploading}>
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
                Recarregar
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
