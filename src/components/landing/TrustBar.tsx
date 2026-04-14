import { ShieldCheck, Mail, MessageCircle, MapPin, Users } from "lucide-react";

const items = [
  { icon: ShieldCheck, label: "Inscrição segura" },
  { icon: Mail, label: "Confirmação por e-mail" },
  { icon: MessageCircle, label: "Suporte no WhatsApp" },
  { icon: MapPin, label: "Evento presencial" },
  { icon: Users, label: "Vagas limitadas" },
];

export function TrustBar() {
  return (
    <section className="py-4 sm:py-5 bg-muted/50 border-y border-border/30">
      <div className="container-custom px-4">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {items.map((item, i) => (
            <div key={i} className="flex items-center gap-1.5 text-muted-foreground">
              <item.icon className="w-3.5 h-3.5 text-primary/70" />
              <span className="text-xs font-medium">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
