import { Module } from "@nestjs/common";
import { ToolsController } from "./tools.controller";
import { ToolsService } from "./tools.service";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
@Module({controllers:[ToolsController],providers:[ToolsService,JwtAuthGuard]}) export class ToolsModule {}
