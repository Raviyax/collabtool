import Link from "next/link";

interface ProjectCardProps {
    project: { id: string; name: string; description: string };
}

export default function ProjectCard({ project }: ProjectCardProps) {
    return (
        <Link href={`/projects/${project.id}`}>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-md hover:shadow-lg transition cursor-pointer">
                <h2 className="text-xl font-semibold text-blue-600 dark:text-blue-400">
                    {project.name}
                </h2>
                <p className="text-gray-700 dark:text-gray-300 mt-2">
                    {project.description}
                </p>
            </div>
        </Link>
    );
}
