# Bản PowerShell của build.py (dùng trên Windows khi chưa cài Python). Hai tệp phải cho cùng kết quả; sửa một tệp thì sửa cả tệp kia.
#   powershell -File build.ps1                 dist/index.html, dist/toanpad.html (ghép từ modules/toanpad/src/), dist/w.html, dist/tpcore.js
#   powershell -File build.ps1 -Only ly        thêm dist/m_ly.html (chỉ module ly và các module nó cần)
#   powershell -File build.ps1 -Only all       m_<id>.html cho mọi module
#   powershell -File build.ps1 -Iso            thêm dist/w_<id>.html (module <id> bị chèn lỗi) cho tests/t_iso.py
#   powershell -File build.ps1 -Bo calc        thêm dist/bo_calc/index.html (+ toanpad.html): bản không có các module đã nêu (và module cần chúng)
#   powershell -File build.ps1 -Break ly       chèn lỗi vào module ly ngay trong index.html (chỉ để thử)
param([string]$Only='', [switch]$Iso, [string]$Bo='', [string]$Break=$env:BREAK)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$U8=New-Object Text.UTF8Encoding $false
function ReadU($p){ [IO.File]::ReadAllText((Join-Path $PSScriptRoot $p),$U8).TrimStart([char]0xFEFF) }
function WriteU($p,$s){ [IO.File]::WriteAllText((Join-Path $PSScriptRoot $p),$s,$U8) }
function Q($s){ "'"+$s+"'" }
function JStr($s){ ($s | ConvertTo-Json -Compress) }

# ---- đọc và kiểm tra khai báo module ----
$mods=@()
foreach($d in Get-ChildItem modules -Directory | Sort-Object Name){
  $p=Join-Path $d.FullName 'module.json'; if(-not (Test-Path $p)){ continue }
  $m=(ReadU "modules\$($d.Name)\module.json") | ConvertFrom-Json
  if($m.id -ne $d.Name){ throw "Lỗi: $p có id `"$($m.id)`" khác tên thư mục `"$($d.Name)`"." }
  $m | Add-Member -NotePropertyName dir -NotePropertyValue "modules\$($d.Name)"
  $mods+=$m }
$mods=@($mods | Sort-Object @{e={[int]$_.order}},@{e={$_.id}})
$ids=@($mods | % { $_.id }); $errs=@()
foreach($m in $mods){
  $fs=@($m.files); if($m.html){ $fs+=$m.html }; if($m.toanpad){ $fs+=$m.toanpad.trang; $fs+=@($m.toanpad.nguon) }
  foreach($f in $fs){ if(-not (Test-Path (Join-Path $m.dir $f))){ $errs+="$($m.id): thiếu tệp $f" } }
  foreach($dep in @($m.deps)){ $i=[array]::IndexOf($ids,$dep); if($i -lt 0){ $errs+="$($m.id): phụ thuộc module không tồn tại `"$dep`"" } elseif($i -gt [array]::IndexOf($ids,$m.id)){ $errs+="$($m.id): phụ thuộc `"$dep`" nhưng `"$dep`" nạp sau (tăng order của $($m.id))" } } }
if($errs.Count){ throw ("Lỗi khai báo module:`n  "+($errs -join "`n  ")) }

function Closure($want){ $need=@{}; $by=@{}; $mods | % { $by[$_.id]=$_ }
  $stack=New-Object Collections.Stack; $want | % { $stack.Push($_) }
  while($stack.Count){ $k=$stack.Pop(); if($need[$k]){ continue }; $need[$k]=1; @($by[$k].deps) | % { $stack.Push($_) } }
  @($mods | ? { $need[$_.id] }) }

# đọc một tệp mã của module; "thay" trong module.json: các cặp [chuỗi cũ, chuỗi mới] đổi khi ghép (giống code() trong build.py)
function Code($m,$f){ $s=ReadU (Join-Path $m.dir $f); if($m.thay){ foreach($r in @($m.thay)){ $s=$s.Replace([string]$r[0],[string]$r[1]) } }; $s }

function Script($m,$broken){
  $js=''; foreach($f in $m.files){ $js+="`n/* ---- $($m.id)/$f ---- */`n"+(Code $m $f) }
  if($broken){ $js+="`n@@ lỗi thử nghiệm @@`n" }
  $g=Q $m.id; $deps=@($m.deps); $chk=''
  if($deps.Count){ $arr='['+(($deps | % { Q $_ }) -join ',')+']'
    $chk="if(!$arr.every(d=>window.__MOD[d])){ window.__DEPFAIL[$g]=$arr.filter(d=>!window.__MOD[d]).join(`", `"); throw new Error(`"Module `"+$g+`" tạm dừng vì module nền lỗi: `"+window.__DEPFAIL[$g]); }`n" }
  "<script>`n`"use strict`";`n/* ===== module $($m.id) · $($m.name) ===== */`n"+$chk+$js+"`n;window.__MOD[$g]=1;`n</script>`n" }

$POST=(ReadU 'build.py'); $a=$POST.IndexOf("POST='''")+8; $POST=$POST.Substring($a,$POST.IndexOf("'''",$a)-$a)

function Page($ms,$broken){
  $shell=ReadU 'shell.html'; $views=''; foreach($m in $ms){ if($m.html){ $views+=ReadU (Join-Path $m.dir $m.html) } }
  $meta='['+(($ms | % { '['+(JStr $_.id)+','+(JStr $_.name)+','+$(if($_.view){ JStr $_.view }else{ 'null' })+']' }) -join ', ')+']'
  $pre="<script>`nwindow.__MOD={}; window.__DEPFAIL={};`n</script>`n"
  $sc=''; foreach($m in $ms){ $sc+=Script $m ($m.id -eq $broken) }
  $shell.Replace('<!--VIEWS-->',$views)+$pre+$sc+$POST.Replace('%s',$meta) }
function Wrap($h){ '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+$h+'</body></html>' }

New-Item -ItemType Directory -Force dist | Out-Null
$out=Page $mods $Break
WriteU 'dist\index.html' $out; WriteU 'dist\w.html' (Wrap $out)
$all="`"use strict`";`n"; foreach($m in $mods){ foreach($f in $m.files){ $all+=Code $m $f } }; WriteU 'dist\_all.js' $all
$tc=''; foreach($m in $mods){ if($m.id -eq 'tinhtoan'){ foreach($f in $m.files){ $tc+=Code $m $f } } }; WriteU 'dist\tpcore.js' $tc
WriteU 'dist\modules.json' ((@($mods | % { [ordered]@{id=$_.id;name=$_.name;order=$_.order;view=$_.view;deps=@($_.deps);files=@($_.files);tests=@($_.tests)} })) | ConvertTo-Json -Depth 4)
# ToánPad chạy bên trong nền tảng: nhận lệnh từ các phân hệ khác (giống build.py)
# ToánPad: ghép src/trang.html với các tệp .js trong src/ (thứ tự theo module.json)
$tpm=$mods | ? { $_.id -eq 'toanpad' }; $tjs=''; foreach($f in @($tpm.toanpad.nguon)){ $tjs+=ReadU (Join-Path $tpm.dir $f) }
$tp=(ReadU (Join-Path $tpm.dir $tpm.toanpad.trang)).Replace('<!--MA_TOANPAD-->','<script>'+$tjs+'</script>')
$hook=@'

window.addEventListener('message',e=>{ const d=e.data; if(!d||typeof d!=='object'||!d.toanpad) return;
  try{ if(d.toanpad==='graph'){ show('graph'); addFunc(String(d.expr)); }
    else if(d.toanpad==='cas'){ show('cas'); const i=$('#casIn'); if(i) i.value=String(d.cmd); runCmd(String(d.cmd)); }
    else if(d.toanpad==='tab'){ show(String(d.tab)); } }catch(err){ console.error(err); } });

'@
$k=$tp.LastIndexOf('})();'); $tp=$tp.Substring(0,$k)+$hook.Replace("`r`n","`n")+$tp.Substring($k)
WriteU 'dist\toanpad.html' ('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0">'+$tp+'</body></html>')
if($Only){ $want=$(if($Only -eq 'all'){ $ids }else{ $Only.Split(',') })
  foreach($k in $want){ if($ids -notcontains $k){ throw "Không có module `"$k`"." }; WriteU "dist\m_$k.html" (Wrap (Page (Closure @($k)) '')) } }
if($Iso){ WriteU 'dist\w_none.html' (Wrap (Page $mods '')); foreach($m in $mods){ WriteU "dist\w_$($m.id).html" (Wrap (Page $mods $m.id)) } }
if($Bo){ $bo=$Bo.Split(','); foreach($k in $bo){ if($ids -notcontains $k){ throw "Không có module `"$k`"." } }
  $keep=@($mods | ? { $bo -notcontains $_.id })
  while($true){ $kid=@($keep | % { $_.id }); $k2=@($keep | ? { $m2=$_; @(@($m2.deps) | ? { $kid -notcontains $_ }).Count -eq 0 }); if($k2.Count -eq $keep.Count){ break }; $keep=$k2 }
  $d='dist\bo_'+($bo -join '_'); New-Item -ItemType Directory -Force $d | Out-Null
  $ten=@{calc='không có máy tính'}; $nhan=(@($bo | % { if($ten[$_]){ $ten[$_] }else{ 'không có '+$_ } }) -join ', ')
  $pg=Page $keep ''; $ti=$pg.IndexOf('<title>Phòng Học Số</title>'); if($ti -ge 0){ $pg=$pg.Substring(0,$ti)+'<title>Phòng Học Số – '+$nhan+'</title>'+$pg.Substring($ti+'<title>Phòng Học Số</title>'.Length) }
  WriteU "$d\index.html" $pg; WriteU "$d\toanpad.html" (ReadU 'dist\toanpad.html')
  '  bỏ: '+(@($mods | ? { $keep -notcontains $_ } | % { $_.id }) -join ', ')+' -> '+$d+'\index.html' }
foreach($m in $mods){ '  {0,-10} {1,-40} cần: {2}' -f $m.id,$m.name,$(if(@($m.deps).Count){ @($m.deps) -join ', ' }else{ '—' }) }
"$($out.Length) $($tp.Length)"
