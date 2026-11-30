import { Module } from "@nestjs/common";
import { RecordsController } from "./records.controller";
import { RecordsService } from "./records.service";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
@Module({controllers:[RecordsController],providers:[RecordsService,JwtAuthGuard],exports:[RecordsService]})
export class RecordsModule {}
