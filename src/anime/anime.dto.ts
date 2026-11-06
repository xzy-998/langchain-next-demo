import { Type } from "class-transformer";
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { animeSizes } from "./anime.types";

export class AnimeCredentialsDto {
  @IsString() @IsNotEmpty() @MaxLength(4096)
  apiKey: string;
  @IsString() @IsNotEmpty() @MaxLength(2048)
  baseUrl: string;
  @IsString() @IsNotEmpty() @MaxLength(256)
  model: string;
}

export class AnimeContextDto {
  @IsString() @IsNotEmpty() @MaxLength(36)
  projectId: string;
  @IsString() @MaxLength(16000)
  instruction: string;
}

export class CreateAnimeDto {
  @IsString() @IsNotEmpty() @MaxLength(16000)
  prompt: string;
  @IsString() @MaxLength(1000)
  style: string;
  @IsInt() @Min(1) @Max(3600)
  frameCount: number;
  @IsInt() @Min(1) @Max(240)
  fps: number;
  @IsIn(animeSizes)
  size: string;
  @ValidateNested() @Type(() => AnimeCredentialsDto)
  planner: AnimeCredentialsDto;
  @IsOptional() @ValidateNested() @Type(() => AnimeContextDto)
  context?: AnimeContextDto;
}

export class ExportAnimeDto {
  @IsInt() @Min(1) @Max(240)
  fps: number;
}

export class RegenerateAnimeFrameDto extends AnimeCredentialsDto {
  @IsString() @IsNotEmpty() @MaxLength(16000)
  prompt: string;
}
