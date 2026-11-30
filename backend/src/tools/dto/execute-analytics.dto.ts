import { IsObject } from "class-validator";
export class ExecuteAnalyticsDto {
  @IsObject() data!: Record<string, unknown>;
}
