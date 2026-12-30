import { FaGithub } from "react-icons/fa6";
import MagneticButton from "@/components/ui/MagneticButton";

export default function Contact() {
  return (
    <section className="contact">
      <h2>Start a project</h2>
      <MagneticButton href="https://github.com/nullroute007" target="_blank" rel="noreferrer">
        <FaGithub aria-hidden="true" style={{ display: "inline", marginRight: 10, verticalAlign: "-3px" }} />
        GitHub
      </MagneticButton>
    </section>
  );
}