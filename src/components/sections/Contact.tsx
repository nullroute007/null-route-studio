import MagneticButton from "@/components/ui/MagneticButton";
import { SITE } from "@/lib/site";

const LINKS = [["Email", `mailto:${SITE.email}`], ["GitHub", SITE.socials[0]],
  ["LinkedIn", SITE.socials[1]], ["TikTok", SITE.socials[2]]];

export default function Contact() {
  return (
    <section className="contact">
      <h2>Start a project</h2>
      <div>{LINKS.map(([name, href]) => <MagneticButton key={name} href={href}>{name}</MagneticButton>)}</div>
    </section>
  );
}