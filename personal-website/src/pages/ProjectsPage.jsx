import ProjectCard from '../components/ProjectCard'
import { featuredProjects } from '../data/siteContent'

function ProjectsPage() {
  return (
    <main className="site-shell page-shell">
      <section className="section-grid page-header">
        <h1 className="page-title">Selected Work</h1>
      </section>

      <section className="section-grid">
        <div className="projects-list">
          {featuredProjects.map((project) => (
            <ProjectCard project={project} key={project.title} variant="feature" />
          ))}
        </div>
      </section>
    </main>
  )
}

export default ProjectsPage
