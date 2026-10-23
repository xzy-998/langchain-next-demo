import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsOptional, IsString } from "class-validator";

export class BranchWorkspaceDto {
  @ApiProperty({ description: "用户选择的本地仓库目录" }) @IsString() @IsNotEmpty() repositoryPath: string;
  @ApiProperty({ description: "目标本地分支的完整名称" }) @IsString() @IsNotEmpty() branch: string;
  @ApiProperty({ required: false, description: "历史工作区目录，仅用于恢复一致性校验" }) @IsOptional() @IsString() cwd?: string;
  @ApiProperty({ required: false, description: "用户明确创建新分支时指定的本地基线分支" }) @IsOptional() @IsString() @IsNotEmpty() createFrom?: string;
}

export class WorkspaceGitDto extends BranchWorkspaceDto {
  @ApiProperty({ description: "git 后的完整命令参数" }) @IsString() @IsNotEmpty() command: string;
}
