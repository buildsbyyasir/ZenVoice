import { IsObject, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
export class CreateChildDto {
  @IsString() @MinLength(2) @MaxLength(180) title!: string;
  @IsString() @MinLength(2) @MaxLength(60) kind!: string;
  @IsOptional() @IsString() @MaxLength(40) status?: string;
  @IsOptional() @IsString() @MaxLength(5000) description?: string;
  @IsOptional() @IsObject() metadata?: Record<string, unknown>;
}
