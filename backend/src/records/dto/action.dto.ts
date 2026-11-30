import { IsString, MinLength, MaxLength } from "class-validator";
export class ActionDto { @IsString() @MinLength(2) @MaxLength(60) action!: string; }
