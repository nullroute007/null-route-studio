import Studio from "@/components/Studio";
import Effects from "@/components/Effects";
import Reveals from "@/components/Reveals";
import Forty from "@/components/Forty";
import Signature from "@/components/Signature";
import { getProjects } from "@/lib/github";

export default async function Home() {
  const projects = await getProjects();
  return (
    <>
      <Studio projects={projects} />
      <Effects />
      <Reveals />
      <Forty />
      <Signature />
    </>
  );
}