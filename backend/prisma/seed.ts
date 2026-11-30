import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";
const prisma=new PrismaClient();
async function main(){
 const email="demo@zenvoice.local";
 const found=await prisma.user.findUnique({where:{email}});
 if(found){ console.log("Demo workspace already seeded."); return; }
 const org=await prisma.organization.create({data:{name:"ZenVoice Demo Workspace"}});
 const user=await prisma.user.create({data:{orgId:org.id,name:"Demo Owner",email,passwordHash:await bcrypt.hash("ChangeMe123!",12),role:"owner"}});
 const delegate=(prisma as any)["invoice"];
 await delegate.createMany({data:[{"title": "INV-2026-1042", "status": "sent", "priority": "normal", "description": "$1,250 due", "metadata": {}, "orgId": "__ORG_ID__"}, {"title": "INV-2026-1041", "status": "partially_paid", "priority": "normal", "description": "$600 balance", "metadata": {}, "orgId": "__ORG_ID__"}, {"title": "INV-2026-1038", "status": "overdue", "priority": "normal", "description": "$2,400 overdue", "metadata": {}, "orgId": "__ORG_ID__"}] .map((x:any)=>({...x,orgId:org.id}))});
 const rows=await delegate.findMany({where:{orgId:org.id},select:{id:true,title:true}});
 await prisma.activity.createMany({data:rows.map((row:any)=>({orgId:org.id,recordId:row.id,actorId:user.id,action:"seed.created",details:`Demo record: ${row.title}`}))});
 console.log("Seeded ZenVoice. Login: "+email+" / ChangeMe123!");
}
main().catch((e)=>{console.error(e);process.exit(1);}).finally(()=>prisma.$disconnect());
