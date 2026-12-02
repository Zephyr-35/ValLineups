param([int]$AutoCloseSeconds = 0)

$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $Root

Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing

# ---------- 日志与并发锁 ----------
$logDir = Join-Path $Root 'logs'
if (-not (Test-Path $logDir)) { New-Item -ItemType Directory -Path $logDir | Out-Null }
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$logPath = Join-Path $logDir ('发布-' + $stamp + '.txt')

$lockPath = Join-Path $Root '.publish.lock'
if (Test-Path $lockPath) {
  $oldPid = 0
  try { $oldPid = [int](Get-Content $lockPath -Raw) } catch {}
  if ($oldPid -gt 0 -and (Get-Process -Id $oldPid -ErrorAction SilentlyContinue)) {
    [System.Windows.Forms.MessageBox]::Show('上一次发布还在执行，请等它结束。', 'ValLineups 发布') | Out-Null
    exit 1
  }
}
Set-Content -Path $lockPath -Value $PID

function Get-Manifest {
  $items = @()
  foreach ($dir in 'src', 'public/images') {
    $full = Join-Path $Root $dir
    if (Test-Path $full) {
      Get-ChildItem $full -Recurse -File | Where-Object { $_.Name -notlike '*.tmp*' } | ForEach-Object {
        $hash = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA1).Hash
        $items += ($_.FullName + '|' + $hash)
      }
    }
  }
  return ($items -join "`n")
}

# ---------- 界面 ----------
$form = New-Object System.Windows.Forms.Form
$form.Text = 'ValLineups 发布'
$form.ClientSize = New-Object System.Drawing.Size(400, 180)
$form.StartPosition = 'CenterScreen'
$form.TopMost = $true
$form.FormBorderStyle = 'FixedDialog'
$form.MaximizeBox = $false
$form.MinimizeBox = $false
$form.BackColor = [System.Drawing.Color]::FromArgb(15, 25, 35)
$form.ForeColor = [System.Drawing.Color]::FromArgb(236, 232, 225)

$lblTitle = New-Object System.Windows.Forms.Label
$lblTitle.Text = '正在发布…'
$lblTitle.Font = New-Object System.Drawing.Font('Microsoft YaHei', 13, [System.Drawing.FontStyle]::Bold)
$lblTitle.AutoSize = $true
$lblTitle.Location = New-Object System.Drawing.Point(24, 20)
$lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(236, 232, 225)
$form.Controls.Add($lblTitle)

$lblStep = New-Object System.Windows.Forms.Label
$lblStep.Text = '准备中…'
$lblStep.Font = New-Object System.Drawing.Font('Microsoft YaHei', 9)
$lblStep.AutoSize = $false
$lblStep.Size = New-Object System.Drawing.Size(352, 48)
$lblStep.Location = New-Object System.Drawing.Point(24, 56)
$lblStep.ForeColor = [System.Drawing.Color]::FromArgb(139, 150, 163)
$form.Controls.Add($lblStep)

$btnOpen = New-Object System.Windows.Forms.Button
$btnOpen.Text = '打开网站'
$btnOpen.Size = New-Object System.Drawing.Size(96, 30)
$btnOpen.Location = New-Object System.Drawing.Point(24, 132)
$btnOpen.Visible = $false
$btnOpen.FlatStyle = 'Flat'
$btnOpen.BackColor = [System.Drawing.Color]::FromArgb(255, 70, 85)
$btnOpen.ForeColor = [System.Drawing.Color]::White
$btnOpen.FlatAppearance.BorderSize = 0
$form.Controls.Add($btnOpen)

$btnLog = New-Object System.Windows.Forms.Button
$btnLog.Text = '查看日志'
$btnLog.Size = New-Object System.Drawing.Size(96, 30)
$btnLog.Location = New-Object System.Drawing.Point(130, 132)
$btnLog.Visible = $false
$btnLog.FlatStyle = 'Flat'
$btnLog.BackColor = [System.Drawing.Color]::FromArgb(38, 52, 66)
$btnLog.ForeColor = [System.Drawing.Color]::FromArgb(236, 232, 225)
$btnLog.FlatAppearance.BorderSize = 0
$form.Controls.Add($btnLog)

$btnClose = New-Object System.Windows.Forms.Button
$btnClose.Text = '关闭'
$btnClose.Size = New-Object System.Drawing.Size(80, 30)
$btnClose.Location = New-Object System.Drawing.Point(296, 132)
$btnClose.FlatStyle = 'Flat'
$btnClose.BackColor = [System.Drawing.Color]::FromArgb(38, 52, 66)
$btnClose.ForeColor = [System.Drawing.Color]::FromArgb(236, 232, 225)
$btnClose.FlatAppearance.BorderSize = 0
$form.Controls.Add($btnClose)

$btnOpen.Add_Click({ Start-Process 'https://zephyr-35.github.io/ValLineups/' })
$btnLog.Add_Click({ Start-Process $logPath })
$btnClose.Add_Click({ $form.Close() })

function Update-UI([string]$title, [string]$detail, [string]$color) {
  $lblTitle.Text = $title
  $lblStep.Text = $detail
  if ($color -eq 'ok') { $lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(120, 220, 160) }
  elseif ($color -eq 'err') { $lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(255, 110, 120) }
  else { $lblTitle.ForeColor = [System.Drawing.Color]::FromArgb(236, 232, 225) }
  $form.Refresh()
  [System.Windows.Forms.Application]::DoEvents()
}

function Invoke-Step([string]$titleText, [string]$command) {
  Update-UI $titleText '执行中…' 'run'
  $started = Get-Date
  $p = Start-Process -FilePath 'cmd.exe' -ArgumentList '/c', ($command + ' >> "' + $logPath + '" 2>&1') -WindowStyle Hidden -PassThru
  while (-not $p.HasExited) {
    $sec = [int]((Get-Date) - $started).TotalSeconds
    $lblStep.Text = '执行中… 已 ' + $sec + ' 秒（日志：logs\' + (Split-Path $logPath -Leaf) + '）'
    [System.Windows.Forms.Application]::DoEvents()
    Start-Sleep -Milliseconds 300
  }
  return $p.ExitCode
}

$before = Get-Manifest
$form.Show()
[System.Windows.Forms.Application]::DoEvents()

('=== ValLineups 发布 ' + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss') + ' ===') | Out-File -FilePath $logPath -Encoding utf8

$code1 = Invoke-Step '第 1 步：从飞书同步数据' 'node scripts\sync.mjs'
$failed = $false
$noChange = $false

if ($code1 -ne 0) {
  $failed = $true
} else {
  $after = Get-Manifest
  if ($before -eq $after) {
    $noChange = $true
  } else {
    $code2 = Invoke-Step '第 2 步：发布到 GitHub' 'node scripts\push-repo.mjs'
    if ($code2 -ne 0) { $failed = $true }
  }
}

if ($failed) {
  Update-UI '发布失败' ("请点「查看日志」把内容发给我`n日志：" + 'logs\' + (Split-Path $logPath -Leaf)) 'err'
  $btnLog.Visible = $true
} elseif ($noChange) {
  Update-UI '已同步，内容没有变化' '飞书里的数据和上次发布一致，本次未生成新提交。' 'ok'
  $btnOpen.Visible = $true
} else {
  Update-UI '发布成功' ("约 1 分钟后刷新网站即可看到更新。`n日志：" + 'logs\' + (Split-Path $logPath -Leaf)) 'ok'
  $btnOpen.Visible = $true
}

$btnClose.Focus()
if ($AutoCloseSeconds -gt 0) {
  $timer = New-Object System.Windows.Forms.Timer
  $timer.Interval = $AutoCloseSeconds * 1000
  $timer.Add_Tick({ $timer.Stop(); $form.Close() })
  $timer.Start()
}

while (-not $form.IsDisposed) {
  [System.Windows.Forms.Application]::DoEvents()
  Start-Sleep -Milliseconds 150
}

Remove-Item -Path $lockPath -Force -ErrorAction SilentlyContinue
