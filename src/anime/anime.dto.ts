import { Type } from "class-transformer";
import { ArrayMaxSize, ArrayNotEmpty, ArrayUnique, IsArray, IsBoolean, IsDefined, IsIn, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Length, Max, MaxLength, Min, ValidateNested } from "class-validator";
import { animeEnhancePresets, animeFrameRenderers, animeImageApis, animePlannerApis, animeSizes, animeTaskPriorities, animeVideoFormats, animeVideoPresets, type AnimeEnhancePreset, type AnimeFrameRenderer, type AnimeImageApi, type AnimePlannerApi, type AnimeTaskPriority, type AnimeVideoFormat, type AnimeVideoPreset } from "./anime.types";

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

// 局部增强区域使用 0–1 归一化坐标，服务层还会校验矩形不越界。
export class AnimeEnhanceRegionDto {
  @IsNumber() @Min(0) @Max(1)
  x: number;
  @IsNumber() @Min(0) @Max(1)
  y: number;
  @IsNumber() @Min(0.0001) @Max(1)
  width: number;
  @IsNumber() @Min(0.0001) @Max(1)
  height: number;
}

// 图像增强配置：本地预设始终可用，teacher 开启时才调用图片模型重绘。
export class AnimeEnhanceDto {
  @IsOptional() @IsBoolean()
  enabled?: boolean;
  @IsOptional() @IsIn(animeEnhancePresets)
  preset?: AnimeEnhancePreset;
  @IsOptional() @IsInt() @Min(0) @Max(100)
  strength?: number;
  @IsOptional() @IsBoolean()
  teacher?: boolean;
  @IsOptional() @IsInt() @Min(1) @Max(8)
  teacherRounds?: number;
  @IsOptional() @IsInt() @Min(0) @Max(100)
  targetScore?: number;
  @IsOptional() @IsString() @MaxLength(80)
  profile?: string;
  @IsOptional() @IsString() @MaxLength(2000)
  teacherPrompt?: string;
  @IsOptional() @ValidateNested() @Type(() => AnimeEnhanceRegionDto)
  region?: AnimeEnhanceRegionDto;
}

// 手动增强已有原画：可选帧号与增强配置；使用教师模型时附带当前模型连接。
export class EnhanceAnimeFramesDto {
  @IsOptional() @IsArray() @ArrayMaxSize(3600) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices?: number[];
  @IsOptional() @ValidateNested() @Type(() => AnimeEnhanceDto)
  enhance?: AnimeEnhanceDto;
  @IsOptional() @ValidateNested() @Type(() => AnimePlannerDto)
  planner?: AnimePlannerDto;
}

// 开发环境自动训练：输入模型地址、密钥与模型名，从已有原画生成训练数据并写入内置配置。
export class DevTrainAnimeEnhanceDto {
  @IsString() @IsNotEmpty() @MaxLength(2048)
  baseUrl: string;
  @IsString() @IsNotEmpty() @MaxLength(4096)
  apiKey: string;
  @IsString() @IsNotEmpty() @MaxLength(256)
  model: string;
  @IsOptional() @IsString() @MaxLength(36)
  projectId?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(16) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices?: number[];
  @IsOptional() @IsInt() @Min(1) @Max(16)
  samples?: number;
  @IsOptional() @IsString() @MaxLength(2000)
  prompt?: string;
  @IsOptional() @IsString() @MaxLength(60)
  profileId?: string;
  @IsOptional() @IsString() @MaxLength(60)
  label?: string;
}

// 教师模型训练：选择已有原画帧、训练提示词与模型连接。
export class TrainAnimeEnhanceDto extends AnimePlannerDto {
  @IsOptional() @IsArray() @ArrayMaxSize(32) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices?: number[];
  @IsOptional() @IsString() @MaxLength(2000)
  prompt?: string;
  @IsOptional() @IsString() @MaxLength(60)
  name?: string;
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

// 每套模型连接配置独立保存名称与文字模型连接，可随时切换。
export class AnimeConnectionProfileDto {
  @IsString() @IsNotEmpty() @MaxLength(64)
  id: string;
  @IsString() @IsNotEmpty() @MaxLength(60)
  name: string;
  @ValidateNested() @Type(() => AnimeSettingsPlannerDto)
  planner: AnimeSettingsPlannerDto;
}

export class AnimeSettingsDto {
  @IsOptional() @ValidateNested() @Type(() => AnimeSettingsPlannerDto)
  planner?: AnimeSettingsPlannerDto;
  @IsOptional() @ValidateNested() @Type(() => AnimeSettingsCredentialsDto)
  image?: AnimeSettingsCredentialsDto;
  @IsOptional() @IsArray() @ArrayMaxSize(20) @ValidateNested({ each: true }) @Type(() => AnimeConnectionProfileDto)
  profiles?: AnimeConnectionProfileDto[];
  @IsOptional() @IsString() @MaxLength(64)
  activeProfileId?: string;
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
  @IsOptional() @ValidateNested() @Type(() => AnimeEnhanceDto)
  enhance?: AnimeEnhanceDto;
  @IsOptional() @ValidateNested() @Type(() => AnimeContextDto)
  context?: AnimeContextDto;
  @IsOptional() @IsString() @MaxLength(100)
  series?: string;
  @IsOptional() @IsInt() @Min(1) @Max(9999)
  episode?: number;
  @IsOptional() @IsString() @MaxLength(20000)
  script?: string;
  @IsOptional() @IsString() @MaxLength(64)
  templateId?: string;
}

// 导出默认 H.264/AAC 的 MP4，也支持 VP9/Opus 的 WebM 与可调画质。
export class ExportAnimeDto {
  @IsInt() @Min(1) @Max(240)
  fps: number;
  @IsOptional() @IsIn(animeVideoFormats)
  format?: AnimeVideoFormat;
  @IsOptional() @IsInt() @Min(14) @Max(30)
  crf?: number;
  @IsOptional() @IsIn(animeVideoPresets)
  preset?: AnimeVideoPreset;
}

// 制作记录只允许修改标题和标签，其他字段由生成流程维护。
export class UpdateAnimeProjectDto {
  @IsOptional() @IsString() @MaxLength(100)
  title?: string;
  @IsOptional() @IsArray() @ArrayMaxSize(12) @IsString({ each: true }) @MaxLength(20, { each: true })
  tags?: string[];
  @IsOptional() @IsString() @MaxLength(100)
  series?: string;
  @IsOptional() @IsInt() @Min(1) @Max(9999)
  episode?: number;
  @IsOptional() @IsString() @MaxLength(20000)
  script?: string;
  @IsOptional() @IsString() @MaxLength(64)
  templateId?: string;
}

// 故事模板保存画面描述、画风与默认画幅参数，便于重复制作系列内容。
export class SaveAnimeTemplateDto {
  @IsString() @IsNotEmpty() @MaxLength(60)
  name: string;
  @IsOptional() @IsString() @MaxLength(500)
  description?: string;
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
  @IsOptional() @IsString() @MaxLength(20000)
  script?: string;
}

// 任务中心全局配置：并发槽位、单帧估算单价与跨任务帧数上限。
export class TaskCenterConfigDto {
  @IsOptional() @IsInt() @Min(1) @Max(8)
  concurrency?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(10000)
  pricePerFrame?: number;
  @IsOptional() @IsString() @Length(1, 8)
  currency?: string;
  @IsOptional() @IsInt() @Min(1) @Max(3600)
  maxPendingFrames?: number;
}

// 单个任务调度设置：空值表示恢复默认优先级或清除预算限制。
export class UpdateAnimeTaskDto {
  @IsOptional() @IsIn(animeTaskPriorities)
  priority?: AnimeTaskPriority | null;
  @IsOptional() @IsBoolean()
  autoResume?: boolean;
  @IsOptional() @IsInt() @Min(1) @Max(3600)
  budgetLimit?: number | null;
}

// 批量删除接收明确的片段编号列表，逐个校验引用关系。
export class BatchDeleteAnimeDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(100) @ArrayUnique() @IsString({ each: true }) @MaxLength(36, { each: true })
  ids: string[];
}

// 恢复历史原画版本只接受非负整数版本号。
export class RestoreAnimeFrameDto {
  @IsInt() @Min(0) @Max(1000000)
  revision: number;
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

// 本地扩散采样参数：服务端会进一步校验尺寸、步数与种子范围。
export class AnimeLocalDiffusionDto {
  @IsOptional() @IsInt() @Min(1) @Max(80)
  steps?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(20)
  cfg?: number;
  @IsOptional() @IsString() @MaxLength(2000)
  negativePrompt?: string;
  @IsOptional() @IsInt() @Min(0) @Max(2147483647)
  seed?: number;
  @IsOptional() @IsBoolean()
  upscale?: boolean;
  @IsOptional() @IsNumber() @Min(0) @Max(1)
  upscaleBlend?: number;
  @IsOptional() @IsBoolean()
  continueFromPrevious?: boolean;
  @IsOptional() @IsNumber() @Min(0.05) @Max(1)
  strength?: number;
}

// 本地扩散片段不接收云端模型连接，仅需要画面描述、画幅与采样配置。
export class CreateLocalAnimeDto {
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
  @IsOptional() @ValidateNested() @Type(() => AnimeLocalDiffusionDto)
  localDiffusion?: AnimeLocalDiffusionDto;
  @IsOptional() @ValidateNested() @Type(() => AnimeEnhanceDto)
  enhance?: AnimeEnhanceDto;
  @IsOptional() @IsString() @MaxLength(100)
  series?: string;
  @IsOptional() @IsInt() @Min(1) @Max(9999)
  episode?: number;
  @IsOptional() @IsString() @MaxLength(20000)
  script?: string;
  @IsOptional() @IsString() @MaxLength(64)
  templateId?: string;
}

// 本地重绘可调整提示词、采样参数与帧间重绘强度，不接收模型密钥。
export class LocalRegenerateAnimeDto {
  @IsOptional() @IsArray() @ArrayMaxSize(3600) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices?: number[];
  @IsOptional() @IsString() @MaxLength(16000)
  prompt?: string;
  @IsOptional() @IsInt() @Min(0) @Max(2147483647)
  seed?: number;
  @IsOptional() @IsInt() @Min(1) @Max(80)
  steps?: number;
  @IsOptional() @IsNumber() @Min(1) @Max(20)
  cfg?: number;
  @IsOptional() @IsString() @MaxLength(2000)
  negativePrompt?: string;
  @IsOptional() @IsNumber() @Min(0.05) @Max(1)
  strength?: number;
  @IsOptional() @IsBoolean()
  continueFromPrevious?: boolean;
}

// 本机语音合成接收纯文本、可选音色、语速与素材名称。
export class SynthesizeSpeechDto {
  @IsString() @IsNotEmpty() @MaxLength(1000)
  text: string;
  @IsOptional() @IsString() @MaxLength(100)
  name?: string;
  @IsOptional() @IsString() @MaxLength(100)
  voice?: string;
  @IsOptional() @IsInt() @Min(-10) @Max(10)
  rate?: number;
}

// 批量重绘接收已选帧号和一条共同调整要求。
export class RegenerateAnimeBatchDto extends RegenerateAnimeFrameDto {
  @IsArray() @ArrayNotEmpty() @ArrayMaxSize(3600) @ArrayUnique() @IsInt({ each: true }) @Min(1, { each: true })
  indices: number[];
}
