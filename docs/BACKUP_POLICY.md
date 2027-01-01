# Backup policy

## What is saved
`npm run backup` saves one set to `%USERPROFILE%\Buyyst-backups` (outside the project; change with `BUYYST_BACKUP_DIR`):

| Part | Contents | Encrypted |
|---|---|---|
| Code | All Git history, tags and branches, plus uncommitted and new files | No (holds no secrets) |
| Database | Every top-level Firestore collection and the sign-in accounts | AES-256-GCM |
| Settings | `.env.local` | AES-256-GCM |

The key is in `%USERPROFILE%\.buyyst\backup.key`. **Without it the database and settings cannot be opened.**

**Not saved:** product pictures (held in Cloudinary), files ignored by Git, and account passwords in a form this tool can put back.

## When
- Daily at 13:00 (Windows task "Buyyst daily backup"; runs later if the computer was off) and before every `git push`.
- By hand before significant work: major features, data migrations, sign-in or payment changes, redesigns, dependency upgrades, configuration changes, deployments, large refactors.
- `npm run backup -- --label release` for a stable release (also tag it: `git tag -a stable-YYYY-MM-DD`).
- `npm run backup -- --label pre-migration` before changing data.

Set up a new computer with `powershell -File scripts/schedule-backup.ps1`.

## Retention (applied after each good backup; rules in `lib/retention.ts`)
Latest 5; one a day for 7 days; one a week for 4 weeks; one a month for 3 months.
`release` sets are kept indefinitely. `pre-migration` sets are kept until someone deletes the folder after recovery is verified.
A code bundle that has not changed is stored once.

## Limits
All copies are on this one computer. Copy `Buyyst-backups` to another drive or cloud storage from time to time, and keep the key somewhere else, such as a password manager.
