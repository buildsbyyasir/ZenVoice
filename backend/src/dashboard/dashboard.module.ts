import { Module } from "@nestjs/common";
import { DashboardController } from "./dashboard.controller";
import { RecordsModule } from "../records/records.module";
@Module({imports:[RecordsModule],controllers:[DashboardController]}) export class DashboardModule {}
