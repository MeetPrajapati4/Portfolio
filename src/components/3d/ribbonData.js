// Shared, dependency-free data for the perspective gallery.
// Kept separate so the lightweight shell never pulls in Three.js.
export const BASE_PHOTOS = [
  {
    url: '/profile/mit-portrait-suit.webp',
    title: 'System Architecture',
    role: 'Full-Stack Architecture & Cloud',
    tags: ['React', 'Next.js', 'Node.js', 'Distributed Systems'],
    color: '#818cf8',
  },
  {
    url: '/profile/mit-portrait-turtleneck.webp',
    title: 'Applied Intelligence',
    role: 'Generative AI & Multimodal Pipelines',
    tags: ['Gemini API', 'LLMs', 'Python', 'Agentic Workflows'],
    color: '#a5b4fc',
  },
  {
    url: '/profile/mit-portrait-smile.webp',
    title: 'Interface Engineering',
    role: '3D Spatial Interaction & WebGL Motion',
    tags: ['Three.js', 'GSAP Motion', 'Framer Motion', 'Tailwind'],
    color: '#93c5fd',
  },
  {
    url: '/profile/mit-portrait-formal.webp',
    title: 'Enterprise Engineering',
    role: 'Robust & Mission-Critical Backend Systems',
    tags: ['Relational SQL', 'API Architecture', 'TypeScript', 'Clean Code'],
    color: '#cbd5e1',
  },
  {
    url: '/profile/mit-studio-full.webp',
    title: 'Product Delivery',
    role: 'End-to-End Software Design & Production',
    tags: ['System Prototyping', 'Performance', 'SEO', 'Deployment'],
    color: '#c084fc',
  },
];
