import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { RecordsService } from "./records.service";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { CurrentUser } from "../common/current-user.decorator";
import { AuthUser } from "../common/user";
import { CreateRecordDto } from "./dto/create-record.dto";
import { UpdateRecordDto } from "./dto/update-record.dto";
import { CreateChildDto } from "./dto/create-child.dto";
import { ActionDto } from "./dto/action.dto";
import { UpdateChildDto } from "./dto/update-child.dto";
@ApiTags("workspace records")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("records")
export class RecordsController {
  constructor(private records: RecordsService) {}
  @Get() list(@CurrentUser() user:AuthUser,@Query("search") search?:string,@Query("status") status?:string,@Query("page") page?:string,@Query("limit") limit?:string){return this.records.list(user.orgId,{search,status,page:Number(page)||1,limit:Number(limit)||25});}
  @Get(":id") get(@CurrentUser() user:AuthUser,@Param("id") id:string){return this.records.get(user.orgId,id);}
  @Post() create(@CurrentUser() user:AuthUser,@Body() dto:CreateRecordDto){return this.records.create(user.orgId,user.sub,dto);}
  @Patch(":id") update(@CurrentUser() user:AuthUser,@Param("id") id:string,@Body() dto:UpdateRecordDto){return this.records.update(user.orgId,user.sub,id,dto);}
  @Delete(":id") remove(@CurrentUser() user:AuthUser,@Param("id") id:string){return this.records.remove(user.orgId,user.sub,id);}
  @Post(":id/actions") act(@CurrentUser() user:AuthUser,@Param("id") id:string,@Body() dto:ActionDto){return this.records.act(user.orgId,user.sub,id,dto.action);}
  @Get(":id/related") children(@CurrentUser() user:AuthUser,@Param("id") id:string){return this.records.children(user.orgId,id);}
  @Post(":id/related") addChild(@CurrentUser() user:AuthUser,@Param("id") id:string,@Body() dto:CreateChildDto){return this.records.addChild(user.orgId,user.sub,id,dto);}
  @Patch("related/:childId") updateChild(@CurrentUser() user:AuthUser,@Param("childId") id:string,@Body() dto:UpdateChildDto){return this.records.updateChild(user.orgId,id,dto);}
  @Delete("related/:childId") deleteChild(@CurrentUser() user:AuthUser,@Param("childId") id:string){return this.records.deleteChild(user.orgId,id);}
}
