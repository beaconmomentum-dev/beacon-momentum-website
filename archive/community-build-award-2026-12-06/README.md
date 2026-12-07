# Archived: Community Build Award (December 6, 2026)

Bob Burr approved taking this down on December 6, 2026. The Community Build Award had 0 entries. The Customer Appreciation awards program is cancelled.

These files are the public pages, release copy, Field Note 06, and entry router as they stood when the award came down:

- `CommunityBuildGrantPage.tsx` — former `/community-build-grant` page (`client/src/pages/`)
- `CommunityBuildSocialPage.tsx` — former `/community-build-grant/social` page (`client/src/pages/`)
- `communityBuildRelease.ts` and `communityBuildRelease.test.ts` — public release copy (`client/src/data/`)
- `communityBuild.ts` — the tRPC entry router (`server/routers/`)
- `fieldNote06.ts` — Field Note 06, “Chance First. Purpose After Selection.” (`chance-first-purpose-after-selection`)

The `community_build_entries` table stays in the database. It had 0 rows when the award came down. `drizzle/schema.ts` is unchanged, and this archive does not add a migration.

The page and router files keep the import paths they had in their original folders. They are not part of the typecheck or the production build.

`/community-build-grant` and `/community-build-grant/social` 301 to `https://beaconmomentum.com/`. `/field-notes/chance-first-purpose-after-selection` 301s to `https://beaconmomentum.com/field-notes`. Do not delete these files from git history.
