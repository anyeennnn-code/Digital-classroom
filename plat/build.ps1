# Bản PowerShell của build.py (dùng trên Windows khi chưa cài Python). Hai tệp phải cho cùng kết quả; sửa một tệp thì sửa cả tệp kia.
#   powershell -File build.ps1                 dist/index.html, dist/toanpad.html (ghép từ modules/toanpad/src/), dist/w.html, dist/tpcore.js
#   powershell -File build.ps1 -Only ly        thêm dist/m_ly.html (chỉ module ly và các module nó cần)
#   powershell -File build.ps1 -Only all       m_<id>.html cho mọi module
#   powershell -File build.ps1 -Iso            thêm dist/w_<id>.html (module <id> bị chèn lỗi) cho tests/t_iso.py
#   powershell -File build.ps1 -Bo video       không ghép module video vào trang (nhiều module: a,b)
#   powershell -File build.ps1 -Moi            thêm trang cho kiểm thử: dist/moi.html, dist/w_moi.html (giao diện mới), dist/cu.html (giao diện cũ)
#   powershell -File build.ps1 -Break ly       chèn lỗi vào module ly ngay trong index.html (chỉ để thử)
param([string]$Only='', [string]$Bo='', [switch]$Iso, [switch]$Moi, [string]$Break=$env:BREAK)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$U8=New-Object Text.UTF8Encoding $false
function ReadU($p){ [IO.File]::ReadAllText((Join-Path $PSScriptRoot $p),$U8).TrimStart([char]0xFEFF) }
function WriteU($p,$s){ [IO.File]::WriteAllText((Join-Path $PSScriptRoot $p),$s,$U8) }
function Q($s){ "'"+$s+"'" }
function JStr($s){ ($s | ConvertTo-Json -Compress) }

# ---- đọc và kiểm tra khai báo module ----
$boDs=@($Bo.Split(',') | ? { $_ }); foreach($k in $boDs){ if(-not (Test-Path "modules\$k")){ throw "-Bo: không có module `"$k`"." } }
$mods=@()
foreach($d in Get-ChildItem modules -Directory | Sort-Object Name){
  $p=Join-Path $d.FullName 'module.json'; if(-not (Test-Path $p)){ continue }
  $m=(ReadU "modules\$($d.Name)\module.json") | ConvertFrom-Json
  if($m.id -ne $d.Name){ throw "Lỗi: $p có id `"$($m.id)`" khác tên thư mục `"$($d.Name)`"." }
  if($m.tat){ continue }  # module đang tắt (giáo viên quyết định): giữ mã, không ghép vào trang
  if($boDs -contains $m.id){ continue }
  $m | Add-Member -NotePropertyName dir -NotePropertyValue "modules\$($d.Name)"
  $mods+=$m }
$mods=@($mods | Sort-Object @{e={[int]$_.order}},@{e={$_.id}})
$ids=@($mods | % { $_.id }); $errs=@()
foreach($m in $mods){
  $fs=@($m.files); if($m.html){ $fs+=$m.html }; if($m.token){ $fs+=$m.token }; if($m.toanpad){ $fs+=$m.toanpad.trang; $fs+=@($m.toanpad.nguon) }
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

# bộ màu, chữ của giao diện mới (mục "token" trong module.json): chèn cùng một tệp vào index.html và toanpad.html
function Token($ms){ $t=''; foreach($m in $ms){ if($m.token){ $t+=ReadU (Join-Path $m.dir $m.token) } }; $t }
function Page($ms,$broken){
  $shell=(ReadU 'shell.html').Replace('<!--TOKEN-->',(Token $ms)); $views=''; foreach($m in $ms){ if($m.html){ $views+=ReadU (Join-Path $m.dir $m.html) } }
  $meta='['+(($ms | % { '['+(JStr $_.id)+','+(JStr $_.name)+','+$(if($_.view){ JStr $_.view }else{ 'null' })+']' }) -join ', ')+']'
  $pre="<script>`nwindow.__MOD={}; window.__DEPFAIL={};`n</script>`n"
  $sc=''; foreach($m in $ms){ $sc+=Script $m ($m.id -eq $broken) }
  $shell.Replace('<!--VIEWS-->',$views)+$pre+$sc+$POST.Replace('%s',$meta) }
function Wrap($h){ '<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>'+$h+'</body></html>' }

New-Item -ItemType Directory -Force dist | Out-Null
$out=Page $mods $Break
WriteU 'dist\index.html' $out; WriteU 'dist\w.html' (Wrap $out)
if($Moi){ $bat="<script>window.PHS_FLAGS={giao_dien_moi:true};</script>`n"; WriteU 'dist\moi.html' ($bat+$out); WriteU 'dist\w_moi.html' (Wrap ($bat+$out)); WriteU 'dist\cu.html' ($bat.Replace('true','false')+$out); WriteU 'dist\w_cu.html' (Wrap ($bat.Replace('true','false')+$out)) }
$all="`"use strict`";`n"; foreach($m in $mods){ foreach($f in $m.files){ $all+=Code $m $f } }; WriteU 'dist\_all.js' $all
$tc=''; foreach($m in $mods){ if($m.id -eq 'tinhtoan'){ foreach($f in $m.files){ $tc+=Code $m $f } } }; WriteU 'dist\tpcore.js' $tc
WriteU 'dist\modules.json' ((@($mods | % { [ordered]@{id=$_.id;name=$_.name;order=$_.order;view=$_.view;deps=@($_.deps);files=@($_.files);tests=@($_.tests)} })) | ConvertTo-Json -Depth 4)
# ToánPad chạy bên trong nền tảng: nhận lệnh từ các phân hệ khác (giống build.py)
# ToánPad: ghép src/trang.html với các tệp .js trong src/ (thứ tự theo module.json)
$tpm=$mods | ? { $_.id -eq 'toanpad' }; $tjs=''; foreach($f in @($tpm.toanpad.nguon)){ $tjs+=ReadU (Join-Path $tpm.dir $f) }
$tp=(ReadU (Join-Path $tpm.dir $tpm.toanpad.trang)).Replace('<!--TOKEN-->',(Token $mods)).Replace('<!--MA_TOANPAD-->','<script>'+$tjs+'</script>')
$hook=@'

window.addEventListener('message',e=>{ if(e.source!==window.parent) return; const d=e.data; if(!d||typeof d!=='object'||!d.toanpad) return;
  try{ if(d.toanpad==='graph'){ show('graph'); addFunc(String(d.expr)); }
    else if(d.toanpad==='cas'){ show('cas'); const i=$('#casIn'); if(i) i.value=String(d.cmd); runCmd(String(d.cmd)); }
    else if(d.toanpad==='tab'){ show(String(d.tab)); }
    else if(d.toanpad==='graphData'){ show('graph'); graphImport(d); }
    else if(d.toanpad==='stat'){ show('stat'); statImport(d); }
    else if(d.toanpad==='solid'){ show('solid'); solidImport(d); } }catch(err){ console.error(err); } });

'@
$k=$tp.LastIndexOf('})();'); $tp=$tp.Substring(0,$k)+$hook.Replace("`r`n","`n")+$tp.Substring($k)
WriteU 'dist\toanpad.html' ('<!doctype html><html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0">'+$tp+'</body></html>')
# tệp kèm của module (mục "kem": thư mục chép nguyên sang dist/ cùng đường dẫn, giống build.py)
$kem=@(); foreach($m in $mods){ foreach($k in @($m.kem)){ if(-not $k){ continue }; $src=Join-Path $m.dir $k; $dst=Join-Path 'dist' $k
  if(-not (Test-Path $src -PathType Container)){ throw "Module $($m.id): thiếu thư mục kèm $k" }
  if(Test-Path $dst){ Remove-Item -Recurse -Force $dst }; New-Item -ItemType Directory -Force (Split-Path $dst) | Out-Null; Copy-Item -Recurse $src $dst
  $base=(Resolve-Path 'dist').Path; $kem+=@(Get-ChildItem -Recurse -File $dst | % { $_.FullName.Substring($base.Length+1).Replace('\','/') }) } }
WriteU 'dist\kem.json' (ConvertTo-Json @($kem | Sort-Object))
if($Only){ $want=$(if($Only -eq 'all'){ $ids }else{ $Only.Split(',') })
  foreach($k in $want){ if($ids -notcontains $k){ throw "Không có module `"$k`"." }; WriteU "dist\m_$k.html" (Wrap (Page (Closure @($k)) '')) } }
if($Iso){ WriteU 'dist\w_none.html' (Wrap (Page $mods '')); foreach($m in $mods){ WriteU "dist\w_$($m.id).html" (Wrap (Page $mods $m.id)) } }
foreach($m in $mods){ '  {0,-10} {1,-40} cần: {2}' -f $m.id,$m.name,$(if(@($m.deps).Count){ @($m.deps) -join ', ' }else{ '—' }) }
"$($out.Length) $($tp.Length)"
