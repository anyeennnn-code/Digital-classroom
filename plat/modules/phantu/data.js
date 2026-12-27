/* Cấu trúc phân tử – bảng nguyên tố.
   Tên nguyên tố theo Chương trình môn Hóa học (TT32/2018, dòng 451–455): theo IUPAC, giữ 13 tên quen dùng trong tiếng Việt
   (vàng, bạc, đồng, chì, sắt, nhôm, kẽm, lưu huỳnh, thiếc, nitơ, natri, kali, thủy ngân).
   Theo chương trình, tên tiếng Việt đi kèm thuật ngữ tiếng Anh: hàm ten() trả “nitơ (nitrogen)”.
   Cột: Z, kí hiệu, tên, khối lượng nguyên tử, màu CPK (Jmol), bán kính cộng hóa trị (Å, Cordero 2008), bán kính van der Waals (Å, Bondi / Alvarez),
   số electron hóa trị (nhóm A; kim loại chuyển tiếp ghi số electron ngoài cùng (n−1)d + ns), các hóa trị thường gặp. */
(function(){
const ROWS=[
 [1,'H','hydrogen',1.008,'#FFFFFF',0.31,1.20,1,[1]],
 [2,'He','helium',4.003,'#D9FFFF',0.28,1.40,2,[0]],
 [3,'Li','lithium',6.94,'#CC80FF',1.28,1.82,1,[1]],
 [4,'Be','beryllium',9.012,'#C2FF00',0.96,1.53,2,[2]],
 [5,'B','boron',10.81,'#FFB5B5',0.84,1.92,3,[3]],
 [6,'C','carbon',12.011,'#909090',0.76,1.70,4,[4]],
 [7,'N','nitơ',14.007,'#3050F8',0.71,1.55,5,[3]],
 [8,'O','oxygen',15.999,'#FF0D0D',0.66,1.52,6,[2]],
 [9,'F','fluorine',18.998,'#90E050',0.57,1.47,7,[1]],
 [10,'Ne','neon',20.180,'#B3E3F5',0.58,1.54,8,[0]],
 [11,'Na','natri',22.990,'#AB5CF2',1.66,2.27,1,[1]],
 [12,'Mg','magnesium',24.305,'#8AFF00',1.41,1.73,2,[2]],
 [13,'Al','nhôm',26.982,'#BFA6A6',1.21,1.84,3,[3]],
 [14,'Si','silicon',28.085,'#F0C8A0',1.11,2.10,4,[4]],
 [15,'P','phosphorus',30.974,'#FF8000',1.07,1.80,5,[3,5]],
 [16,'S','lưu huỳnh',32.06,'#FFFF30',1.05,1.80,6,[2,4,6]],
 [17,'Cl','chlorine',35.45,'#1FF01F',1.02,1.75,7,[1,3,5,7]],
 [18,'Ar','argon',39.948,'#80D1E3',1.06,1.88,8,[0]],
 [19,'K','kali',39.098,'#8F40D4',2.03,2.75,1,[1]],
 [20,'Ca','calcium',40.078,'#3DFF00',1.76,2.31,2,[2]],
 [21,'Sc','scandium',44.956,'#E6E6E6',1.70,2.11,3,[3]],
 [22,'Ti','titanium',47.867,'#BFC2C7',1.60,2.00,4,[4]],
 [23,'V','vanadium',50.942,'#A6A6AB',1.53,2.00,5,[5]],
 [24,'Cr','chromium',51.996,'#8A99C7',1.39,2.00,6,[3,6]],
 [25,'Mn','manganese',54.938,'#9C7AC7',1.39,2.00,7,[2,4,7]],
 [26,'Fe','sắt',55.845,'#E06633',1.32,2.00,8,[2,3]],
 [27,'Co','cobalt',58.933,'#F090A0',1.26,2.00,9,[2,3]],
 [28,'Ni','nickel',58.693,'#50D050',1.24,1.63,10,[2]],
 [29,'Cu','đồng',63.546,'#C88033',1.32,1.40,11,[1,2]],
 [30,'Zn','kẽm',65.38,'#7D80B0',1.22,1.39,12,[2]],
 [31,'Ga','gallium',69.723,'#C28F8F',1.22,1.87,3,[3]],
 [32,'Ge','germanium',72.630,'#668F8F',1.20,2.11,4,[4]],
 [33,'As','arsenic',74.922,'#BD80E3',1.19,1.85,5,[3,5]],
 [34,'Se','selenium',78.971,'#FFA100',1.20,1.90,6,[2,4,6]],
 [35,'Br','bromine',79.904,'#A62929',1.20,1.85,7,[1]],
 [36,'Kr','krypton',83.798,'#5CB8D1',1.16,2.02,8,[0]],
 [37,'Rb','rubidium',85.468,'#702EB0',2.20,3.03,1,[1]],
 [38,'Sr','strontium',87.62,'#00FF00',1.95,2.49,2,[2]],
 [47,'Ag','bạc',107.868,'#C0C0C0',1.45,1.72,11,[1]],
 [50,'Sn','thiếc',118.710,'#668080',1.39,2.17,4,[2,4]],
 [53,'I','iodine',126.904,'#940094',1.39,1.98,7,[1]],
 [54,'Xe','xenon',131.293,'#429EB0',1.40,2.16,8,[0,2,4,6]],
 [55,'Cs','caesium',132.905,'#57178F',2.44,3.43,1,[1]],
 [56,'Ba','barium',137.327,'#00C900',2.15,2.68,2,[2]],
 [78,'Pt','platinum',195.084,'#D0D0E0',1.36,1.75,10,[2,4]],
 [79,'Au','vàng',196.967,'#FFD123',1.36,1.66,11,[1,3]],
 [80,'Hg','thủy ngân',200.592,'#B8B8D0',1.32,1.55,12,[2]],
 [82,'Pb','chì',207.2,'#575961',1.46,2.02,4,[2,4]]
];
const E={}, LIST=[];
/* các nguyên tố còn lại lấy từ bảng tuần hoàn PT_BTH (bang_th.js): đủ 118 ô; thiếu bán kính cộng hóa trị (Z > 96) thì chỉ xem thông tin (nb) */
const BTH=window.PT_BTH||[], co={}; ROWS.forEach(r=>{ co[r[0]]=1; });
const VE={49:3,51:5,52:6,81:3,83:5,84:6,85:7,86:8,87:1,88:2}, VAL={49:[3],51:[3,5],52:[2,4,6],81:[1,3],83:[3],84:[2,4],85:[1],86:[0],87:[1],88:[2]};
BTH.forEach(b=>{ if(co[b[0]]) return; const ox=b[6].filter(v=>v>0); ROWS.push([b[0],b[1],b[2],typeof b[3]==='number'?b[3]:+String(b[3]).replace(/\D/g,''),b[14],b[12]||1.6,b[13]||2.4,VE[b[0]]||Math.max(3,b[8]||3),VAL[b[0]]||(ox.length?ox:[2])]); });
ROWS.sort((a,b)=>a[0]-b[0]);
ROWS.forEach(r=>{ const o={Z:r[0],s:r[1],n:r[2],m:r[3],c:r[4],rc:r[5],rv:r[6],ve:r[7],val:r[8]};
  o.tm=(o.Z>=21&&o.Z<=30)||(o.Z>=39&&o.Z<=48)||(o.Z>=57&&o.Z<=80)||(o.Z>=89&&o.Z<=112);   // kim loại chuyển tiếp: không áp VSEPR, không tự thêm H
  o.noble=[2,10,18,36,54,86,118].indexOf(o.Z)>=0;
  o.metal=o.tm||[3,4,11,12,13,19,20,31,37,38,49,50,55,56,81,82,83,84,87,88,113,114,115,116].indexOf(o.Z)>=0;
  const b=BTH[o.Z-1]; if(b){ o.mt=b[3]; o.cfg=b[4]; o.en=b[5]; o.ox=b[6]; o.kd=b[7]; o.col=b[8]; o.per=b[9]; o.grp=b[10]; o.the=b[11]; o.nb=!b[12]; }
  E[o.s]=o; LIST.push(o); });
const get=s=>E[s]||E.C;
/* [cột, hàng] trong bảng tuần hoàn dạng 18 cột; họ lanthanide, actinide ở hàng 9, 10 (cột 4–17), La và Ac ở cột 3 */
function pos(Z){ const b=BTH[Z-1]; if(!b) return null; if(!b[8]) return [Z-(b[9]===6?54:86),b[9]+3]; return [b[8],b[9]]; }
/* bán kính ion (Å, Shannon 1976, số phối trí 6) – dùng cho tinh thể (đợt 4); khóa: kí hiệu + điện tích */
const ION={'Na+':{el:'Na',q:1,r:1.02},'Cl-':{el:'Cl',q:-1,r:1.81}};
/* số oxi hóa thường gặp của nguyên tử trung tâm trong phức chất (đợt 4) */
const OX={Cu:[1,2],Pt:[2,4],Co:[2,3],Zn:[2],Fe:[2,3],Ni:[2],Ag:[1]};
window.PT_DATA={E,LIST,get,pos,ION,OX};
})();
