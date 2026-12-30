const SKILLS: [string, string?][] = [
  ["Git", "git"], ["GitHub", "github"], ["Next.js", "nextdotjs"], ["Node.js", "nodedotjs"],
  ["Vercel", "vercel"], ["Docker", "docker"], ["TypeScript", "typescript"], ["GSAP", "gsap"],
  ["Lenis"], ["HTML", "html5"], ["JavaScript", "javascript"], ["Firebase", "firebase"],
  ["CSS", "css"], ["React", "react"], ["Django", "django"], ["UI/UX design"], ["Design systems"],
];

export default function Skills() {
  return (
    <section className="skills">
      <h2>Skills</h2>
      <ul>
        {SKILLS.map(([name, slug]) => (
          <li key={name}>
            {slug ? (
              <img src={`https://cdn.simpleicons.org/${slug}`} alt="" width={40} height={40}
                onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
            ) : <b aria-hidden="true">{name[0]}</b>}
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}