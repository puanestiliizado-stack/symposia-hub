import { Award, CalendarDays, ExternalLink, QrCode, Sparkles, Zap } from "lucide-react";
import conectArt from "@/assets/simposio-conect-ilustracao.png.asset.json";

const features = [
  { Icon: QrCode, label: "Ingresso digital com QR Code" },
  { Icon: Zap, label: "Check-in mais rápido" },
  { Icon: CalendarDays, label: "Programação e orientações em um só lugar" },
  { Icon: Award, label: "Acompanhamento do kit e acesso ao certificado" },
] as const;

const steps = [
  "Confirme sua inscrição",
  "Receba o acesso",
  "Entre com o e-mail usado na inscrição",
  "Apresente seu QR Code no evento",
] as const;

export function SimposioConectSection() {
  return (
    <section
      aria-labelledby="simposio-conect-title"
      className="relative overflow-hidden border-b bg-card px-4 py-16 sm:px-6 sm:py-24"
    >
      {/* Faixas orgânicas decorativas nas cores oficiais (azul, ciano, magenta, laranja, verde) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 motion-safe:animate-none">
        <div
          className="absolute -left-24 top-0 h-72 w-[130%] -rotate-3 rounded-[100%] opacity-25 blur-2xl"
          style={{ background: "linear-gradient(100deg, hsl(215 80% 35% / 0.35), hsl(200 70% 50% / 0.30), hsl(320 70% 55% / 0.22), transparent 75%)" }}
        />
        <div
          className="absolute -right-32 bottom-0 h-80 w-[120%] rotate-2 rounded-[100%] opacity-25 blur-2xl"
          style={{ background: "linear-gradient(260deg, hsl(30 90% 55% / 0.28), hsl(160 60% 45% / 0.25), hsl(200 70% 50% / 0.20), transparent 70%)" }}
        />
      </div>

      <div className="container-custom relative grid items-center gap-12 lg:grid-cols-2">
        <div className="min-w-0">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">
            Inovação no III Simpósio
          </p>
          <h2 id="simposio-conect-title" className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">
            Toda a experiência do simpósio na palma da sua mão.
          </h2>
          <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
            Estamos desenvolvendo o <strong className="text-foreground">SIMPÓSIO CONECT BY REVORA</strong>, a plataforma
            digital que vai reunir seu ingresso, informações do evento e recursos para facilitar sua participação —
            sem precisar instalar um aplicativo.
          </p>

          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {features.map(({ Icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-md border bg-background/80 p-4">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
                <span className="text-sm font-medium">{label}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 rounded-md border bg-background/80 p-5 sm:p-6">
            <h3 className="text-sm font-bold uppercase tracking-widest text-primary">Como vai funcionar</h3>
            <ol className="mt-4 space-y-3">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-6">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-md border border-accent/30 bg-accent/10 p-4">
            <Sparkles className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Plataforma em constante evolução
              </p>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Novos recursos estão sendo preparados e aprimorados. A organização informará quando cada
                funcionalidade estiver disponível.
              </p>
            </div>
          </div>

          <p className="mt-6 text-xs uppercase tracking-widest text-muted-foreground">
            Tecnologia e experiência digital:{" "}
            <a
              href="https://revoraia.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1 rounded-sm font-semibold text-foreground/80 underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-primary hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="REVORA — revoraia.tech (abre em nova aba)"
            >
              REVORA • revoraia.tech
              <ExternalLink className="size-3" aria-hidden="true" />
            </a>
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div
            aria-hidden="true"
            className="absolute inset-x-6 bottom-4 top-10 rounded-[2.5rem] opacity-30 blur-xl"
            style={{ background: "linear-gradient(160deg, hsl(200 70% 50% / 0.5), hsl(320 70% 55% / 0.35), hsl(30 90% 55% / 0.35))" }}
          />
          <img
            src={conectArt.url}
            alt="Ilustração da plataforma SIMPÓSIO CONECT BY REVORA: dois celulares exibindo o crachá digital com QR Code e a tela inicial do III Simpósio Piauiense de TEA e TDAH, cercados por fitas coloridas"
            width={1170}
            height={1350}
            loading="lazy"
            className="relative mx-auto w-full max-w-sm drop-shadow-2xl sm:max-w-md lg:max-w-lg"
          />
        </div>
      </div>
    </section>
  );
}
