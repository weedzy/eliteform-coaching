// Contenu éditorial du site (textes, formules, FAQ) + visuels.
// Les programmes sont aussi stockés en base : cette liste sert de contenu de secours.

export const BRAND = {
  name: "ÉLAN",
  tagline: "Coaching sportif",
  studio: "Studio Élan · 24 rue de la Folie-Méricourt, Paris 11e",
  email: "bonjour@elan-coaching.fr",
  hours: ["Lun – Ven · 07h00 – 20h00", "Sam · 08h00 – 13h00", "Dim · fermé"],
};

export const IMAGES = {
  hero: "https://media.base44.com/images/public/6b274357c82efe84593334f7/1c2baf0ae5c6551dffb30754871aa2e6_coaching-page1.jpg",
  heroWide: "https://media.base44.com/images/public/6b274357c82efe84593334f7/11b1819f50ea60a35e8c711fb1031836_coaching-bandeau.jpg",
  coach: "https://media.base44.com/images/public/6b274357c82efe84593334f7/5c2ab9ef2d0581276155d10487685c58_generated_8e6c34bd.png",
  barbell: "https://media.base44.com/images/public/6b274357c82efe84593334f7/bccf1c0583ffb0e295bfbbb4faa323bb_generated_2d0e4f83.png",
  studio:
    "https://media.base44.com/images/public/6b274357c82efe84593334f7/dc05e33aec6c5338b90b5b2fc76b475d_generated_0ff8f66f.png",
  force:
    "https://media.base44.com/images/public/6b274357c82efe84593334f7/b73ea72626e78de1f25c348b306cb1eb_generated_48414bbc.png",
  endurance:
    "https://media.base44.com/images/public/6b274357c82efe84593334f7/8d4d71b03fc40612f295f6062ac82812_generated_891803e6.png",
  longevity:
    "https://media.base44.com/images/public/6b274357c82efe84593334f7/c54e979e558f1d5df81b2e0590830a9d_generated_255e1d01.png",
};

export const STATS = [
  { value: "12 ans", label: "de terrain" },
  { value: "240+", label: "athlètes suivis" },
  { value: "4,9/5", label: "sur 87 avis" },
];

export const DISCIPLINES = [
  {
    code: "Axe 01",
    tier: "Tier 3",
    name: "Force",
    text: "Construire un corps capable de produire de la force sans se casser. Charges progressives, technique verrouillée, tendons respectés.",
    specs: [
      ["Cycle", "12 semaines"],
      ["Fréquence", "4 séances / sem."],
      ["Objectif", "Force & hypertrophie"],
    ],
  },
  {
    code: "Axe 02",
    tier: "Tier 2",
    name: "Endurance",
    text: "Un moteur qui ne s'essouffle pas : seuil, capacité aérobie et économie de course, sans sacrifier la force acquise.",
    specs: [
      ["Cycle", "8 semaines"],
      ["Fréquence", "3 séances / sem."],
      ["Objectif", "Seuil & VO2max"],
    ],
  },
  {
    code: "Axe 03",
    tier: "Tier 1",
    name: "Longévité",
    text: "Bouger librement dans trente ans. Mobilité articulaire, gainage profond, densité osseuse et sommeil sous contrôle.",
    specs: [
      ["Cycle", "10 semaines"],
      ["Fréquence", "3 séances / sem."],
      ["Objectif", "Mobilité & densité"],
    ],
  },
];

export const METHOD_STEPS = [
  {
    n: "01",
    title: "Bilan biométrique",
    text: "Deux heures pour mesurer ce qui compte vraiment : mobilité articulaire, force relative, historique de blessures, sommeil et charge de travail.",
  },
  {
    n: "02",
    title: "Plan de charge",
    text: "Un plan écrit semaine par semaine, avec charges cibles, marges de progression et jours de récupération non négociables.",
  },
  {
    n: "03",
    title: "Exécution encadrée",
    text: "Chaque séance est coachée ou auditée. La technique passe avant la charge, toujours. On corrige avant d'ajouter.",
  },
  {
    n: "04",
    title: "Recalibrage",
    text: "Toutes les quatre semaines, on mesure à nouveau, on corrige ce qui ne répond pas, on réengage plus haut.",
  },
];

export const SESSION_TYPES = [
  {
    id: "bilan",
    name: "Bilan découverte",
    duration: 30,
    price: 0,
    mode: "Visio ou studio",
    text: "Un premier échange pour cadrer votre objectif et vérifier que la méthode vous convient.",
  },
  {
    id: "individuelle",
    name: "Séance individuelle",
    duration: 60,
    price: 65,
    mode: "Studio Paris 11e",
    text: "Une séance complète, encadrée en tête-à-tête, avec le plan de la semaine ajusté sur place.",
  },
  {
    id: "visio",
    name: "Séance à distance",
    duration: 45,
    price: 55,
    mode: "Visio",
    text: "Correction technique en direct et ajustement du programme, où que vous soyez.",
  },
];

export const OFFERS = [
  {
    id: "bilan",
    name: "Bilan découverte",
    price: "Offert",
    unit: "30 min",
    text: "Le point de départ. On parle objectifs, contraintes et historique.",
    features: ["Entretien objectifs", "Analyse de mobilité", "Feuille de route écrite"],
  },
  {
    id: "individuelle",
    name: "Séance individuelle",
    price: "65 €",
    unit: "la séance",
    text: "Le format souple, à la carte, sans engagement.",
    features: ["60 min en studio", "Plan de séance fourni", "Débrief écrit"],
  },
  {
    id: "suivi",
    name: "Suivi mensuel",
    price: "190 €",
    unit: "/ mois",
    featured: true,
    text: "Le format complet : quatre séances, un plan vivant, un coach joignable.",
    features: ["4 séances de 60 min", "Programme réécrit chaque mois", "Messagerie directe", "Suivi des charges"],
  },
  {
    id: "pack",
    name: "Pack 10 séances",
    price: "590 €",
    unit: "validité 6 mois",
    text: "Pour s'engager sur un cycle entier, au meilleur tarif.",
    features: ["10 séances de 60 min", "Bilan initial inclus", "Économie de 60 €"],
  },
];

export const PROGRAMS = [
  {
    id: "force-fondamentale",
    name: "Force Fondamentale",
    price: 89,
    weeks: 12,
    sessions: 4,
    level: "Intermédiaire",
    image: IMAGES.force,
    text: "Douze semaines de périodisation linéaire pour construire une base de force solide sur squat, développé et tirage.",
    includes: ["12 semaines détaillées", "Vidéos techniques", "Tableau de charges", "Feuille de suivi"],
  },
  {
    id: "seuil-endurance",
    name: "Seuil & Endurance",
    price: 69,
    weeks: 8,
    sessions: 3,
    level: "Tous niveaux",
    image: IMAGES.endurance,
    text: "Huit semaines pour repousser le seuil sans y laisser les articulations : intervalles, allure et récupération dosés.",
    includes: ["8 semaines détaillées", "Zones d'allure", "Séances test", "Plan de récupération"],
  },
  {
    id: "longevite-mobilite",
    name: "Longévité & Mobilité",
    price: 79,
    weeks: 10,
    sessions: 3,
    level: "Débutant",
    image: IMAGES.longevity,
    text: "Dix semaines de travail articulaire, de gainage profond et de renforcement postural pour vieillir en mouvement.",
    includes: ["10 semaines détaillées", "Routines de 20 min", "Tests de mobilité", "Guide sommeil"],
  },
];

export const TESTIMONIALS = [
  {
    name: "Sofia M.",
    detail: "34 ans · objectif composition corporelle",
    metric: "−9 kg",
    metricLabel: "en 14 semaines",
    quote:
      "Je n'avais jamais tenu plus de trois semaines sur un programme. Ici, tout était écrit, daté, expliqué. J'ai arrêté de réfléchir et j'ai commencé à progresser.",
  },
  {
    name: "Thomas L.",
    detail: "41 ans · objectif force",
    metric: "80 → 140 kg",
    metricLabel: "squat en 12 mois",
    quote:
      "Le recalibrage toutes les quatre semaines change tout. On voit noir sur blanc ce qui marche, et on corrige ce qui ne marche pas.",
  },
  {
    name: "Inès B.",
    detail: "29 ans · retour au sport",
    metric: "2 ans",
    metricLabel: "d'arrêt effacés",
    quote:
      "Reprise après une blessure au genou, avec beaucoup d'appréhension. Chaque charge a été justifiée. Je cours à nouveau, sans douleur.",
  },
];

export const FAQ = [
  {
    q: "Où se déroulent les séances ?",
    a: "Au studio, dans le 11e arrondissement de Paris, ou en visio pour les séances à distance. Certaines séances peuvent se faire en extérieur sur demande.",
  },
  {
    q: "Faut-il déjà être sportif ?",
    a: "Non. La moitié des personnes accompagnées reprennent après une longue pause. Le bilan initial sert justement à caler le point de départ réel, pas celui qu'on imagine.",
  },
  {
    q: "Combien de temps avant de voir des résultats ?",
    a: "Sur la force, les premiers gains arrivent en trois à quatre semaines. Sur la composition corporelle, comptez huit à douze semaines de régularité.",
  },
  {
    q: "Comment se passe l'achat d'un programme ?",
    a: "Vous choisissez un programme, vous réglez en ligne, et il apparaît immédiatement dans votre espace avec ses fiches de séance et son tableau de suivi.",
  },
  {
    q: "Puis-je annuler une séance réservée ?",
    a: "Oui, jusqu'à 24 heures avant le créneau depuis votre espace. En deçà, la séance est due.",
  },
];

export const AUDIENCE = [
  {
    code: "Profil A",
    name: "Débutants & reprise",
    text: "Vous reprenez après des années d'arrêt, ou vous n'avez jamais vraiment commencé. On part du point de départ réel, sans jugement et sans séance qui vous casse.",
  },
  {
    code: "Profil B",
    name: "Sportifs réguliers",
    text: "Vous vous entraînez déjà, mais vous plafonnez. On structure la charge, on corrige la technique, on débloque ce qui stagne depuis des mois.",
  },
  {
    code: "Profil C",
    name: "Athlètes en compétition",
    text: "Vous préparez une échéance. Périodisation serrée, suivi de la fatigue, travail spécifique à votre discipline et à votre calendrier.",
  },
];

export const OBJECTIVES = [
  { label: "Perte de poids", note: "Composition corporelle" },
  { label: "Prise de muscle", note: "Hypertrophie" },
  { label: "Forme & bien-être", note: "Énergie au quotidien" },
  { label: "Performance", note: "Objectif de compétition" },
];