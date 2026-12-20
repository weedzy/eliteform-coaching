import SectionHead from "@/components/site/SectionHead";
import { AUDIENCE, OBJECTIVES } from "@/lib/site-data";

export default function Audience() {
  return (
    <section id="pour-qui" className="border-b border-line bg-card">
      <div className="shell section-pad">
        <SectionHead
          index="02"
          kicker="Pour qui"
          title="Trois points de départ, une même exigence"
          description="Le niveau change le contenu des séances, jamais la rigueur du suivi."
        />

        <div className="mt-8 grid gap-px overflow-hidden rounded-md border border-line bg-line md:grid-cols-3">
          {AUDIENCE.map((profile) => (
            <div key={profile.name} className="bg-card p-5 md:p-6">
              <span className="font-mono text-[9px] uppercase tracking-[0.24em] text-pulse">{profile.code}</span>
              <h3 className="mt-2 font-display text-lg uppercase leading-tight text-ink md:text-xl">{profile.name}</h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-ink/60">{profile.text}</p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <span className="kicker">Objectifs traités</span>
          <div className="mt-3 grid gap-px overflow-hidden rounded-md border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {OBJECTIVES.map((objective) => (
              <div key={objective.label} className="bg-card px-4 py-3.5">
                <div className="font-display text-[13px] uppercase leading-tight text-ink">{objective.label}</div>
                <div className="mt-1 font-mono text-[9px] uppercase tracking-[0.2em] text-steel">{objective.note}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}