import type { Locale } from '@portfolio/shared/constants'
import type { Project, TechTile } from '~/composables/useContent'

/**
 * Flow diagrams of the projects: what goes in, what processes it, what comes out.
 *
 * - The diagrams below are drawn by hand and only repeat facts published in the admin (technologies
 *   and their role, summary, architecture note). They are not editable in the admin.
 * - Any other project gets an automatic diagram: its technologies → the project → its fields.
 *   So a project added in the admin always has a visual, even before it has an image.
 */
export interface FlowNode {
  id: string
  name: string
  sub?: string
  tile?: TechTile
}
export interface Flow {
  columns: FlowNode[][]
  links: [string, string][]
  /** Automatic diagram: compact nodes, the project itself in the middle. */
  auto: boolean
}

type Text = string | Record<Locale, string>
interface NodeDef {
  id: string
  name: Text
  sub?: Text
  /** Skill key: shows its logo. The hand-drawn diagram is dropped if the project no longer uses it. */
  tech?: string
}
interface FlowDef {
  columns: NodeDef[][]
  links: [string, string][]
}

const step = (n: number): Text => ({ fr: `étape ${n}`, en: `step ${n}` })

const FLOWS: Record<string, FlowDef> = {
  'PRJ-01': {
    columns: [
      [
        { id: 'a', name: { fr: 'Site public', en: 'Public site' }, sub: 'React', tech: 'react' },
        { id: 'b', name: { fr: 'Administration', en: 'Admin area' }, sub: 'React', tech: 'react' },
      ],
      [{ id: 'c', name: 'API', sub: 'Fastify', tech: 'fastify' }],
      [{ id: 'd', name: { fr: 'Base de données', en: 'Database' }, sub: 'PostgreSQL', tech: 'postgresql' }],
    ],
    links: [['a', 'c'], ['b', 'c'], ['c', 'd']],
  },
  'PRJ-02': {
    columns: [
      [{ id: 'a', name: 'Flutter', sub: { fr: 'application mobile', en: 'mobile app' }, tech: 'flutter' }],
      [{ id: 'b', name: 'Node.js', sub: 'API', tech: 'node-js' }],
      [
        { id: 'c', name: 'MongoDB', sub: { fr: 'annonces', en: 'posts' }, tech: 'mongodb' },
        { id: 'd', name: 'Cloudflare R2', sub: { fr: 'photos', en: 'photos' }, tech: 'cloudflare-r2' },
      ],
    ],
    links: [['a', 'b'], ['b', 'c'], ['b', 'd']],
  },
  'PRJ-03': {
    columns: [
      [
        { id: 'a', name: { fr: 'Interface web', en: 'Web interface' }, sub: 'Vue.js', tech: 'vue-js' },
        { id: 'b', name: { fr: 'Application mobile', en: 'Mobile app' }, sub: 'Flutter', tech: 'flutter' },
      ],
      [{ id: 'c', name: { fr: 'API REST', en: 'REST API' }, sub: 'Node.js', tech: 'node-js' }],
    ],
    links: [['a', 'c'], ['b', 'c']],
  },
  'PRJ-04': {
    columns: [
      [{ id: 'a', name: 'Exploration', sub: step(1) }],
      [{ id: 'b', name: { fr: 'Nettoyage', en: 'Cleaning' }, sub: step(2) }],
      [{ id: 'c', name: 'Transformation', sub: step(3) }],
      [{ id: 'd', name: { fr: 'Contrôle qualité', en: 'Quality check' }, sub: step(4) }],
    ],
    links: [['a', 'b'], ['b', 'c'], ['c', 'd']],
  },
  'PRJ-05': {
    columns: [
      [
        { id: 'a', name: { fr: 'Site public', en: 'Public site' }, sub: 'Nuxt', tech: 'nuxt' },
        { id: 'b', name: { fr: 'Administration', en: 'Admin area' }, sub: 'Nuxt', tech: 'nuxt' },
      ],
      [{ id: 'c', name: 'API', sub: 'Hono', tech: 'hono' }],
      [{ id: 'd', name: { fr: 'Base de données', en: 'Database' }, sub: 'PostgreSQL', tech: 'postgresql' }],
    ],
    links: [['a', 'c'], ['b', 'c'], ['c', 'd']],
  },
  'PRJ-07': {
    columns: [
      [{ id: 'a', name: { fr: 'Journaux', en: 'Logs' }, sub: { fr: '1,2 M de lignes', en: '1.2 M lines' } }],
      [{ id: 'b', name: 'HDFS', sub: { fr: 'stockage réparti', en: 'distributed storage' }, tech: 'hadoop' }],
      [
        { id: 'c', name: { fr: 'Machine 1', en: 'Worker 1' }, sub: 'Python', tech: 'python' },
        { id: 'd', name: { fr: 'Machine 2', en: 'Worker 2' }, sub: 'Python', tech: 'python' },
      ],
      [{ id: 'e', name: { fr: 'Résultats', en: 'Results' } }],
    ],
    links: [['a', 'b'], ['b', 'c'], ['b', 'd'], ['c', 'e'], ['d', 'e']],
  },
}

const MAX_TECH = 4

type FlowProject = Pick<Project, 'id' | 'name' | 'tech' | 'domains'>

/** Hand-drawn diagram, or null (unknown project, or a technology of the diagram was removed in the admin). */
export function drawnFlow(p: FlowProject, lc: Locale): Flow | null {
  const def = FLOWS[p.id]
  if (!def) return null
  const tiles = new Map(p.tech.map((x) => [x.key, x]))
  if (def.columns.flat().some((n) => n.tech && !tiles.has(n.tech))) return null
  const text = (v: Text) => (typeof v === 'string' ? v : v[lc])
  return {
    auto: false,
    links: def.links,
    columns: def.columns.map((col) =>
      col.map((n) => {
        const tile = n.tech ? tiles.get(n.tech) : undefined
        return { id: n.id, name: text(n.name), ...(n.sub ? { sub: text(n.sub) } : {}), ...(tile?.path ? { tile } : {}) }
      }),
    ),
  }
}

/** Technologies → project → fields, straight from the admin. States a use, never an architecture. */
export function autoFlow(p: FlowProject, domainLabel: (d: string) => string): Flow {
  const shown = p.tech.length > MAX_TECH ? p.tech.slice(0, MAX_TECH - 1) : p.tech
  const techs: FlowNode[] = shown.map((x) => ({ id: `t-${x.key}`, name: x.name, ...(x.path ? { tile: x } : {}) }))
  if (shown.length < p.tech.length) techs.push({ id: 't-more', name: `+ ${p.tech.length - shown.length}` })
  const project: FlowNode = { id: 'project', name: p.name }
  const fields: FlowNode[] = p.domains.map((d) => ({ id: `d-${d}`, name: domainLabel(d) }))
  return {
    auto: true,
    columns: [techs, [project], fields].filter((c) => c.length),
    links: [...techs.map((n): [string, string] => [n.id, 'project']), ...fields.map((n): [string, string] => ['project', n.id])],
  }
}
