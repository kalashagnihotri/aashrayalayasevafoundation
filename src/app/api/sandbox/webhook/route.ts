import {webhook} from '@/finance/service'
export async function POST(req:Request){
 if(process.env.LOCAL_DEMO!=='true')return new Response(null,{status:404})
 const body=await req.text()
 if(body.length>4000)return new Response(null,{status:413})
 try{await webhook(body,req.headers.get('x-demo-signature')??'');return Response.json({accepted:true})}
 catch{return Response.json({accepted:false},{status:400})}
}
