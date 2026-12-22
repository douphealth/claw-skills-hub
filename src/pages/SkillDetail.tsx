import { useParams, Link, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getSkillBySlug, getRelatedSkills, getCategoryBySlug } from "@/data/skills";
import RegistrySkillProfile from "@/components/RegistrySkillProfile";
import retiredSkills from "@/data/retiredSkills.json";

/** Skill profiles that were never on ClawHub: the edge 301s them (public/_redirects); this covers in-app navigation. */
const RETIRED: Record<string, string> = retiredSkills;

const SkillDetail = () => {
  const { skillSlug } = useParams<{ skillSlug: string }>();
  const skill = getSkillBySlug(skillSlug || "");

  // Rebuilt from ClawHub registry data: indexable, no invented rating or trust score.
  if (skill?.registry) {
    return (
      <RegistrySkillProfile
        skill={skill}
        profile={skill.registry}
        category={getCategoryBySlug(skill.categorySlug)}
        related={getRelatedSkills(skill)}
      />
    );
  }

  const retiredTarget = skillSlug ? RETIRED[skillSlug] : undefined;
  if (retiredTarget) return <Navigate to={retiredTarget} replace />;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main id="main-content" className="container mx-auto px-6 pt-32 text-center">
        <h1 className="text-4xl font-bold text-foreground mb-4">Skill Not Found</h1>
        <p className="text-muted-foreground mb-8">The skill you're looking for doesn't exist or has been removed.</p>
        <Button asChild><Link to="/skills/">Browse All Skills</Link></Button>
      </main>
      <Footer />
    </div>
  );
};

export default SkillDetail;
