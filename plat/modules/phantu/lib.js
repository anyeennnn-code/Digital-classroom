/* Cấu trúc phân tử – thư viện theo bài học. Tọa độ ở lib_data.js (sinh bằng tools/gen_phantu_lib.py).
   YCCĐ trích nguyên văn Chương trình môn Hóa học (Thông tư 32/2018/TT-BGDĐT), số dòng theo tệp chương trình giáo viên gửi. */
(function(){
const GROUPS=[
 {id:'lk',n:'Liên kết hóa học',lop:'Hóa học 10',src:'TT32/2018, dòng 190–192',
  yc:['Trình bày được khái niệm và lấy được ví dụ về liên kết cộng hoá trị (liên kết đơn, đôi, ba) khi áp dụng quy tắc octet.',
      'Trình bày được khái niệm về liên kết cho nhận.',
      'Giải thích được sự hình thành liên kết σ và liên kết π qua sự xen phủ AO.',
      'Lắp được mô hình phân tử, tinh thể NaCl (theo mô hình có sẵn).']},
 {id:'vsepr',n:'Hình học phân tử – VSEPR, lai hóa',lop:'Chuyên đề 10.1',src:'TT32/2018, dòng 211',
  yc:['Viết được công thức Lewis, sử dụng được mô hình VSEPR để dự đoán hình học cho một số phân tử đơn giản.',
      'Trình bày được khái niệm về sự lai hoá AO (sp, sp2, sp3), vận dụng giải thích liên kết trong một số phân tử (CO2; BF3; CH4;...).']},
 {id:'dp',n:'Cấu tạo hợp chất hữu cơ, đồng phân',lop:'Hóa học 11',src:'TT32/2018, dòng 246',
  yc:['Giải thích được hiện tượng đồng phân trong hoá học hữu cơ.',
      'Nêu được chất đồng đẳng, chất đồng phân dựa vào công thức cấu tạo cụ thể của các hợp chất hữu cơ.']},
 {id:'hc',n:'Hydrocarbon',lop:'Hóa học 11',src:'TT32/2018, dòng 249–252',
  yc:['Trình bày được đặc điểm về liên kết hoá học trong phân tử alkane, hình dạng phân tử của methane, ethane…',
      'Nêu được khái niệm về alkene và alkyne, công thức chung của alkene; đặc điểm liên kết, hình dạng phân tử của ethylene và acetylene.',
      'Nêu được khái niệm và xác định được đồng phân hình học (cis, trans) trong một số trường hợp đơn giản.',
      '… đặc điểm liên kết và hình dạng phân tử benzene.']},
 {id:'ox',n:'Alcohol, phenol, hợp chất carbonyl, carboxylic acid',lop:'Hóa học 11',src:'TT32/2018, dòng 256–261',
  yc:['… đặc điểm liên kết và hình dạng phân tử của methanol, ethanol.',
      '… đặc điểm cấu tạo và hình dạng phân tử của phenol.',
      'Mô tả được đặc điểm liên kết của nhóm chức carbonyl, hình dạng phân tử của methanal, ethanal.',
      'Trình bày được đặc điểm cấu tạo và hình dạng phân tử acetic acid.']},
 {id:'n12',n:'Ester, carbohydrate, amine, amino acid',lop:'Hóa học 12',src:'TT32/2018, dòng 293–298',
  yc:['Viết được công thức cấu tạo dạng mạch hở, dạng mạch vòng và gọi được tên của một số carbohydrate: glucose và fructose…',
      'Trình bày được đặc điểm cấu tạo phân tử và hình dạng phân tử methylamine và aniline.']}
];
/* [khóa tọa độ, nhóm, tên, (mở rộng)] */
const ITEMS=[
 ['H2','lk','Hydrogen (H₂) – liên kết đơn'],['Cl2','lk','Chlorine (Cl₂)'],['O2','lk','Oxygen (O₂) – liên kết đôi'],['N2','lk','Nitơ (N₂) – liên kết ba'],
 ['HCl','lk','Hydrogen chloride'],['HCN','lk','Hydrogen cyanide'],['NH4+','lk','Ion ammonium – liên kết cho nhận'],
 ['BeCl2','vsepr','Beryllium chloride'],['CO2','vsepr','Carbon dioxide'],['BF3','vsepr','Boron trifluoride'],['SO2','vsepr','Sulfur dioxide'],
 ['CH4','vsepr','Methane'],['NH3','vsepr','Ammonia'],['H2O','vsepr','Nước'],['H2S','vsepr','Hydrogen sulfide'],['CO3','vsepr','Ion carbonate'],
 ['PCl5','vsepr','Phosphorus pentachloride',1],['SF6','vsepr','Sulfur hexafluoride',1],['XeF4','vsepr','Xenon tetrafluoride',1],
 ['C4H10_n','dp','Butane'],['C4H10_i','dp','2-Methylpropane (đồng phân của butane)'],['ethanol','dp','Ethanol'],['dme','dp','Dimethyl ether (đồng phân của ethanol)'],
 ['C2H6','hc','Ethane'],['C3H8','hc','Propane'],['C2H4','hc','Ethylene'],['C2H2','hc','Acetylene'],['but1en','hc','But-1-ene'],
 ['but2en_cis','hc','cis-But-2-ene'],['but2en_trans','hc','trans-But-2-ene'],['dce_cis','hc','cis-1,2-Dichloroethene'],['dce_trans','hc','trans-1,2-Dichloroethene'],
 ['vinyl_chloride','hc','Vinyl chloride'],['benzene','hc','Benzene'],['toluene','hc','Toluene'],['styrene','hc','Styrene'],['cyclohexane','hc','Cyclohexane',1],
 ['methanol','ox','Methanol'],['glycerol','ox','Glycerol'],['phenol','ox','Phenol'],['methanal','ox','Methanal'],['ethanal','ox','Ethanal'],['acetone','ox','Acetone'],
 ['formic','ox','Formic acid'],['acetic','ox','Acetic acid'],
 ['etoac','n12','Ethyl acetate'],['glucose_open','n12','Glucose (mạch hở)'],['glucose_a','n12','α-Glucose (mạch vòng)'],['glucose_b','n12','β-Glucose (mạch vòng)'],
 ['fructose_open','n12','Fructose (mạch hở)'],['methylamine','n12','Methylamine'],['aniline','n12','Aniline'],['glycine','n12','Glycine']
];
const items=ITEMS.map(r=>({k:r[0],g:r[1],n:r[2],ext:!!r[3]}));
const byKey={}; items.forEach(it=>{ byKey[it.k]=it; });
const group=id=>GROUPS.find(g=>g.id===id);
/* công thức viết theo thói quen SGK khi khác cách xếp Hill */
const FORM={HCN:'HCN'};
window.PT_LIB={groups:GROUPS,items:items,byKey:byKey,group:group,form:FORM,data:k=>(window.PT_LIBDATA||{})[k]};
})();
