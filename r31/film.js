// A film made one picture at a time: every picture is finished before the clock moves on, so a slow device
// gives the same smooth film as a fast one. The pictures go through the browser's own H.264 encoder and are packed
// into an MP4 here; nothing leaves the device.
const u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],u16=n=>[n>>>8&255,n&255],str=s=>[...s].map(c=>c.charCodeAt(0)),z=n=>new Array(n).fill(0);
const box=(t,...p)=>{const b=[].concat(...p);return[].concat(u32(b.length+8),str(t),b)};
const MAT=[...u32(65536),...z(12),...u32(65536),...z(12),...u32(0x40000000)];
/** samples: [{data:Uint8Array,key:boolean}] in showing order; avcC: the encoder's description; returns the parts of a file */
export function mp4(samples,{w,h,fps,avcC,color}){
  const N=samples.length,T=1000,D=N*T,B=fps,chunks=Math.ceil(N/B),last=N-(chunks-1)*B;
  const P={bt709:1,bt470bg:5,smpte170m:6,bt2020:9},R={bt709:1,smpte170m:6,'iec61966-2-1':13},X={rgb:0,bt709:1,bt470bg:5,smpte170m:6};
  const colr=color&&P[color.primaries]?box('colr',str('nclx'),u16(P[color.primaries]),u16(R[color.transfer]??1),u16(X[color.matrix]??1),[color.fullRange?128:0]):[];
  const moov=at=>{const off=[];let p=at;samples.forEach((s,i)=>{if(i%B===0)off.push(p);p+=s.data.length});const keys=samples.flatMap((s,i)=>s.key?[i+1]:[]);
    const stsc=chunks>1&&last!==B?[[1,B],[chunks,last]]:[[1,chunks>1?B:last]];
    return box('moov',box('mvhd',z(12),u32(fps*T),u32(D),u32(65536),[1,0],z(10),MAT,z(24),u32(2)),
      box('trak',box('tkhd',u32(3),z(8),u32(1),z(4),u32(D),z(16),MAT,u32(w*65536),u32(h*65536)),
        box('mdia',box('mdhd',z(12),u32(fps*T),u32(D),u16(0x55c4),z(2)),box('hdlr',z(8),str('vide'),z(12),str('VideoHandler'),[0]),
          box('minf',box('vmhd',u32(1),z(8)),box('dinf',box('dref',z(4),u32(1),box('url ',u32(1)))),
            box('stbl',box('stsd',z(4),u32(1),box('avc1',z(6),u16(1),z(16),u16(w),u16(h),u32(72*65536),u32(72*65536),z(4),u16(1),z(32),u16(24),[255,255],box('avcC',[...avcC]),colr,box('pasp',u32(1),u32(1)))),
              box('stts',z(4),u32(1),u32(N),u32(T)),box('stss',z(4),u32(keys.length),keys.flatMap(u32)),
              box('stsc',z(4),u32(stsc.length),stsc.flatMap(([a,n])=>[...u32(a),...u32(n),...u32(1)])),
              box('stsz',z(8),u32(N),samples.flatMap(s=>u32(s.data.length))),box('stco',z(4),u32(chunks),off.flatMap(u32)))))))};
  const ftyp=box('ftyp',str('isom'),u32(512),str('isomiso2avc1mp41')),n=moov(0).length,size=samples.reduce((a,s)=>a+s.data.length,0);
  return[new Uint8Array([...ftyp,...moov(ftyp.length+n+8),...u32(size+8),...str('mdat')]),...samples.map(s=>s.data)]}
const conf=(w,h,fps,codec)=>({codec,width:w,height:h,framerate:fps,bitrate:16e6,latencyMode:'quality',avc:{format:'avc'}});
/** which encoder setting this browser takes for the size, or null */
export async function canFilm(w,h,fps){if(typeof VideoEncoder==='undefined'||typeof VideoFrame==='undefined')return null;
  for(const c of['avc1.640028','avc1.4d0028','avc1.42e028'])try{if((await VideoEncoder.isConfigSupported(conf(w,h,fps,c))).supported)return c}catch{}return null}
const breath=()=>new Promise(r=>{const c=new MessageChannel();c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)}); // not slowed down behind another tab
/** next(n) draws picture n and gives back its canvas, or null at the end */
export async function makeFilm({w,h,fps,codec,next}){const S=[];let avcC=null,color=null,bad=null;
  const e=new VideoEncoder({error:x=>{bad=x},output(c,m){const d=new Uint8Array(c.byteLength);c.copyTo(d);S.push({data:d,key:c.type==='key'});const q=m?.decoderConfig;if(q?.description){const b=q.description;avcC=b instanceof ArrayBuffer?new Uint8Array(b.slice(0)):new Uint8Array(b.buffer,b.byteOffset,b.byteLength).slice();color=q.colorSpace?.toJSON?.()||q.colorSpace}}});
  try{e.configure(conf(w,h,fps,codec));
    for(let n=0;!bad;n++){const c=next(n);if(!c)break;const f=new VideoFrame(c,{timestamp:Math.round(n*1e6/fps),duration:Math.round(1e6/fps)});e.encode(f,{keyFrame:n%(fps*2)===0});f.close();do await breath();while(e.encodeQueueSize>3&&!bad)}
    if(!bad)await e.flush()}finally{if(e.state!=='closed')e.close()}
  if(bad)throw bad;if(!S.length||!avcC)return null;return new Blob(mp4(S,{w,h,fps,avcC,color}),{type:'video/mp4'})}
