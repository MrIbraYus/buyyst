# Recovery

Log of every backup: `%USERPROFILE%\Buyyst-backups\backup.log`. Sets are in `Buyyst-backups\sets`, named by date.

## Check that the newest backup restores
    npm run backup -- verify

## Unpack a backup
    npm run backup -- restore <set-name> C:\Buyyst-restore

You get `code\` (the project as it was, with history), `data.json` and `env.local`.
These hold secrets and customer details: delete the folder when finished.

## Bring the project back
Copy `code` to where you want the project, copy `env.local` into it as `.env.local`, then run `npm ci` and `npm run check`.
If this computer is lost, copy `Buyyst-backups` and `backup.key` to the new one first.

Without Node or this script, the code alone can be recovered with `git clone <bundle file in Buyyst-backups\code>`.

## Put missing database records back
Take a backup first, then add `--apply` to the restore command. It only adds records that are missing; it never changes or deletes one.
Rolling a changed record back is manual: find it in `data.json` and edit it. Ask before overwriting orders or payments.

## Sign-in accounts
`data.json` lists them, but this tool does not recreate them. Use Firebase's account import, or have customers reset their passwords.

## Bad release
Redeploy the previous deployment in Vercel, or `git revert` the commit and push. Stable versions are the `stable-*` tags.
