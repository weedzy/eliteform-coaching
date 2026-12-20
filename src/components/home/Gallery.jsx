import { useEffect, useRef } from "react";
import { Image } from "@/components/ui/image";
import { IMAGES } from "@/lib/site-data";

// Mur de photos « ambiance & équipements » : cinq cadres de tailles différentes,
// ajustés comme une double page de magazine, une légende sous chacun.
const FRAMES = [
  {
    slot: "cocktail",
    src: "https://media.base44.com/images/public/6b274357c82efe84593334f7/42d1930de4485b1562ec016ca9c4f112_generated_image.png",
    alt: "Rack à squat en acier noir et disques de fonte alignés dans le studio sombre",
    title: "Le plateau technique",
    credit: "Studio Élan · Paris 11e",
  },
  {
    slot: "headlight",
    src: "https://media.base44.com/images/public/6b274357c82efe84593334f7/ba94bda607447bf5ed719b2a9b3911fc_generated_image.png",
    alt: "Haltères et disques en fonte rangés sur un rack, éclairés de rouge",
    title: "Haltères & fonte",
    credit: "Équipement · Studio Élan",
  },
  {
    slot: "portrait",
    src: "https://media.base44.com/images/public/6b274357c82efe84593334f7/b82536e495db1918d3b0da23e92e7d77_generated_image.png",
    alt: "Salle de musculation sombre, machines guidées en silhouette et enseigne néon rouge",
    title: "La salle",
    credit: "Studio Élan · Paris 11e",
  },
  {
    slot: "aloe",
    src: "https://media.base44.com/images/public/6b274357c82efe84593334f7/d2cf099c5ceff22d4b387ed05be16f0d_generated_image.png",
    alt: "Barre olympique chargée de disques, mains poudrées de magnésie",
    title: "Barre & magnésie",
    credit: "Avant la séance",
  },
  {
    slot: "wheel",
    src: IMAGES.studio,
    alt: "Vue du studio de coaching, lumière tamisée et matériel rangé",
    title: "Le studio",
    credit: "Paris 11e",
  },
];

export default function Gallery() {
  const rootRef = useRef(null);

  // Les raccords en diagonale du mur ne se rejoignent que si les légendes font
  // exactement deux lignes : on mesure les bords réels et on recale le cadre du dessous.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const container = root.querySelector(".g11-container");
    const stage = root.querySelector(".g11-stage");
    if (!container || !stage) return;

    const PAIRS = [
      { upper: "headlight", lower: "cocktail" },
      { upper: "aloe", lower: "wheel" },
    ];

    const clearPair = (pair) => {
      const lowerItem = root.querySelector(`.g11-item[data-slot="${pair.lower}"]`);
      if (lowerItem) {
        lowerItem.style.top = "";
        lowerItem.style.height = "";
      }
    };

    const syncPair = (pair) => {
      const upperPhoto = root.querySelector(`.g11-item[data-slot="${pair.upper}"] .g11-photo`);
      const lowerItem = root.querySelector(`.g11-item[data-slot="${pair.lower}"]`);
      const lowerPhoto = lowerItem && lowerItem.querySelector(".g11-photo");
      if (!upperPhoto || !lowerItem || !lowerPhoto) return;

      lowerItem.style.top = "";
      lowerItem.style.height = "";

      const stageRect = stage.getBoundingClientRect();
      if (!stageRect.height) return;

      const baseTop = (parseFloat(window.getComputedStyle(lowerItem).top) / stageRect.height) * 100;
      const baseHeight = (parseFloat(window.getComputedStyle(lowerItem).height) / stageRect.height) * 100;

      const gap = lowerPhoto.getBoundingClientRect().top - upperPhoto.getBoundingClientRect().bottom;
      if (Math.abs(gap) < 0.5) return;

      const deltaPct = (gap / stageRect.height) * 100;
      lowerItem.style.top = `${baseTop - deltaPct}%`;
      lowerItem.style.height = `${baseHeight + deltaPct}%`;
    };

    const syncSeams = () => {
      if (container.getBoundingClientRect().width < 901) {
        PAIRS.forEach(clearPair);
        return;
      }
      PAIRS.forEach(syncPair);
    };

    let scheduled = false;
    const scheduleSync = () => {
      if (scheduled) return;
      scheduled = true;
      setTimeout(() => {
        syncSeams();
        setTimeout(() => {
          scheduled = false;
          syncSeams();
        }, 300);
      }, 0);
    };

    scheduleSync();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(scheduleSync);

    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(scheduleSync);
      observer.observe(container);
    } else {
      window.addEventListener("resize", scheduleSync);
    }

    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", scheduleSync);
    };
  }, []);

  return (
    <section ref={rootRef} className="g11-section border-b border-line bg-paper">
      <style>{`
        .g11-section {
          --g11-title: hsl(var(--ink));
          --g11-credit: hsl(var(--steel));
          padding-top: 2.75rem;
          padding-bottom: 2.75rem;
          font-family: var(--font-mono);
        }
        @media (min-width: 768px) {
          .g11-section { padding-top: 3.5rem; padding-bottom: 3.5rem; }
        }

        .g11-container {
          width: 100%;
          margin: 0 auto;
          container-type: inline-size;
          container-name: g11;
        }

        .g11-stage {
          position: relative;
          width: 100%;
          aspect-ratio: 2350 / 1043.75;
        }

        .g11-item {
          position: absolute;
          display: flex;
          flex-direction: column;
          gap: 0.243em;
          font-size: clamp(0.75rem, 1.28cqi, 1.6rem);
          clip-path: inset(0% 100% 100% 0%);
          animation: g11-reveal 0.9s ease-in forwards;
        }

        .g11-item:nth-child(1) { animation-delay: 0s; }
        .g11-item:nth-child(2) { animation-delay: 0.45s; }
        .g11-item:nth-child(3) { animation-delay: 0.9s; }
        .g11-item:nth-child(4) { animation-delay: 1.35s; }
        .g11-item:nth-child(5) { animation-delay: 1.8s; }

        @keyframes g11-reveal {
          from { clip-path: inset(0% 100% 100% 0%); }
          to { clip-path: inset(0% 0% 0% 0%); }
        }

        .g11-photo {
          overflow: hidden;
          border-radius: 0;
          width: 100%;
          flex: 1 1 auto;
          min-height: 0;
          background: hsl(var(--mist));
        }
        .g11-photo > .g11-img {
          display: block;
          width: 100%;
          height: 100%;
          transition: transform 0.3s ease;
        }

        @container g11 (min-width: 901px) {
          .g11-item:hover .g11-photo > .g11-img { transform: scale(1.05); }
        }

        .g11-caption {
          color: var(--g11-title);
          line-height: 1;
          overflow-wrap: break-word;
          flex-shrink: 0;
        }
        .g11-caption p { margin: 0; }
        .g11-caption p:first-child {
          text-transform: uppercase;
          letter-spacing: 0.14em;
          font-weight: 500;
        }
        .g11-caption p + p {
          margin-top: 0.55em;
          color: var(--g11-credit);
          font-size: 0.82em;
          letter-spacing: 0.08em;
        }

        /* ---- Disposition : mur desktop ---- */
        .g11-item[data-slot="cocktail"]  { left: 0%;      top: 40.598%; width: 17.021%; height: 59.282%; flex-direction: column-reverse; }
        .g11-item[data-slot="cocktail"] .g11-caption  { margin-left: 0%; width: 87%; }

        .g11-item[data-slot="headlight"] { left: 17.021%; top: 7.545%; width: 17.553%; height: 45.988%; }
        .g11-item[data-slot="headlight"] .g11-caption { margin-left: 1.818%; width: 75.7%; }

        .g11-item[data-slot="portrait"]  { left: 34.574%; top: 1.078%; width: 30.851%; height: 98.922%; display: block; }
        .g11-item[data-slot="portrait"] .g11-photo    { position: absolute; left: 0%; top: 6.537%; width: 100%; height: 93.463%; }
        .g11-item[data-slot="portrait"] .g11-caption  { position: absolute; left: 0%; top: 0%; width: 56.1%; }

        .g11-item[data-slot="aloe"]      { left: 65.426%; top: 7.545%; width: 20.106%; height: 62.994%; }
        .g11-item[data-slot="aloe"] .g11-caption      { margin-left: 1.587%; width: 85.3%; }

        .g11-item[data-slot="wheel"]     { left: 85.532%; top: 57.590%; width: 14.468%; height: 42.395%; flex-direction: column-reverse; }
        .g11-item[data-slot="wheel"] .g11-caption     { margin-left: 2.206%; width: 80.9%; }

        /* ---- Disposition : tablette et téléphone ---- */
        @container g11 (max-width: 900px) {
          .g11-stage { aspect-ratio: 440 / 1465; }

          .g11-item { font-size: clamp(0.75rem, 3.409cqi, 2rem); gap: 0.5333em; }

          .g11-item[data-slot="cocktail"]  { left: 1.818%; top: 15.904%; width: 48.182%; height: 19.522%; flex-direction: column-reverse; }
          .g11-item[data-slot="cocktail"] .g11-caption  { margin-left: 0%; width: 82.2%; }

          .g11-item[data-slot="headlight"] { left: 50%; top: 1.433%; width: 48.182%; height: 17.065%; flex-direction: column-reverse; }
          .g11-item[data-slot="headlight"] .g11-caption { margin-left: 0%; width: 73.7%; }

          .g11-item[data-slot="portrait"]  { left: 1.818%; top: 32.833%; width: 96.364%; height: 34.744%; flex-direction: column-reverse; display: flex; }
          .g11-item[data-slot="portrait"] .g11-photo    { position: static; left: auto; top: auto; width: 100%; height: auto; flex: 1 1 auto; }
          .g11-item[data-slot="portrait"] .g11-caption  { position: static; left: auto; top: auto; bottom: auto; margin-left: 51.887%; width: 48%; }

          .g11-item[data-slot="aloe"]      { left: 1.818%; top: 67.577%; width: 62.955%; height: 26.212%; }
          .g11-item[data-slot="aloe"] .g11-caption      { margin-left: 0%; width: 73%; }

          .g11-item[data-slot="wheel"]     { left: 64.773%; top: 88.584%; width: 33.409%; height: 11.399%; flex-direction: column-reverse; }
          .g11-item[data-slot="wheel"] .g11-caption     { margin-left: 5.442%; width: 93.3%; }

          .g11-item[data-slot="headlight"] { animation-delay: 0s; }
          .g11-item[data-slot="cocktail"]  { animation-delay: 0.45s; }
          .g11-item[data-slot="portrait"]  { animation-delay: 0.9s; }
          .g11-item[data-slot="aloe"]      { animation-delay: 1.35s; }
          .g11-item[data-slot="wheel"]     { animation-delay: 1.8s; }
        }

        /* Légendes : au plus deux lignes de titre et une de crédit (une seule sur la photo
           centrale), avec « … » — le texte complet reste dans le title de la légende. */
        @container g11 (min-width: 901px) {
          .g11-item[data-slot="portrait"] .g11-caption { top: auto; bottom: 93.463%; }
          .g11-item[data-slot="portrait"] .g11-caption p:first-child { -webkit-line-clamp: 1; }
        }
        .g11-caption p { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; line-height: 1.12; }
        .g11-caption p:first-child { -webkit-line-clamp: 2; }
        .g11-caption p + p { -webkit-line-clamp: 1; }

        @media (prefers-reduced-motion: reduce) {
          .g11-item { animation: none; clip-path: none; }
          .g11-photo > .g11-img { transition: none; }
        }
      `}</style>

      <div className="shell">
        <div className="g11-container">
          <div className="g11-stage">
            {FRAMES.map((frame) => (
              <div key={frame.slot} className="g11-item" data-slot={frame.slot}>
                <div className="g11-photo">
                  <Image
                    src={frame.src}
                    alt={frame.alt}
                    className="g11-img h-full w-full"
                    fittingType="fill"
                  />
                </div>
                <div className="g11-caption" title={`${frame.title} — ${frame.credit}`}>
                  <p>{frame.title}</p>
                  <p>{frame.credit}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}