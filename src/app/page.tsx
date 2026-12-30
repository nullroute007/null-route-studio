import Studio from "@/components/Studio";
import Reveals from "@/components/Reveals";
import PartOne from "@/components/motion/PartOne";
import PartTwo from "@/components/motion/PartTwo";
import Signature from "@/components/Signature";
import { getProjects } from "@/lib/github";

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <Studio projects={projects} />
      <Reveals />
      <PartOne />
      <PartTwo projects={projects} />
      <Signature />
    </>
  );
}
