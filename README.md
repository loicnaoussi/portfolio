# loicode

Live at **https://loicode.netlify.app**.

Personal portfolio of **Loïc Joel Naoussi**: Aspiring MLOps Engineer · Full-Stack Web & Mobile Developer.

Content (career, education, certifications, projects, learning log) lives in files in this
repository and is updated at the end of each month through pull requests.

## Stack

[Astro](https://astro.build) (static output, English at `/`, French at `/fr/`), Tailwind CSS v4, self-hosted
fonts. No tracker, no third-party request. A strict hash-based Content Security Policy is generated at build
time (no inline styles or scripts), and `public/_headers` adds the HTTP security headers.

The page is immersive on wide screens (3D fly-through of the projects) and falls back to a simple list on
phones, without JavaScript, and when the visitor prefers reduced motion.

## Run it

```sh
npm ci
npm run dev        # http://localhost:4321
npm run build      # static site in dist/
npm test           # checks on dist/ (run after build)
npm run check      # type and template checks
npm run format     # Prettier
```

Node 24 (see `.nvmrc`). Every file is checked out with LF line endings, also on Windows
(`.gitattributes`), so Prettier and CI see the same bytes on every machine.

## Monthly update

Once a month, on a branch, then a pull request:

1. `src/content/journey.yaml`: new position, school or certification (both `en` and `fr`).
2. `src/content/projects.yaml`: new or updated case study. Client work only with the client's agreement,
   on sample data. Screenshots go in `public/images/work/` as WebP (960×600).
3. `src/content/log.yaml`: one entry for the month's MLOps learning (`month: YYYY-MM`).
4. `src/content/oss.yaml`: merged open-source contributions.
5. `src/data/site.ts`: set `lastUpdated` to the month.

CI (format, checks, build, tests, audit) must be green before merging. The Git history is the record of
the career.
