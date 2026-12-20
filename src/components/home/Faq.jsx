import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SectionHead from "@/components/site/SectionHead";
import { FAQ } from "@/lib/site-data";

export default function Faq() {
  return (
    <section id="faq" className="border-b border-line bg-card">
      <div className="shell section-pad">
        <div className="grid gap-6 lg:grid-cols-[0.7fr_1.3fr] lg:gap-12">
          <SectionHead index="08" kicker="Questions" title="Ce qu’on me demande le plus" />
          <Accordion type="single" collapsible className="border-t border-line">
            {FAQ.map((item, index) => (
              <AccordionItem key={item.q} value={`item-${index}`} className="border-b border-line">
                <AccordionTrigger className="py-3.5 text-left font-display text-[14px] uppercase leading-snug text-ink hover:no-underline md:text-[15px]">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-[14px] leading-relaxed text-ink/60">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}