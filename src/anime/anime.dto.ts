import { Type } from "class-transformer";
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { animeFrameRenderers, animeImageApis, animePlannerApis, animeSizes, type AnimeFrameRenderer, type AnimeImageApi, type AnimePlannerApi } from "./anime.types";

export class AnimeCredentialsDto {
  @IsString() @IsNotEmpty() @MaxLength(4096)
  apiKey: string;
  @IsString() @IsNotEmpty() @MaxLength(2048)
  baseUrl: string;
  @IsString() @IsNotEmpty() @MaxLength(256)
  model: string;
  @IsOptional() @IsIn(animeImageApis)
  imageApi?: AnimeImageApi;
}

export class CheckAnimeImageModelDto extends AnimeCredentialsDto {
  @IsIn(animeSizes)
  size: string;
  @IsOptional() @IsBoolean()
  imageVerified?: boolean;
}

export class AnimePlannerDto extends AnimeCredentialsDto {
  @IsOptional() @IsIn(animePlannerApis)
  plannerApi?: AnimePlannerApi;
}

// 剧情联想只接收当前正文和已配置的文字模型连接。
export class ContinueAnimeStoryDto {
  @IsString() @IsNotEmpty() @MaxLength(16000)
  prompt: string;
  @IsDefined() @ValidateNested() @Type(() => AnimePlannerDto)
  planner: AnimePlannerDto;
}

export class GenerateAnimeDto extends AnimePlannerDto {
  @IsOptional() @IsIn(animeFrameRenderers)
  frameRenderer?: AnimeFrameRenderer;
}

export class AnimeSettingsCredentialsDto {
  @IsOptional() @IsString() @MaxLength(2048)
  baseUrl?: string;
  @IsOptional() @IsString() @MaxLength(4096)
  apiKey?: string;
  @IsOptional() @IsString() @MaxLength(256)
  model?: string;
  @IsOptional() @IsIn(animeImageApis)
  imageApi?: AnimeImageApi;
}

export class AnimeSettingsPlannerDto extends AnimeSettingsCredentialsDto {
  @IsOptional() @IsIn(animePlannerApis)
  plannerApi?: AnimePlannerApi;
  @IsOptional() @IsBoolean()
  imageVerified?: boolean;
  @IsOptional() @IsBoolean()
  textVerified?: boolean;
}

export class AnimeSettingsDto {
  @IsOptional() @ValidateNested() @Type(() => AnimeSettingsPlannerDto)
  planner?: AnimeSettingsPlannerDto;
  @IsOptional() @ValidateNested() @Type(() => AnimeSettingsCredentialsDto)
  image?: AnimeSettingsCredentialsDto;
}

export class AnimeModelsDto {
  @IsString() @IsNotEmpty() @MaxLength(2048)
  baseUrl: string;
  // 本地服务可省略 Key；云端 OpenAI 兼容接口通常必填。
  @IsOptional() @IsString() @MaxLength(4096)
  apiKey?: string;
  @IsOptional() @IsIn(animeImageApis)
  imageApi?: AnimeImageApi;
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
  @ValidateNested() @Type(() => AnimePlannerDto)
  planner: AnimePlannerDto;
  @IsOptional() @IsIn([true])
  directHtml?: true;
  @IsOptional() @IsIn(animeFrameRenderers)
  frameRenderer?: AnimeFrameRenderer;
  @IsOptional() @ValidateNested() @Type(() => AnimeContextDto)
  context?: AnimeContextDto;
}

export class ExportAnimeDto {
  @IsInt() @Min(1) @Max(240)
  fps: number;
}

// GIF 延迟以厘秒量化，实用帧率上限 50；缩放按百分比缩小输出画面。
export class ExportGifDto {
  @IsInt() @Min(1) @Max(50)
  fps: number;
  @IsInt() @Min(10) @Max(100)
  scale: number;
}

export class RegenerateAnimeFrameDto extends AnimePlannerDto {
  @IsString() @IsNotEmpty() @MaxLength(16000)
  prompt: string;
}

// 批量重绘接收已选帧号和一条共同调整要求。
export class RegenerateAnimeBatchDto extends RegenerateAnimeFrameDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(3600) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices: number[];
}
