import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import SectionHead from "@/components/site/SectionHead";
import { FAQ } from "@/lib/site-data";

export default function Faq() {
  return (
    <section id="faq" className="border-b border-line bg-white">
      <div className="shell py-20 md:py-28">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <SectionHead index="08" kicker="Questions" title="Ce qu’on me demande le plus" />
          <Accordion type="single" collapsible className="border-t border-line">
            {FAQ.map((item, index) => (
              <AccordionItem key={item.q} value={`item-${index}`} className="border-b border-line">
                <AccordionTrigger className="py-5 text-left font-display text-[15px] uppercase leading-snug text-ink hover:no-underline md:text-base">
                  {item.q}
                </AccordionTrigger>
                <AccordionContent className="pb-6 text-[15px] leading-relaxed text-ink/60">{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}