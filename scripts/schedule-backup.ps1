# Takes a backup every day and before every push. Run once on each computer used for this project.
# To undo: Unregister-ScheduledTask -TaskName "Buyyst daily backup" -Confirm:$false; Remove-Item .git\hooks\pre-push
$project = Split-Path $PSScriptRoot -Parent
$action = New-ScheduledTaskAction -Execute (Get-Command node).Source -Argument "scripts\backup.mjs" -WorkingDirectory $project
$trigger = New-ScheduledTaskTrigger -Daily -At 13:00
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName "Buyyst daily backup" -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
$hook = "#!/bin/sh`nnode scripts/backup.mjs --label before-push || echo 'Backup failed: see Buyyst-backups/backup.log' >&2`nexit 0`n"
[IO.File]::WriteAllText((Join-Path $project ".git\hooks\pre-push"), $hook)
Write-Output "Daily backup (13:00) and before-push backup are set up."
