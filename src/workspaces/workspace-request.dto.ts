import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { IsArray, IsIn, IsNotEmpty, IsOptional, IsString, Matches } from "class-validator";
import type { WorkspaceDiffArea, WorkspaceIndexAction } from "./workspace-types";

export class BranchWorkspaceDto {
  @ApiProperty({ description: "用户选择的本地仓库目录" }) @IsString() @IsNotEmpty() repositoryPath: string;
  @ApiProperty({ description: "目标本地分支的完整名称" }) @IsString() @IsNotEmpty() branch: string;
  @ApiProperty({ required: false, description: "历史工作区目录，仅用于恢复一致性校验" }) @IsOptional() @IsString() cwd?: string;
  @ApiProperty({ required: false, description: "用户明确创建新分支时指定的本地基线分支" }) @IsOptional() @IsString() @IsNotEmpty() createFrom?: string;
}

export class WorkspaceGitDto extends BranchWorkspaceDto {
  @ApiProperty({ description: "git 后的完整命令参数" }) @IsString() @IsNotEmpty() command: string;
}

export class WorkspaceFileDto extends BranchWorkspaceDto {
  @ApiProperty({ description: "变更列表中的精确相对路径" }) @IsString() @IsNotEmpty() path: string;
  @ApiProperty({ enum: ["staged", "unstaged", "untracked"] }) @IsIn(["staged", "unstaged", "untracked"]) area: WorkspaceDiffArea;
}

export class WorkspaceIndexDto extends BranchWorkspaceDto {
  @ApiProperty({ description: "用户选中的文件相对路径" }) @IsString() @IsNotEmpty() path: string;
  @ApiProperty({ enum: ["stage", "unstage"] }) @IsIn(["stage", "unstage"]) action: WorkspaceIndexAction;
}

export class WorkspaceRollbackDto {
  @ApiProperty({ description: "回合开始采集的 git 补丁（diff HEAD --binary 切片）" }) @IsString() patch: string;
  @ApiPropertyOptional({ description: "本回合新建文件相对路径列表，回滚时删除" }) @IsOptional() @IsArray() @IsString({ each: true }) newFiles?: string[];
}

export class WorkspaceComparisonDto extends BranchWorkspaceDto {
  @ApiProperty({ description: "明确选择的本地基线分支" }) @IsString() @IsNotEmpty() baseBranch: string;
}

export class WorkspaceComparisonFileDto extends WorkspaceComparisonDto {
  @ApiProperty({ description: "对比文件列表中的精确路径" }) @IsString() @IsNotEmpty() path: string;
  @ApiProperty({ description: "当前摘要返回的基线分支提交" }) @IsString() @Matches(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/) baseRevision: string;
  @ApiProperty({ description: "当前摘要返回的任务分支提交" }) @IsString() @Matches(/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/) headRevision: string;
}
