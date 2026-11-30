import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { CurrentUser } from "../common/current-user.decorator";
import { AuthUser } from "../common/user";
import { RecordsService } from "../records/records.service";
@ApiTags("dashboard") @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller("dashboard")
export class DashboardController { constructor(private records:RecordsService){} @Get("summary") summary(@CurrentUser() user:AuthUser){return this.records.dashboard(user.orgId);} }
