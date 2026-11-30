import { IsObject, IsString, MaxLength, MinLength } from "class-validator";
export class ExecuteToolDto { @IsString() @MinLength(2) @MaxLength(80) tool!: string; @IsObject() input!: Record<string, unknown>; }
