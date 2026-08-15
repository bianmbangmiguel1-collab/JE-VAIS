import { useState, useEffect } from "react";

const BANNERS = ["/banniere1.jpg", "/banniere2.jpg", "/banniere3.jpg", "/banniere4.jpg"];
const INTERVAL = 7000; // 5 secondes

export default function BannerCarousel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % BANNERS.length);
    }, INTERVAL);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-lg mb-8 bg-gray-100">
      {/* Conteneur à ratio d'aspect 16/9 (conserve la hauteur proportionnelle à la largeur) */}
      <div className="relative aspect-video">
        {BANNERS.map((src, index) => (
          <img
            key={src}
            src={src}
            alt={`Bannière ${index + 1}`}
            className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-700 ${
              index === current ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>
      {/* Indicateurs */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
        {BANNERS.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-2.5 h-2.5 rounded-full transition-all ${
              index === current ? "bg-white scale-110" : "bg-white/50 hover:bg-white/80"
            }`}
            aria-label={`Bannière ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
}