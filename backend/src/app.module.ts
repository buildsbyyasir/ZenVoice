import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { RecordsModule } from "./records/records.module";
import { DashboardModule } from "./dashboard/dashboard.module";
import { HealthController } from "./health.controller";
import { ToolsModule } from "./tools/tools.module";
@Module({imports:[PrismaModule,AuthModule,RecordsModule,DashboardModule,ToolsModule],controllers:[HealthController]}) export class AppModule {}
