import { Type } from "class-transformer";
import { ArrayMaxSize, ArrayNotEmpty, IsArray, IsBoolean, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, Min, ValidateNested } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";
import type { PermissionMode } from "../harness/types";
import type { RoleKind, WorkflowTool, WorkflowMode, WorkflowTask } from "./workflow-types";
import { BranchWorkspaceDto } from "../workspaces/workspace-request.dto";

class WorkflowModelDto {
  @ApiProperty() @IsString() @IsNotEmpty() id: string;
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty() @IsString() @IsNotEmpty() baseUrl: string;
  @ApiProperty() @IsString() @IsNotEmpty() model: string;
  @ApiProperty({ description: "仅用于本次请求，不进入运行记录", writeOnly: true })
  @IsString() @IsNotEmpty() apiKey: string;
}

class WorkflowRoleDto {
  @ApiProperty() @IsString() @IsNotEmpty() id: string;
  @ApiProperty() @IsString() @IsNotEmpty() name: string;
  @ApiProperty({ enum: ["general", "document", "execute", "test"] }) @IsIn(["general", "document", "execute", "test"]) kind: RoleKind;
  @ApiProperty() @IsString() @IsNotEmpty() modelId: string;
  @ApiProperty() @IsString() @IsNotEmpty() instructions: string;
  @ApiProperty({ type: [String], description: "当前角色允许调用的工具" })
  @IsArray() @IsIn(["read_file", "list_files", "git_diff", "git_command", "write_file", "run_command"], { each: true }) tools: WorkflowTool[];
}

class WorkflowHistoryDto {
  @ApiProperty() @IsString() @IsNotEmpty() roleName: string;
  @ApiProperty() @IsString() text: string;
}

class WorkflowTestReportDto {
  @ApiProperty() @IsBoolean() passed: boolean;
  @ApiProperty() @IsString() summary: string;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) issues: string[];
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) testCommands: string[];
}

class WorkflowTaskDto {
  @ApiProperty() @IsString() @Matches(/^[\w-]{1,64}$/) id: string;
  @ApiProperty() @IsString() @IsNotEmpty() title: string;
  @ApiProperty() @IsString() @IsNotEmpty() description: string;
  @ApiProperty() @IsString() @IsNotEmpty() assigneeId: string;
  @ApiProperty({ type: [String] }) @IsArray() @IsString({ each: true }) dependsOn: string[];
  @ApiProperty({ enum: ["pending", "running", "waiting", "completed", "failed", "interrupted"] }) @IsIn(["pending", "running", "waiting", "completed", "failed", "interrupted"]) status: WorkflowTask["status"];
  @ApiProperty({ required: false }) @IsOptional() @IsString() result?: string;
  @ApiProperty({ type: WorkflowTestReportDto, required: false }) @IsOptional() @ValidateNested() @Type(() => WorkflowTestReportDto) lastReport?: WorkflowTestReportDto;
}

export class WorkflowRequestDto {
  @ApiProperty() @IsString() @IsNotEmpty() runId: string;
  @ApiProperty({ description: "本次协作的完整目标" }) @IsString() @IsNotEmpty() goal: string;
  @ApiProperty({ type: [WorkflowModelDto] }) @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => WorkflowModelDto) models: WorkflowModelDto[];
  @ApiProperty({ type: [WorkflowRoleDto] }) @IsArray() @ArrayNotEmpty() @ValidateNested({ each: true }) @Type(() => WorkflowRoleDto) roles: WorkflowRoleDto[];
  @ApiProperty({ type: [String], description: "顺序模式为步骤；自由协作为参与者，第一位是首次负责人" })
  @IsArray() @ArrayNotEmpty() @IsString({ each: true }) steps: string[];
  @ApiProperty({ minimum: 0, maximum: 5, default: 2 }) @IsInt() @Min(0) @Max(5) maxRepairRounds: number;
  @ApiProperty({ enum: ["request", "autoEdits", "automatic", "full"] }) @IsIn(["request", "autoEdits", "automatic", "full"]) permission: PermissionMode;
  @ApiProperty({ enum: ["sequence", "dynamic", "coordinated"], required: false }) @IsOptional() @IsIn(["sequence", "dynamic", "coordinated"]) mode?: WorkflowMode;
  @ApiProperty({ minimum: 1, maximum: 30, required: false }) @IsOptional() @IsInt() @Min(1) @Max(30) maxTurns?: number;
  @ApiProperty({ type: [WorkflowHistoryDto], required: false }) @IsOptional() @IsArray() @ArrayMaxSize(60) @ValidateNested({ each: true }) @Type(() => WorkflowHistoryDto) history?: WorkflowHistoryDto[];
  @ApiProperty({ type: BranchWorkspaceDto, required: false }) @IsOptional() @ValidateNested() @Type(() => BranchWorkspaceDto) workspace?: BranchWorkspaceDto;
  @ApiProperty({ type: [WorkflowTaskDto], required: false }) @IsOptional() @IsArray() @ArrayMaxSize(64) @ValidateNested({ each: true }) @Type(() => WorkflowTaskDto) tasks?: WorkflowTaskDto[];
  @ApiProperty({ enum: ["resume", "extend"], required: false }) @IsOptional() @IsIn(["resume", "extend"]) taskContinuation?: "resume" | "extend";
}
