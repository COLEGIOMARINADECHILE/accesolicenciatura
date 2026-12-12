// Fecha larga: «Viernes 18 de diciembre de 2026» (día con mayúscula y siempre con el año).
window.fechaLarga = function(day) {
  if (!day) return "Fecha por definir";
  const s = new Date(day + "T12:00:00").toLocaleDateString("es-CL", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).replace(",", "");
  return s.charAt(0).toUpperCase() + s.slice(1);
};
// El mismo lienzo sirve para la vista previa, la invitación digital y el PDF.
/* Estilos de letra para las invitaciones (se cargan desde Google Fonts; si no hay internet se usa Georgia). */
window.ESTILOS_LETRA = {
  clasico:   { nombre: "Clásico",   body: "Georgia", script: "'Segoe Script', cursive", load: [] },
  elegante:  { nombre: "Elegante",  body: "'Playfair Display', Georgia, serif", script: "'Great Vibes', 'Segoe Script', cursive", load: ["24px 'Playfair Display'", "italic 24px 'Playfair Display'", "40px 'Great Vibes'"] },
  romantico: { nombre: "Romántico", body: "'Cormorant Garamond', Georgia, serif", script: "'Great Vibes', 'Segoe Script', cursive", load: ["500 24px 'Cormorant Garamond'", "italic 500 24px 'Cormorant Garamond'", "40px 'Great Vibes'"] },
  solemne:   { nombre: "Solemne",   body: "'Cinzel', Georgia, serif", script: "'Parisienne', 'Segoe Script', cursive", load: ["24px 'Cinzel'", "40px 'Parisienne'"] },
  moderno:   { nombre: "Moderno",   body: "'Montserrat', Arial, sans-serif", script: "'Dancing Script', 'Segoe Script', cursive", load: ["24px 'Montserrat'", "italic 24px 'Montserrat'", "600 40px 'Dancing Script'"] },
  calido:    { nombre: "Cálido",    body: "'Lora', Georgia, serif", script: "'Dancing Script', 'Segoe Script', cursive", load: ["24px 'Lora'", "italic 24px 'Lora'", "600 40px 'Dancing Script'"] },
  formal:    { nombre: "Formal con caligrafía", body: "'Libre Baskerville', Georgia, serif", script: "'Pinyon Script', 'Segoe Script', cursive", load: ["24px 'Libre Baskerville'", "italic 24px 'Libre Baskerville'", "40px 'Pinyon Script'"] }
};
window.estiloLetra = meta => window.ESTILOS_LETRA[(meta && meta.font) || ""] || window.ESTILOS_LETRA.clasico;
window.cargaFuentes = async est => {
  if (!est.load.length || !document.fonts) return;
  await Promise.race([Promise.all(est.load.map(f => document.fonts.load(f, "Aáñ").catch(() => 0))), new Promise(r => setTimeout(r, 3500))]);
};window.ceremonyCard = async function(meta, background, ticket, qrText) {
  const c=document.createElement("canvas"); c.width=880; c.height=1200;
  const g=c.getContext("2d"), ink="#172e48", gold="#b59660";
  const EST=window.estiloLetra(meta); await window.cargaFuentes(EST);
  if(EST.body!=="Georgia"){
    const nat=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font");
    Object.defineProperty(g,"font",{configurable:true,get(){return nat.get.call(g);},set(v){nat.set.call(g,String(v).replace(/'Segoe Script',\s*cursive/g,EST.script).replace(/Georgia/g,EST.body));}});
  }
  function label(text,y,size,color,face="Georgia",width=720){
    g.textAlign="center"; g.fillStyle=color; g.font=size+"px "+face;
    g.fillText(String(text || ""),440,y,width);
  }
  function line(x,y,w,color){g.fillStyle=color;g.fillRect(x,y,w,2);}
  async function image(src){const im=new Image(); im.src=src; await im.decode(); return im;}
  // Invitación general: sin QR, con el máximo de personas que pueden asistir.
  const general=meta.qr===false, maxP=Math.max(1,parseInt(meta.max,10)||2);
  const tagline=ticket?.codigo ? (general ? "Presente esta invitación al ingresar" : "Entrada "+ticket.codigo+" · Uso único") : "Vista previa";
  function badge(cx,y,w){
    const bw=Math.max(w,200), bh=84;
    g.save();g.fillStyle="rgba(252,248,237,.9)";g.strokeStyle="rgba(181,150,96,.9)";g.lineWidth=2;
    g.beginPath();g.roundRect(cx-bw/2,y-2,bw,bh,14);g.fill();g.stroke();g.restore();
    g.textAlign="center";g.fillStyle=ink;
    g.font="bold 28px Georgia";g.fillText("Hasta "+maxP+(maxP>1 ? " personas" : " persona"),cx,y+36,bw-20);
    g.font="16px Arial";g.fillText("Invitación general · sin QR",cx,y+64,bw-20);
  }
  g.fillStyle="#fcf8ed";g.fillRect(0,0,880,1200);
  const compass = background==="coleccion:brujula";
  const fullCard = compass || !background || background==="coleccion:hortensias" || background==="coleccion:costa";
  if(fullCard){
    const coastal=!background || background==="coleccion:costa";
    let qrX=compass ? 705 : (coastal ? 430 : 468), qrY=compass ? 944 : 1040;
    if(compass){
      await drawCompassInvitation(g,meta,ticket,await image(window.INSIGNIA_INV||"logo.png"));
    }else{
    const [art,logo]=await Promise.all([image(coastal ? "costa-8.png" : "hortensias-8.png"),image(window.INSIGNIA_INV||"logo.png")]);
    g.drawImage(art,0,0,880,1200);
    const x=coastal ? 430 : 468;
    function centered(text,y,font,color,width){
      g.textAlign="center";g.fillStyle=color;g.font=font;g.fillText(text,x,y,width);
    }
    const scale=Math.min(84/logo.width,90/logo.height);
    g.drawImage(logo,x-logo.width*scale/2,130,logo.width*scale,logo.height*scale);
    centered("COLEGIO MARINA DE CHILE",266,"24px Georgia",ink,490);
    centered("C O N C E P C I Ó N",298,"15px Arial",ink,360);
    const title=meta.type || "Ceremonia de transición de 8° básico";
    if (/transici[oó]n/i.test(title) && /8[º°]|octavo/i.test(title)){
      centered("Ceremonia de",409,"italic 36px Georgia",ink,500);
      centered("Transición",535,"92px 'Segoe Script', cursive",ink,620);
      centered("O C T A V O   B Á S I C O",604,"26px Georgia",ink,520);
      centered("Celebremos juntos el paso a enseñanza media.",675,"italic 25px Georgia",ink,615);
    }else{
      const lines=[];let row="";g.font="48px Georgia";
      for(const word of title.split(/\s+/)){
        const next=row ? row+" "+word : word;
        if(row && g.measureText(next).width>600){lines.push(row);row=word;}else row=next;
      }
      lines.push(row);lines.forEach((t,i)=>centered(t,505+(i-(lines.length-1)/2)*58,"48px Georgia",ink,610));
    }
    const day=fechaLarga(meta.day);
    line(x-125,739,250,gold);
    centered(day,800,"32px Georgia",ink,595);
    centered(meta.time ? meta.time+" horas" : "Hora por definir",846,"24px Georgia",ink,540);
    centered(meta.place || "Lugar por definir",896,"23px Georgia",ink,590);
    const recipient=ticket?.invitado || ticket?.estudiante || ticket?.nombre || (meta.qr===false ? "" : "Familia del estudiante");
    centered(recipient,988,"italic 30px Georgia",ink,480);
    centered(tagline,1023,"19px Arial",ink,425);
    }
    if(general){
      badge(qrX,qrY+4,compass ? 200 : 260);
    }else if(qrText){
      const qr=qrcode(0,"M");qr.addData(qrText);qr.make();
      const n=qr.getModuleCount(),m=Math.max(1,Math.floor(148/(n+8))),w=(n+8)*m,left=Math.round(qrX-w/2);
      g.fillStyle="#fff";g.fillRect(left,qrY,w,w);g.fillStyle="#000";
      for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(qr.isDark(r,k))g.fillRect(left+(k+4)*m,qrY+(r+4)*m,m,m);
    }else{
      const demo=await image("qr-muestra-8.png");g.imageSmoothingEnabled=false;g.drawImage(demo,qrX-58,qrY,116,116);
    }
    return c;
  }
  if(background && /^data:image\//.test(background)){
    // Modelo subido: la imagen cubre toda la invitación y los datos se escriben encima, como en los diseños del colegio.
    const [im,logo]=await Promise.all([image(background),image(window.INSIGNIA_INV||"logo.png")]);
    const sc=Math.max(880/im.width,1200/im.height),iw=im.width*sc,ih=im.height*sc;
    g.drawImage(im,(880-iw)/2,(1200-ih)/2,iw,ih);
    const gr=g.createLinearGradient(0,660,0,1200);gr.addColorStop(0,"rgba(252,248,237,0)");gr.addColorStop(.3,"rgba(252,248,237,.5)");gr.addColorStop(1,"rgba(252,248,237,.66)");
    g.fillStyle=gr;g.fillRect(0,660,880,540);
    const x=440;
    function put(text,y,font,color,width){g.save();g.shadowColor="rgba(252,248,237,.95)";g.shadowBlur=9;g.textAlign="center";g.fillStyle=color;g.font=font;g.fillText(text,x,y,width);g.restore();}
    const sl=Math.min(90/logo.width,100/logo.height);
    g.save();g.shadowColor="rgba(252,248,237,.95)";g.shadowBlur=12;g.drawImage(logo,x-logo.width*sl/2,96,logo.width*sl,logo.height*sl);g.drawImage(logo,x-logo.width*sl/2,96,logo.width*sl,logo.height*sl);g.restore();
    put("COLEGIO MARINA DE CHILE",236,"26px Georgia",ink,560);
    put("C O N C E P C I Ó N",268,"15px Arial",ink,360);
    const title=meta.type || "Ceremonia";const lines=[];let row="";g.font="54px Georgia";
    for(const word of title.split(/\s+/)){const next=row ? row+" "+word : word;if(row && g.measureText(next).width>680){lines.push(row);row=word;}else row=next;}
    lines.push(row);const size=Math.min(54,Math.floor(190/lines.length));
    lines.forEach((tx,i)=>put(tx,430+(i-(lines.length-1)/2)*(size+10),size+"px Georgia",ink,700));
    g.save();g.fillStyle=gold;g.fillRect(x-125,742,250,2);g.restore();
    put(fechaLarga(meta.day),805,"34px Georgia",ink,700);
    put(meta.time ? meta.time+" horas" : "Hora por definir",852,"25px Georgia",ink,600);
    put(meta.place || "Lugar por definir",899,"24px Georgia",ink,640);
    const who=ticket?.invitado || ticket?.estudiante || ticket?.nombre || (meta.qr===false ? "" : "Familia del estudiante");
    if(who) put(who,985,"italic 31px Georgia",ink,600);
    put(ticket?.codigo ? tagline : "Vista previa",1021,"19px Arial",ink,520);
    if(general){
      badge(x,1038,260);
    }else if(qrText){
      const qr=qrcode(0,"M");qr.addData(qrText);qr.make();
      const n=qr.getModuleCount(),m=Math.max(1,Math.floor(148/(n+8))),w=(n+8)*m,left=Math.round(x-w/2);
      g.fillStyle="#fff";g.fillRect(left,1040,w,w);g.fillStyle="#000";
      for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(qr.isDark(r,k))g.fillRect(left+(k+4)*m,1040+(r+4)*m,m,m);
    }else{
      const demo=await image("qr-muestra-8.png");g.imageSmoothingEnabled=false;g.drawImage(demo,x-58,1040,116,116);
    }
    return c;
  }
  if(background==="coleccion:velero") background="";
  if(background){
    const im=await image(background);
    const scale=Math.min(880/im.width,840/im.height);
    g.drawImage(im,(880-im.width*scale)/2,(840-im.height*scale)/2,im.width*scale,im.height*scale);
  } else {
    g.fillStyle="#fffdf7";g.fillRect(0,0,880,1200);
    const [logo,scene]=await Promise.all([image(window.INSIGNIA_INV||"logo.png"),image("velero-acuarela.png")]);
    const scale=Math.min(80/logo.width,85/logo.height);
    g.drawImage(logo,440-logo.width*scale/2,38,logo.width*scale,logo.height*scale);
    label("COLEGIO MARINA DE CHILE",164,28,ink);
    label("C O N C E P C I Ó N",200,16,"#476d77","Arial");
    line(375,230,130,gold);
    const title=meta.type || "Ceremonia de transición de 8° básico";
    if(/^ceremonia de transici[oó]n de 8[º°] b[áa]sico$/i.test(title)){
      label("Ceremonia de",305,32,ink);
      g.textAlign="center";g.fillStyle="#174c65";g.font="italic 94px Georgia";g.fillText("Transición",440,404);
      label("8° BÁSICO",461,32,ink);
    } else {
      const words=title.split(/\s+/),lines=[];let row="";
      g.font="54px Georgia";
      for(const word of words){
        const next=row ? row+" "+word : word;
        if(row && g.measureText(next).width>720){lines.push(row);row=word;}else row=next;
      }
      lines.push(row);
      const size=Math.min(54,Math.floor(145/lines.length));
      lines.forEach((text,i)=>label(text,366+(i-(lines.length-1)/2)*(size+8),size,ink));
    }
    const h=344,w=h*scene.width/scene.height;
    g.save();g.globalCompositeOperation="multiply";g.drawImage(scene,(880-w)/2,475,w,h);g.restore();
  }
  const date=fechaLarga(meta.day);
  if(background) label(meta.type,876,29,ink);
  label(date+" · "+(meta.time || "Hora por definir"),background?925:845,34,ink);
  label(meta.place || "Lugar por definir",background?972:910,27,ink,"Arial");
  line(55,1010,770,gold);
  const recipient=ticket?.invitado || ticket?.estudiante || ticket?.nombre || (meta.qr===false ? "" : "Familia del estudiante");
  g.textAlign="left";g.fillStyle=ink;g.font="34px Georgia";g.fillText(recipient,64,1085,580);
  g.font="22px Arial";g.fillText(ticket?.codigo ? tagline : "Vista previa de la invitación",64,1140,570);
  if(general){
    badge(772,1034,200);
  }else if(qrText){
    const qr=qrcode(0,"M");qr.addData(qrText);qr.make();const n=qr.getModuleCount(),m=Math.floor(150/(n+8)),w=m*(n+8);
    g.fillStyle="#fff";g.fillRect(718,1028,w,w);g.fillStyle="#000";
    for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(qr.isDark(r,k))g.fillRect(718+(4+k)*m,1028+(4+r)*m,m,m);
  }
  return c;
};

function drawCompassInvitation(g,meta,ticket,logo){
  const navy="#16384a",teal="#225f64",gold="#aa8451";
  g.fillStyle="#fffaf0";g.fillRect(0,0,880,1200);
  // Franja de mar a sangre con líneas de marea grabadas.
  g.save();
  g.beginPath();g.moveTo(0,0);g.lineTo(285,0);
  g.bezierCurveTo(125,88,95,161,0,250);g.closePath();
  g.moveTo(0,1098);g.bezierCurveTo(255,1060,515,1242,880,1080);
  g.lineTo(880,1200);g.lineTo(0,1200);g.closePath();g.clip();
  const sea=g.createLinearGradient(0,0,880,1100);
  sea.addColorStop(0,"#558b87");sea.addColorStop(.5,teal);sea.addColorStop(1,navy);
  g.fillStyle=sea;g.fillRect(0,0,880,1200);g.strokeStyle="#b3cdc0";g.lineWidth=1.3;
  for(let y=-320;y<1330;y+=15){
    g.beginPath();g.moveTo(-20,y);g.bezierCurveTo(220,y-155,550,y+198,905,y-55);g.stroke();
  }
  g.restore();
  g.save();g.translate(735,184);g.strokeStyle=gold;g.lineWidth=1.8;
  g.beginPath();g.arc(0,0,52,0,2*Math.PI);g.stroke();
  for(let i=0;i<8;i++){
    const length=i%2 ? 43 : 79;
    g.beginPath();g.moveTo(0,-length);g.lineTo(10,-11);g.lineTo(0,0);g.closePath();g.fillStyle=i%2 ? "#bad0c6" : teal;g.fill();
    g.beginPath();g.moveTo(0,-length);g.lineTo(-10,-11);g.lineTo(0,0);g.closePath();g.fillStyle=i%2 ? "#deceb2" : gold;g.fill();
    g.rotate(Math.PI/4);
  }
  g.restore();
  function text(t,y,font,color,max=700){g.font=font;g.fillStyle=color;g.textAlign="left";g.fillText(t,92,y,max);}
  const scale=Math.min(58/logo.width,72/logo.height);
  g.drawImage(logo,239,80,logo.width*scale,logo.height*scale);
  g.fillStyle=navy;g.font="600 24px Georgia";g.textAlign="left";g.fillText("Colegio Marina de Chile",317,115,330);
  g.font="18px Arial";g.fillText("Concepción",317,144);
  const title=meta.type || "Ceremonia de transición de 8° básico";
  if(/transici[oó]n/i.test(title) && /8[º°]|octavo/i.test(title)){
    text("CEREMONIA DE",349,"600 25px Arial",teal);
    text("Transición",475,"104px Georgia",navy);
    text("Octavo básico",550,"italic 55px Georgia",teal);
  }else{
    g.font="62px Georgia";let row="",lines=[];
    for(const word of title.split(/\s+/)){const next=row ? row+" "+word : word;
      if(row && g.measureText(next).width>690){lines.push(row);row=word;}else row=next;}
    lines.push(row);const size=Math.min(62,Math.floor(218/lines.length));
    lines.forEach((t,i)=>text(t,368+i*(size+6),size+"px Georgia",navy));
  }
  g.fillStyle=gold;g.fillRect(92,620,76,4);
  const day=fechaLarga(meta.day);
  text(day.charAt(0).toUpperCase()+day.slice(1),706,"38px Georgia",navy);
  text(meta.time ? meta.time+" horas" : "Hora por definir",759,"28px Arial",navy);
  text(meta.place || "Lugar por definir",809,"28px Arial",navy);
  g.fillStyle="#c7ba9a";g.fillRect(92,897,692,1.5);
  text(ticket?.invitado || ticket?.estudiante || ticket?.nombre || (meta.qr===false ? "" : "Familia del estudiante"),987,"34px Georgia",navy,482);
  text(ticket?.codigo ? (meta.qr===false ? "Presente esta invitación al ingresar" : "Entrada "+ticket.codigo+" · Uso único") : "Vista previa",1033,"22px Arial",navy,482);
}