import type { APIRoute } from 'astro';
import { site, siteDir } from '../../lib/site';

const content = siteDir.replace(/^\.\//, '') + '/content';

const workCollection = `  - name: work
    label: Case studies
    folder: ${content}/work
    create: true
    slug: '{{slug}}'
    sortable_fields: [order, title]
    fields:
      - { name: title, label: Title, widget: string }
      - { name: summary, label: Summary, widget: text }
      - { name: role, label: Role, widget: string }
      - { name: period, label: Period, widget: string }
      - { name: domain, label: Domain, widget: select, options: [AI, Payments, DevEx, B2B SaaS, Data, Product, Platform, Observability, Networking] }
      - { name: confidential, label: Hide client names, widget: boolean, default: true }
      - { name: order, label: Order, widget: number, value_type: int }
      - { name: draft, label: Draft, widget: boolean, default: true }
      - { name: body, label: Body, widget: markdown }

`;

const writingCollections = `  - name: writing
    label: Writing
    folder: ${content}/writing
    create: true
    slug: '{{slug}}'
    fields:
      - { name: title, label: Title, widget: string }
      - { name: summary, label: Summary, widget: text }
      - { name: date, label: Date, widget: datetime, time_format: false, format: YYYY-MM-DD }
      - { name: tags, label: Tags, widget: select, multiple: true, options: [AI products, Payments, Developer experience, Discovery, Career, Identity, Kubernetes, Kafka, AI agents, Platform engineering] }
      - { name: draft, label: Draft, widget: boolean, default: true }
      - { name: body, label: Body, widget: markdown }

  - name: pages
    label: Pages
    folder: ${content}/pages
    create: false
    delete: false
    fields:
      - { name: title, label: Title, widget: string }
      - { name: updated, label: Updated, widget: datetime, time_format: false, format: YYYY-MM-DD, required: false }
      - { name: body, label: Body, widget: markdown }
`;


const scholarCollections = `  - name: teaching
    label: Teaching
    folder: ${content}/teaching
    path: '{{slug}}/index'
    media_folder: ''
    public_folder: ''
    create: true
    slug: '{{slug}}'
    sortable_fields: [date, title]
    fields:
      - { name: title, label: Title, widget: string }
      - { name: course, label: Course, widget: string }
      - { name: semester, label: Semester, widget: string, hint: 'For example Monsoon 2026' }
      - { name: date, label: Date, widget: datetime, time_format: false, format: YYYY-MM-DD }
      - { name: summary, label: Summary, widget: text }
      - { name: cover, label: Cover photo, widget: image, required: false }
      - { name: coverAlt, label: Cover description, widget: string, required: false, hint: 'What the photo shows, for screen readers' }
      - name: gallery
        label: Photographs
        widget: list
        required: false
        fields:
          - { name: src, label: Photo, widget: image }
          - { name: alt, label: Description, widget: string, hint: 'What the photo shows. No student names unless they agreed' }
          - { name: caption, label: Caption, widget: string, required: false }
      - name: videos
        label: Videos
        widget: list
        required: false
        fields:
          - { name: title, label: Title, widget: string }
          - { name: youtube, label: YouTube link, widget: string, hint: 'Upload as Unlisted on YouTube, then paste the link' }
      - { name: draft, label: Draft, widget: boolean, default: true }
      - { name: body, label: Notes, widget: markdown }
`;

const body = `backend:
  name: github
  repo: ${site.cms?.repo ?? 'owner/repo'}
  branch: ${site.cms?.branch ?? 'main'}
${site.cms?.authUrl ? `  auth_type: additions\n  base_url: ${site.cms.authUrl}\n` : ''}
media_folder: ${content}/media

collections:
${site.profession === 'scholar' ? scholarCollections : workCollection + '\n' + writingCollections}`;

export const GET: APIRoute = () =>
  new Response(body, { headers: { 'Content-Type': 'text/yaml; charset=utf-8' } });
