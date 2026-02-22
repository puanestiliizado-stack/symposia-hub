import { useEffect, useState } from "react";
import { X, Instagram } from "lucide-react";

interface Speaker {
  id: number;
  name: string;
  role: string;
  image: string;
  bio?: string;
  instagram?: string;
}

interface SpeakerModalProps {
  speaker: Speaker | null;
  isOpen: boolean;
  onClose: () => void;
}

export function SpeakerModal({ speaker, isOpen, onClose }: SpeakerModalProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsAnimating(true);
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 400);
  };

  if (!isOpen || !speaker) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{ perspective: "1500px" }}
    >
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/70 backdrop-blur-md transition-opacity duration-500 ${
          isAnimating ? "opacity-100" : "opacity-0"
        }`}
        onClick={handleClose}
      />
      
      {/* 3D Card Container */}
      <div
        className={`relative w-[95vw] sm:w-[90vw] max-w-4xl mx-2 sm:mx-4 max-h-[90vh] overflow-y-auto transition-all duration-500 ease-out ${
          isAnimating 
            ? "opacity-100 scale-100" 
            : "opacity-0 scale-90"
        }`}
        style={{
          transform: isAnimating 
            ? "rotateX(0deg) rotateY(0deg) translateZ(0px)" 
            : "rotateX(-15deg) rotateY(10deg) translateZ(-100px)",
          transformStyle: "preserve-3d",
        }}
      >
        {/* Main Card with 3D effect */}
        <div 
          className="relative bg-gradient-to-br from-card via-card to-muted rounded-2xl sm:rounded-3xl overflow-hidden shadow-2xl"
          style={{
            boxShadow: isAnimating 
              ? "0 50px 100px -20px rgba(0,0,0,0.5), 0 30px 60px -30px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1)"
              : "0 10px 30px rgba(0,0,0,0.3)",
            transform: "translateZ(50px)",
            transformStyle: "preserve-3d",
          }}
        >
          {/* Close Button */}
          <button
            onClick={handleClose}
            className="absolute top-3 sm:top-6 right-3 sm:right-6 z-10 w-10 sm:w-12 h-10 sm:h-12 rounded-full bg-background/20 backdrop-blur-xl flex items-center justify-center text-foreground hover:bg-background/40 transition-all duration-300 hover:rotate-90 hover:scale-110 border border-white/10"
            style={{ transform: "translateZ(80px)" }}
          >
            <X className="w-5 sm:w-6 h-5 sm:h-6" />
          </button>

          <div className="flex flex-col md:flex-row">
            {/* Image Side with 3D depth */}
            <div 
              className="relative w-full md:w-2/5 aspect-[4/3] sm:aspect-square md:aspect-auto"
              style={{ transform: "translateZ(30px)" }}
            >
              <img
                src={speaker.image}
                alt={speaker.name}
                className="w-full h-full object-cover"
              />
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t md:bg-gradient-to-r from-card via-transparent to-transparent" />
              
              {/* Floating decorative elements */}
              <div 
                className="absolute -bottom-4 -right-4 w-24 sm:w-32 h-24 sm:h-32 bg-primary/20 rounded-full blur-3xl"
                style={{ transform: "translateZ(60px)" }}
              />
            </div>

            {/* Content Side */}
            <div 
              className="flex-1 p-5 sm:p-8 md:p-12 flex flex-col justify-center"
              style={{ transform: "translateZ(40px)" }}
            >
              {/* Role badge */}
              <div 
                className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-xs sm:text-sm font-medium mb-4 sm:mb-6 w-fit"
                style={{ 
                  transform: "translateZ(20px)",
                  boxShadow: "0 10px 30px -10px rgba(var(--primary), 0.3)"
                }}
              >
                <span className="w-1.5 sm:w-2 h-1.5 sm:h-2 rounded-full bg-primary animate-pulse" />
                {speaker.role}
              </div>

              {/* Name with 3D shadow */}
              <h2 
                className="font-display text-2xl sm:text-3xl md:text-4xl font-bold text-foreground mb-4 sm:mb-6"
                style={{
                  transform: "translateZ(25px)",
                  textShadow: "0 10px 30px rgba(0,0,0,0.2)"
                }}
              >
                {speaker.name}
              </h2>

              {/* Biography */}
              <div 
                className="space-y-4 text-muted-foreground text-sm sm:text-base leading-relaxed"
                style={{ transform: "translateZ(15px)" }}
              >
                <p>{speaker.bio || "Biografia em breve."}</p>
                {speaker.instagram && (
                  <a
                    href={`https://www.instagram.com/${speaker.instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors font-medium mt-2"
                  >
                    <Instagram className="w-4 h-4" />
                    {speaker.instagram}
                  </a>
                )}
              </div>

              {/* Decorative bottom line */}
              <div 
                className="mt-6 sm:mt-8 h-1 w-16 sm:w-24 rounded-full bg-gradient-to-r from-primary to-accent"
                style={{ 
                  transform: "translateZ(30px)",
                  boxShadow: "0 5px 20px rgba(var(--primary), 0.4)"
                }}
              />
            </div>
          </div>

          {/* Ambient glow effects */}
          <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden rounded-2xl sm:rounded-3xl">
            <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-radial from-primary/10 to-transparent opacity-50" />
            <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-radial from-accent/10 to-transparent opacity-50" />
          </div>
        </div>

        {/* 3D Shadow Layer */}
        <div 
          className="absolute inset-0 rounded-3xl bg-primary/5"
          style={{
            transform: "translateZ(-20px) scale(0.95)",
            filter: "blur(20px)",
          }}
        />
      </div>
    </div>
  );
}
