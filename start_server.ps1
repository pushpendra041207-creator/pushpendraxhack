<#
  GrievanceIQ Local Backend & Database Server (Windows PowerShell)
  Runs out-of-the-box on Windows without requiring Node.js or Python installation.
  Serves static files + REST API backed by database/grievanceiq.json
#>

$Port = 8000
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$DbPath = Join-Path $RootDir "database\grievanceiq.json"

$Listener = New-Object System.Net.HttpListener
$Listener.Prefixes.Add("http://localhost:$Port/")
$Listener.Start()

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  GrievanceIQ Backend + Database Server is RUNNING!" -ForegroundColor Green
Write-Host "  Open in browser: http://localhost:$Port/landing.html" -ForegroundColor Yellow
Write-Host "  Dashboard URL  : http://localhost:$Port/index.html" -ForegroundColor Yellow
Write-Host "  Database file  : $DbPath" -ForegroundColor Gray
Write-Host "  Press Ctrl+C to stop the server." -ForegroundColor Gray
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

function Get-MimeType([string]$Path) {
  switch ([System.IO.Path]::GetExtension($Path).ToLower()) {
    ".html" { return "text/html; charset=utf-8" }
    ".css"  { return "text/css; charset=utf-8" }
    ".js"   { return "application/javascript; charset=utf-8" }
    ".json" { return "application/json; charset=utf-8" }
    ".svg"  { return "image/svg+xml" }
    ".png"  { return "image/png" }
    default { return "application/octet-stream" }
  }
}

function Send-JsonResponse($Response, [int]$StatusCode, $Object) {
  $Json = $Object | ConvertTo-Json -Depth 10
  $Bytes = [System.Text.Encoding]::UTF8.GetBytes($Json)
  $Response.StatusCode = $StatusCode
  $Response.ContentType = "application/json; charset=utf-8"
  $Response.Headers.Add("Access-Control-Allow-Origin", "*")
  $Response.ContentLength64 = $Bytes.Length
  $Response.OutputStream.Write($Bytes, 0, $Bytes.Length)
  $Response.OutputStream.Close()
}

function Read-Db {
  $Raw = Get-Content -Path $DbPath -Raw -Encoding UTF8
  return $Raw | ConvertFrom-Json
}

function Write-Db($Data) {
  $Json = $Data | ConvertTo-Json -Depth 10
  [System.IO.File]::WriteAllText($DbPath, $Json, [System.Text.Encoding]::UTF8)
}

function Infer-Pattern([string]$Summary, [string]$Category) {
  $Text = $Summary.ToLower()
  if ($Text -match "wifi|wi-fi|internet|network") {
    return @{
      cluster = "Evening Wi-Fi Congestion"
      rootCause = "Peak-hour bandwidth saturation and DHCP lease exhaustion in hostel blocks."
      preventiveAction = "Deploy secondary dual-band APs and expand DHCP subnet capacity."
      matched = $true
    }
  }
  if ($Text -match "water|cooler|mess|food") {
    return @{
      cluster = "RO Filter Maintenance Delay"
      rootCause = "Overdue RO filter maintenance and missing automated hygiene checklists."
      preventiveAction = "Enforce bi-weekly TDS checks with QR-code inspection logs."
      matched = $true
    }
  }
  if ($Text -match "portal|exam|upload|erp") {
    return @{
      cluster = "Portal Peak-Hour Timeout"
      rootCause = "Synchronous large file uploads blocking server worker threads near deadlines."
      preventiveAction = "Enable client-side PDF compression and async object-storage uploads."
      matched = $true
    }
  }
  if ($Text -match "ac|lab|power|socket") {
    return @{
      cluster = "Lab Load & HVAC Fault"
      rootCause = "High electrical load on aging lab sub-panels during afternoon sessions."
      preventiveAction = "Dedicate a 63A HVAC line and perform monthly electrical load audits."
      matched = $true
    }
  }
  if ($Text -match "bus|shuttle|transport|late") {
    return @{
      cluster = "Morning Shuttle Bottleneck"
      rootCause = "Single-bus schedule overlapping with peak morning highway congestion."
      preventiveAction = "Advance morning departure by 15 minutes and add a peak-hour backup shuttle."
      matched = $true
    }
  }
  return @{
    cluster = "$Category New Pattern"
    rootCause = "Under initial investigation — queued for repeat-pattern correlation."
    preventiveAction = "Monitor incoming reports over the next 7 days for recurring signatures."
    matched = $false
  }
}

try {
  while ($Listener.IsListening) {
    $Context = $Listener.GetContext()
    $Req = $Context.Request
    $Res = $Context.Response
    $Method = $Req.HttpMethod
    $Path = $Req.Url.AbsolutePath

    if ($Method -eq "OPTIONS") {
      $Res.Headers.Add("Access-Control-Allow-Origin", "*")
      $Res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS")
      $Res.Headers.Add("Access-Control-Allow-Headers", "Content-Type")
      $Res.StatusCode = 204
      $Res.OutputStream.Close()
      continue
    }

    # API: GET /api/dashboard
    if ($Method -eq "GET" -and $Path -eq "/api/dashboard") {
      $Db = Read-Db
      $Total = $Db.complaints.Count + 139
      $Recurring = ($Db.complaints | Where-Object { $_.status -eq "Pattern Linked" -or $_.repeatCount -ge 5 }).Count + 56
      $Critical = ($Db.complaints | Where-Object { $_.severity -eq "Critical" }).Count + 8
      Send-JsonResponse $Res 200 @{
        complaints = $Db.complaints
        patterns = $Db.patterns
        actions = $Db.actions
        kpi = @{
          total = $Total
          recurring = $Recurring
          critical = $Critical
          rootCauses = 9
        }
      }
      continue
    }

    # API: POST /api/complaints
    if ($Method -eq "POST" -and $Path -eq "/api/complaints") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, $Req.ContentEncoding)
      $Body = $Reader.ReadToEnd() | ConvertFrom-Json
      $Db = Read-Db

      $Match = Infer-Pattern $Body.summary $Body.category
      $RepeatCount = 1
      foreach ($p in $Db.patterns) {
        if ($p.name -eq $Match.cluster) {
          $p.tickets = [int]$p.tickets + 1
          $RepeatCount = $p.tickets
        }
      }

      $NewId = "GRV-2026-" + $Db.nextTicketNumber
      $Db.nextTicketNumber = [int]$Db.nextTicketNumber + 1

      $NewItem = [PSCustomObject]@{
        id = $NewId
        summary = $Body.summary
        location = $Body.location
        category = $Body.category
        cluster = $Match.cluster
        repeatCount = $RepeatCount
        severity = $Body.severity
        status = $(if ($Match.matched) { "Pattern Linked" } else { "Investigating" })
        reported = "Just now"
        rootCause = $Match.rootCause
        preventiveAction = $Match.preventiveAction
      }

      $UpdatedList = @($NewItem) + @($Db.complaints)
      $Db.complaints = $UpdatedList
      Write-Db $Db

      Send-JsonResponse $Res 201 @{ complaint = $NewItem; matched = $Match.matched }
      continue
    }

    # API: PATCH /api/complaints/status
    if ($Method -eq "PATCH" -and $Path -eq "/api/complaints/status") {
      $Reader = New-Object System.IO.StreamReader($Req.InputStream, $Req.ContentEncoding)
      $Body = $Reader.ReadToEnd() | ConvertFrom-Json
      $Db = Read-Db
      $Found = $null
      foreach ($c in $Db.complaints) {
        if ($c.id -eq $Body.id) {
          $c.status = $Body.status
          $Found = $c
        }
      }
      if ($null -eq $Found) {
        Send-JsonResponse $Res 404 @{ error = "Complaint not found" }
      } else {
        Write-Db $Db
        Send-JsonResponse $Res 200 @{ complaint = $Found }
      }
      continue
    }

    # API: DELETE /api/complaints
    if ($Method -eq "DELETE" -and $Path.StartsWith("/api/complaints/")) {
      $Id = $Path.Substring("/api/complaints/".Length)
      $Db = Read-Db
      $Db.complaints = @($Db.complaints | Where-Object { $_.id -ne $Id })
      Write-Db $Db
      Send-JsonResponse $Res 200 @{ deleted = $Id }
      continue
    }

    # Static file serving
    $RelPath = if ($Path -eq "/") { "landing.html" } else { $Path.TrimStart("/") }
    $FullPath = Join-Path $RootDir ($RelPath -replace "/", "\")
    if ((Test-Path $FullPath) -and -not (Get-Item $FullPath).PSIsContainer) {
      $Bytes = [System.IO.File]::ReadAllBytes($FullPath)
      $Res.StatusCode = 200
      $Res.ContentType = Get-MimeType $FullPath
      $Res.ContentLength64 = $Bytes.Length
      $Res.OutputStream.Write($Bytes, 0, $Bytes.Length)
      $Res.OutputStream.Close()
    } else {
      $NotFound = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
      $Res.StatusCode = 404
      $Res.OutputStream.Write($NotFound, 0, $NotFound.Length)
      $Res.OutputStream.Close()
    }
  }
} finally {
  $Listener.Stop()
}
