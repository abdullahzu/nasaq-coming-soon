type QueryValue=string|string[]|undefined
type AsmaaQuery={name?:QueryValue;topic?:QueryValue;lang?:QueryValue}
const single=(value:QueryValue)=>typeof value==='string'?value:undefined
function readingAnchor(query:AsmaaQuery){
  const topic=single(query.topic)?.match(/^([1-5])-([1-9]|1[0-3])$/)
  if(topic){
    const chapter=Number(topic[1]),index=Number(topic[2])
    if(index<=(chapter===5?13:4))return 'topic-'+chapter+'-'+String(index).padStart(2,'0')
  }
  const name=single(query.name)
  if(name&&/^(?:[1-9]|[1-9][0-9])$/.test(name)&&Number(name)<=99)return 'name-'+name.padStart(2,'0')
  return ''
}
export default async function Asmaa({searchParams}:{searchParams:Promise<AsmaaQuery>}){
  const params=await searchParams
  const anchor=readingAnchor(params)
  const lang=single(params.lang)==='en'?'?lang=en':''
  const url='/Asmaa/experience.html'+lang+(anchor?'#'+anchor:'')
  return <main aria-label="أسماء الله الحسنى" style={{position:'fixed',inset:0,overflow:'hidden'}}>
    <iframe title="أسماء الله الحسنى: تجربة القراءة والتصفح" src={url} style={{width:'100%',height:'100%',border:0}}/>
    <a href="/Asmaa/sources" style={{position:'absolute',left:12,bottom:12,padding:'9px 14px',borderRadius:22,background:'#fffefa',color:'#315c4a',boxShadow:'0 4px 18px #243d3027',font:'600 12px Tahoma,Arial',textDecoration:'none'}}>المصادر والمنهج ↗</a>
  </main>
}
