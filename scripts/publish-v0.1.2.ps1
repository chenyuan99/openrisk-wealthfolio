# Run in your own PowerShell, with Git and GitHub CLI authenticated.
$ErrorActionPreference = 'Stop'
$src = Split-Path -Parent $PSScriptRoot
$dst = Join-Path (Split-Path -Parent (Split-Path -Parent $src)) 'openrisk-wealthfolio-publish'
if(Test-Path -LiteralPath $dst) {
  $dst = "$dst-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
  Write-Host "Existing checkout preserved. Publishing from new clone: $dst"
}
gh auth status
if($LASTEXITCODE -ne 0) { throw 'Sign in to GitHub CLI first using gh auth login.' }
gh auth setup-git
if($LASTEXITCODE -ne 0) { throw 'GitHub authentication setup failed' }
git clone https://github.com/chenyuan99/openrisk-wealthfolio.git $dst
if($LASTEXITCODE -ne 0) { throw 'Clone failed' }
$items=@('.cargo','.github','.gitignore','Cargo.toml','Cargo.lock','LICENSE','README.md','CHANGELOG.md','PRIVACY.md','manifest.json','package.json','pnpm-lock.yaml','pnpm-workspace.yaml','src','ui','vendor','scripts','examples','openspec','submission')
foreach($item in $items) {
  Copy-Item -LiteralPath (Join-Path $src $item) -Destination $dst -Recurse -Force
}
Push-Location $dst
try {
  git add -- $items
  if($LASTEXITCODE -ne 0){throw 'Staging failed'}
  git diff --cached --stat
  git commit -m 'feat: publish OpenRisk Wealthfolio v0.1.2'
  if($LASTEXITCODE -ne 0){throw 'Commit failed'}
  git push origin main
  if($LASTEXITCODE -ne 0){throw 'Push failed'}
  git tag -a v0.1.2 -m 'OpenRisk v0.1.2'
  if($LASTEXITCODE -ne 0){throw 'Tag creation failed'}
  git push origin v0.1.2
  if($LASTEXITCODE -ne 0){throw 'Tag push failed'}
} finally { Pop-Location }
Write-Host 'Source and tag pushed. GitHub Actions will build, validate, and publish the release.'

