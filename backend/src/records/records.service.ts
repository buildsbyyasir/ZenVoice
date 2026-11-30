import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { project } from "./project.config";
import { resolveAction } from "./workflow";
import { CreateRecordDto } from "./dto/create-record.dto";
import { UpdateRecordDto } from "./dto/update-record.dto";
import { CreateChildDto } from "./dto/create-child.dto";
type Delegate = { findMany(args: any): Promise<any[]>; findFirst(args: any): Promise<any|null>; count(args: any): Promise<number>; create(args: any): Promise<any>; updateMany(args: any): Promise<any>; deleteMany(args: any): Promise<any>; };
@Injectable()
export class RecordsService {
  private records: Delegate;
  constructor(private prisma: PrismaService) { this.records = (this.prisma as any)[project.delegate] as Delegate; }
  async list(orgId: string, query: {search?:string;status?:string;page?:number;limit?:number} = {}) {
    const page = Math.max(1, Number(query.page)||1); const limit = Math.min(100, Math.max(1, Number(query.limit)||25));
    const where: any = { orgId };
    if (query.status) where.status = query.status;
    if (query.search) where.OR = [{title:{contains:query.search}},{description:{contains:query.search}}];
    const [items,total] = await Promise.all([this.records.findMany({where,skip:(page-1)*limit,take:limit,orderBy:{updatedAt:"desc"}}),this.records.count({where})]);
    return {items,total,page,limit,pages:Math.max(1,Math.ceil(total/limit))};
  }
  async get(orgId: string, id: string) { const row = await this.records.findFirst({where:{id,orgId}}); if(!row) throw new NotFoundException("Record not found."); return row; }
  async create(orgId: string, actorId: string, dto: CreateRecordDto) {
    this.assertStatus(dto.status ?? project.defaultStatus);
    const row = await this.records.create({data:{orgId,title:dto.title,status:dto.status??project.defaultStatus,priority:dto.priority??"normal",description:dto.description,metadata:dto.metadata??{}}});
    await this.log(orgId, actorId, row.id, "record.created", `Created ${project.entity.toLowerCase()}: ${row.title}`);
    return row;
  }
  async update(orgId: string, actorId: string, id: string, dto: UpdateRecordDto) {
    await this.get(orgId,id); if(dto.status) this.assertStatus(dto.status);
    await this.records.updateMany({where:{id,orgId},data:dto});
    const row = await this.get(orgId,id); await this.log(orgId,actorId,id,"record.updated",`Updated ${row.title}`); return row;
  }
  async remove(orgId: string, actorId: string, id: string) { const row=await this.get(orgId,id); await this.log(orgId,actorId,id,"record.deleted",`Deleted ${row.title}`); await this.records.deleteMany({where:{id,orgId}}); return {success:true}; }
  async act(orgId: string, actorId: string, id: string, action: string) {
    await this.get(orgId,id); let next: string; try { next=resolveAction(action); } catch { throw new BadRequestException("This action is not available for this workflow."); }
    this.assertStatus(next); await this.records.updateMany({where:{id,orgId},data:{status:next}});
    await this.log(orgId,actorId,id,`workflow.${action}`,`Status changed to ${next}`); return this.get(orgId,id);
  }
  async children(orgId: string, parentId: string) { await this.get(orgId,parentId); return this.prisma.childRecord.findMany({where:{orgId,parentId},orderBy:{createdAt:"desc"}}); }
  async addChild(orgId: string, actorId: string, parentId: string, dto: CreateChildDto) {
    await this.get(orgId,parentId); if(!project.children.some(x=>x.toLowerCase()===dto.kind.toLowerCase())) throw new BadRequestException("Unknown related item type.");
    const child=await this.prisma.childRecord.create({data:{orgId,parentId,kind:dto.kind,title:dto.title,status:dto.status??"open",description:dto.description,metadata:dto.metadata??{}}});
    await this.log(orgId,actorId,parentId,"related.created",`Added ${dto.kind}: ${dto.title}`); return child;
  }
  async updateChild(orgId: string, id: string, data: any) { const current=await this.prisma.childRecord.findFirst({where:{id,orgId}}); if(!current) throw new NotFoundException("Related item not found."); if(data.kind && !project.children.some(x=>x.toLowerCase()===data.kind.toLowerCase())) throw new BadRequestException("Unknown related item type."); return this.prisma.childRecord.update({where:{id},data}); }
  async deleteChild(orgId: string, id: string) { const current=await this.prisma.childRecord.findFirst({where:{id,orgId}}); if(!current) throw new NotFoundException("Related item not found."); await this.prisma.childRecord.delete({where:{id}}); return {success:true}; }
  async dashboard(orgId: string) {
    const [total,rows,activities] = await Promise.all([this.records.count({where:{orgId}}),this.records.findMany({where:{orgId},select:{id:true,title:true,status:true,priority:true,updatedAt:true},take:500,orderBy:{updatedAt:"desc"}}),this.prisma.activity.findMany({where:{orgId},orderBy:{createdAt:"desc"},take:8})]);
    const byStatus:Record<string,number>={}; for(const row of rows) byStatus[row.status]=(byStatus[row.status]??0)+1;
    const active=rows.filter(x=>!project.statuses.slice(-2).includes(x.status)).length;
    return {total,active,byStatus,recent:rows.slice(0,6),activities};
  }
  private assertStatus(status: string) { if(!(project.statuses as readonly string[]).includes(status)) throw new BadRequestException(`Status must be one of: ${project.statuses.join(", ")}`); }
  private async log(orgId:string,actorId:string,recordId:string,action:string,details:string) { await this.prisma.activity.create({data:{orgId,actorId,recordId,action,details}}); }
}
