'use strict';
/* Local Excel export: OOXML, no external library, server keys or network upload. */
(function(root){
 const esc=s=>String(s??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
 const enc=new TextEncoder(), bytes=s=>enc.encode(s);
 const crc32=b=>{let c=0xffffffff;for(const v of b){c^=v;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
 const block=(n,write)=>{const b=new Uint8Array(n);write(new DataView(b.buffer));return b;};
 const cat=arr=>{const out=new Uint8Array(arr.reduce((n,b)=>n+b.length,0));let p=0;for(const b of arr){out.set(b,p);p+=b.length;}return out;};
 function zip(files){let offset=0;const body=[],index=[];for(const [name,data] of Object.entries(files)){const n=bytes(name),d=bytes(data),crc=crc32(d);
 const local=block(30,v=>{v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,0x21,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);});
 const central=block(46,v=>{v.setUint32(0,0x02014b50,true);v.setUint16(4,20,true);v.setUint16(6,20,true);v.setUint16(8,0x800,true);v.setUint16(14,0x21,true);v.setUint32(16,crc,true);v.setUint32(20,d.length,true);v.setUint32(24,d.length,true);v.setUint16(28,n.length,true);v.setUint32(42,offset,true);});
 body.push(local,n,d);index.push(central,n);offset+=local.length+n.length+d.length;}
 const size=index.reduce((n,b)=>n+b.length,0),count=Object.keys(files).length;
 return cat([...body,...index,block(22,v=>{v.setUint32(0,0x06054b50,true);v.setUint16(8,count,true);v.setUint16(10,count,true);v.setUint32(12,size,true);v.setUint32(16,offset,true);})]);}
 const col=i=>{let s='';for(i++;i>0;i=Math.floor((i-1)/26))s=String.fromCharCode(65+(i-1)%26)+s;return s;};
 const header='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006/relationships';
 function workbook(sheets){const files={};files['[Content_Types].xml']=header+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>';
 files['_rels/.rels']=header+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>';
 files['xl/workbook.xml']=header+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+esc(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join('')+'</sheets></workbook>';
 files['xl/_rels/workbook.xml.rels']=header+'<Relationships xmlns="'+pkg+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join('')+'</Relationships>';
 sheets.forEach((s,i)=>{const n=Math.max(1,...s.rows.map(r=>r.length));files['xl/worksheets/sheet'+(i+1)+'.xml']=header+'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>'+Array.from({length:n},(_,j)=>'<col min="'+(j+1)+'" max="'+(j+1)+'" width="'+(s.widths?.[j]||20)+'" customWidth="1"/>').join('')+'</cols><sheetData>'+s.rows.map((row,ri)=>'<row r="'+(ri+1)+'">'+row.map((v,ci)=>{const id=col(ci)+(ri+1);return typeof v==='number'&&Number.isFinite(v)?'<c r="'+id+'"><v>'+v+'</v></c>':'<c r="'+id+'" t="inlineStr"><is><t xml:space="preserve">'+esc(v)+'</t></is></c>';}).join('')+'</row>').join('')+'</sheetData></worksheet>';});
 return zip(files);}
 function download(sheets,name){const blob=new Blob([workbook(sheets)],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name+'.xlsx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);}
 const api={workbook,download,crc32};if(typeof module!=='undefined')module.exports=api;else root.AdminExcel=api;
})(typeof window==='undefined'?globalThis:window);
