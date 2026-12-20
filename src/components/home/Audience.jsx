import SectionHead from "@/components/site/SectionHead";
import { AUDIENCE, OBJECTIVES } from "@/lib/site-data";

export default function Audience() {
  return (
    <section id="pour-qui" className="border-b border-line bg-white">
      <div className="shell py-20 md:py-28">
        <SectionHead
          index="02"
          kicker="Pour qui"
          title="Trois points de départ, une même exigence"
          description="Le niveau change le contenu des séances, jamais la rigueur du suivi."
        />

        <div className="mt-12 divide-y divide-line border-y border-line">
          {AUDIENCE.map((profile) => (
            <div key={profile.name} className="grid gap-4 py-7 md:grid-cols-[160px_1fr] md:items-baseline md:gap-10">
              <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-pulse">{profile.code}</span>
              <div className="grid gap-3 md:grid-cols-[240px_1fr] md:items-baseline md:gap-10">
                <h3 className="font-display text-xl uppercase leading-tight text-ink md:text-2xl">{profile.name}</h3>
                <p className="max-w-2xl text-[15px] leading-relaxed text-ink/60">{profile.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12">
          <span className="kicker">Objectifs traités</span>
          <div className="mt-4 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {OBJECTIVES.map((objective) => (
              <div key={objective.label} className="bg-white p-5">
                <div className="font-display text-base uppercase leading-tight text-ink">{objective.label}</div>
                <div className="mt-2 font-mono text-[9px] uppercase tracking-[0.2em] text-steel">{objective.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}