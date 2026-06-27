param(
  [string]$Router = "192.168.99.251",
  [string]$User = "root",
  [string]$PackageDir = (Split-Path -Parent $PSScriptRoot)
)

$ErrorActionPreference = "Stop"

function Invoke-Logged {
  param([string[]]$Command)
  Write-Host ("+ " + ($Command -join " "))
  & $Command[0] @($Command[1..($Command.Length - 1)])
  if ($LASTEXITCODE -ne 0) {
    throw "Command failed with exit code $LASTEXITCODE"
  }
}

$sshTarget = "$User@$Router"
$sshOptions = @("-o", "StrictHostKeyChecking=no", "-o", "UserKnownHostsFile=NUL")

Invoke-Logged -Command (@("ssh") + $sshOptions + @($sshTarget, "mkdir -p /www/luci-static/resources/view/homepage-api /usr/share/luci/menu.d /usr/share/rpcd/acl.d /usr/libexec/homepage-api /etc/config /etc/init.d /etc/uci-defaults"))

Invoke-Logged -Command (@("scp", "-O") + $sshOptions + @("-r", (Join-Path $PackageDir "root\*"), "${sshTarget}:/"))
Invoke-Logged -Command (@("scp", "-O") + $sshOptions + @("-r", (Join-Path $PackageDir "htdocs\*"), "${sshTarget}:/www/"))

$remote = @"
chmod +x /etc/init.d/homepage-api /usr/libexec/homepage-api/apply /etc/uci-defaults/90_luci-app-homepage-api
/etc/init.d/homepage-api enable
/etc/uci-defaults/90_luci-app-homepage-api
rm -f /tmp/luci-indexcache
/etc/init.d/rpcd restart
/etc/init.d/uhttpd restart
"@

Invoke-Logged -Command (@("ssh") + $sshOptions + @($sshTarget, $remote))

Write-Host ""
Write-Host "Installed. Open LuCI: Services -> Homepage API"
