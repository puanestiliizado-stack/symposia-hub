import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";

export default function InscritosIII() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Inscritos · III Simpósio</h1>
        <p className="text-sm text-muted-foreground">Inscrições oficiais da III edição.</p>
      </div>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <Users className="h-10 w-10 text-muted-foreground" />
          <p className="font-medium text-foreground">As inscrições da III edição ainda não foram abertas.</p>
          <p className="max-w-md text-sm text-muted-foreground">
            Quando a inscrição oficial for liberada, os inscritos aparecerão aqui automaticamente. Enquanto isso, acompanhe os interessados em Pré-inscritos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
