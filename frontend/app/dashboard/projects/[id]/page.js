import ProjectBoard from '@/components/projects/ProjectBoard';

export default function ProjectPage({ params }) {
  return <ProjectBoard projectId={params.id} />;
}
