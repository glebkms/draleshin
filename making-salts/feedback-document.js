// A small, uncompressed ZIP is sufficient for a text-only Word document.
const FeedbackDocument=(()=>{
  const encoder=new TextEncoder();
  const mime='application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  const xml=text=>text.replace(/[&<>"']/g,character=>({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'
  })[character]);
  const header=(length,fields)=>{
    const bytes=new Uint8Array(length);
    const view=new DataView(bytes.buffer);
    for(const [offset,value,size] of fields){
      if(size===4)view.setUint32(offset,value,true);
      else view.setUint16(offset,value,true);
    }
    return bytes;
  };
  function crc32(bytes){
    let crc=-1;
    for(const byte of bytes){
      crc^=byte;
      for(let i=0;i<8;i++)crc=(crc>>>1)^(crc&1?0xedb88320:0);
    }
    return (crc^-1)>>>0;
  }
  function zip(files){
    const local=[];
    const central=[];
    let offset=0;
    let directorySize=0;
    for(const [path,source] of Object.entries(files)){
      const name=encoder.encode(path);
      const data=encoder.encode(source);
      const crc=crc32(data);
      const record=header(30,[[0,0x04034b50,4],[4,20],[12,33],[14,crc,4],[18,data.length,4],[22,data.length,4],[26,name.length]]);
      local.push(record,name,data);
      const entry=header(46,[[0,0x02014b50,4],[4,20],[6,20],[14,33],[16,crc,4],[20,data.length,4],[24,data.length,4],[28,name.length],[42,offset,4]]);
      central.push(entry,name);
      offset+=record.length+name.length+data.length;
      directorySize+=entry.length+name.length;
    }
    const entries=Object.keys(files).length;
    const end=header(22,[[0,0x06054b50,4],[8,entries],[10,entries],[12,directorySize,4],[16,offset,4]]);
    return new Blob([...local,...central,end],{type:mime});
  }
  const main='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const office='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const packageRelationships='http://schemas.openxmlformats.org/package/2006/relationships';
  function create(paragraphs){
    const paragraphXml=paragraphs.map(({text,style,colour})=>
      `<w:p>${style?`<w:pPr><w:pStyle w:val="${xml(style)}"/></w:pPr>`:''}<w:r>${colour?`<w:rPr><w:b/><w:color w:val="${xml(colour)}"/></w:rPr>`: ''}<w:t xml:space="preserve">${xml(text)}</w:t></w:r></w:p>`
    ).join('');
    const styles=[
      ['Title','Title',40,'1B4A62',''],
      ['Subtitle','Subtitle',26,'314C5E',''],
      ['Heading1','heading 1',28,'1B4A62','<w:outlineLvl w:val="0"/>'],
      ['Heading2','heading 2',23,'314C5E','<w:outlineLvl w:val="1"/>']
    ].map(([id,name,size,colour,outline])=>
      `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="220" w:after="90"/>${outline}</w:pPr><w:rPr><w:b/><w:color w:val="${colour}"/><w:sz w:val="${size}"/></w:rPr></w:style>`
    ).join('');
    return zip({
      '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
      '_rels/.rels':`<Relationships xmlns="${packageRelationships}"><Relationship Id="rId1" Type="${office}/officeDocument" Target="word/document.xml"/></Relationships>`,
      'word/document.xml':`<w:document xmlns:w="${main}"><w:body>${paragraphXml}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1100" w:bottom="1000" w:left="1100" w:header="500" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`,
      'word/_rels/document.xml.rels':`<Relationships xmlns="${packageRelationships}"><Relationship Id="rId1" Type="${office}/styles" Target="styles.xml"/></Relationships>`,
      'word/styles.xml':`<w:styles xmlns:w="${main}"><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:pPr><w:spacing w:after="120"/></w:pPr><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri"/><w:sz w:val="22"/></w:rPr></w:style>${styles}</w:styles>`
    });
  }
  function download(filename,paragraphs){
    const url=URL.createObjectURL(create(paragraphs));
    const link=document.createElement('a');
    link.href=url;
    link.download=filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return {create,download};
})();
if(typeof module!=='undefined')module.exports=FeedbackDocument;
