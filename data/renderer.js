function escapeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function gate(model,c,w=4,h=1.8,setting=true,opening='Sliding'){
 const W=Math.min(470,210*w/h),H=W*h/w,x=300-W/2,y=232-H;
 let bars='';if(model.geometry.type==='legacyVertical'){for(let j=0;j<23;j++)bars+='<rect x="'+(j*W/23)+'" width="'+(W/23*.72)+'" height="'+H+'"/>';}
 if(model.geometry.type==='legacyHorizontal'){for(let j=0;j<11;j++)bars+='<rect y="'+(j*H/11)+'" width="'+W+'" height="'+(H/11*.8)+'"/>';}
 if(model.geometry.type==='solid')bars='<rect width="'+W+'" height="'+H+'"/>';
 if(model.geometry.type==='legacyGrid'){for(let j=0;j<12;j++)bars+='<rect x="'+(j*W/12)+'" width="5" height="'+H+'"/>';for(let j=0;j<6;j++)bars+='<rect y="'+(j*H/6)+'" width="'+W+'" height="5"/>';}
 if(model.geometry.type==='parametric'){
 const g=model.geometry, k=W/(w*1000), f=Math.min(g.frame*k,W/3,H/3), iw=W-2*f, ih=H-2*f, panel=ih*g.panel/100, open=ih-panel;
 const rect=(x,y,ww,hh)=>ww>0&&hh>0?'<rect x="'+x+'" y="'+y+'" width="'+ww+'" height="'+hh+'"/>':'';
 const sl=g.slat*k, gap=g.spacing*k, span=g.orientation==='vertical'?iw:open;
 const n=Math.min(1000,Math.max(0,Math.floor((span+gap)/(sl+gap)))), offset=(span-(n? n*sl+(n-1)*gap:0))/2;
 for(let j=0;j<n;j++){const pos=offset+j*(sl+gap);bars+=g.orientation==='vertical'?rect(f+pos,f,sl,open):rect(f,f+pos,iw,sl);}
 bars+=rect(f,f+open,iw,panel);
 for(let j=1;j<=g.crossbars;j++) if(open>0)bars+=rect(f,f+Math.max(0,open*j/(g.crossbars+1)-f/2),iw,Math.min(f,open));
 bars+=rect(0,0,W,f)+rect(0,H-f,W,f)+rect(0,f,f,H-2*f)+rect(W-f,f,f,H-2*f);
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 340" role="img" aria-label="Illustration of '+escapeText(model.name)+' gate">'+(setting?'<defs><linearGradient id="wall" x2="0" y2="1"><stop stop-color="#e1e3dc"/><stop offset="1" stop-color="#a8aea3"/></linearGradient></defs><rect width="600" height="340" fill="#c4d0c6"/><path d="M0 87 L172 15 L465 15 L600 77 V231 H0Z" fill="#b9beb4"/><path d="M172 15 H465 V125 H172Z" fill="#e9e8df"/><path d="M200 38 H437 V112 H200Z" fill="#5b6865"/><path d="M285 38 V112 M365 38 V112" stroke="#d8d9cf" stroke-width="7"/><rect y="232" width="600" height="108" fill="#b7bcb0"/><path d="M0 280H600 M0 316H600 M130 232L78 340 M470 232L522 340" stroke="#929b91" fill="none"/><path d="M0 123H'+(x-13)+'V232H0 M'+(x+W+13)+' 123H600V232H'+(x+W+13)+'Z" fill="url(#wall)"/><rect x="'+(x-16)+'" y="'+(y-12)+'" width="16" height="'+(H+12)+'" fill="#979e93"/><rect x="'+(x+W)+'" y="'+(y-12)+'" width="16" height="'+(H+12)+'" fill="#979e93"/>':'')+'<g transform="translate('+x+' '+y+')" fill="'+c+'">'+bars+'<rect width="'+W+'" height="'+H+'" fill="none" stroke="'+c+'" stroke-width="'+(model.geometry.type==='parametric'?0:8)+'"/>'+(opening==='Swing'?'<path d="M'+W/2+' 0V'+H+'" stroke="'+c+'" stroke-width="8"/><circle cx="'+(W/2-10)+'" cy="'+H/2+'" r="4" fill="#b0b5b2"/><circle cx="'+(W/2+10)+'" cy="'+H/2+'" r="4" fill="#b0b5b2"/>':'<rect x="'+(W-16)+'" y="'+H/2+'" width="6" height="18" fill="#b0b5b2"/>')+'</g></svg>';
}
