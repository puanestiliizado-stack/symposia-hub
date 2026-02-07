import heroLogo from "@/assets/hero-logo.jpeg";

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center bg-white">
      <div className="container-custom px-6 py-16 flex items-center justify-center">
        <img 
          src={heroLogo} 
          alt="II Simpósio Piauiense de TEA & TDAH" 
          className="w-full max-w-4xl h-auto object-contain animate-fade-up"
        />
      </div>
    </section>
  );
}
