import { Body, Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { JwtAuthGuard } from "../common/jwt-auth.guard";
import { CurrentUser } from "../common/current-user.decorator";
import { AuthUser } from "../common/user";
import { ExecuteToolDto } from "./dto/execute-tool.dto";
import { ExecuteAnalyticsDto } from "./dto/execute-analytics.dto";
import { ToolsService } from "./tools.service";

@ApiTags("domain tools")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("tools")
export class ToolsController {
  constructor(private readonly tools: ToolsService) {}

  @Get("catalog") catalog() { return this.tools.catalog(); }
  @Get("stripe/invoices/:invoiceId") stripeInvoice(@CurrentUser() user: AuthUser, @Param("invoiceId") invoiceId: string) { return this.tools.retrieveStripeInvoice(invoiceId, user.email); }
  @Post("execute") execute(@Body() dto: ExecuteToolDto) { return this.tools.execute(dto.tool, dto.input); }
  @Post("analytics/:action") analytics(@Param("action") action: string, @Body() dto: ExecuteAnalyticsDto) {
    return this.tools.executeAnalytics(action, dto.data);
  }
}
