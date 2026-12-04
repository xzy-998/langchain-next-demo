param([Parameter(Mandatory = $true)][string]$Request)

$ErrorActionPreference = 'Stop'

# 错误输出统一按 UTF-8 编码写入管道；中文系统默认 GBK 会让任务日志里的失败原因变成乱码。
try { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false) } catch {}

# 每次后台任务独立持有一个 Job；先登记当前宿主，再创建命令，消除登记前派生的窗口。
Add-Type -TypeDefinition @'
using System;
using System.ComponentModel;
using System.Runtime.InteropServices;
using System.Text;

public static class ManagerTaskJob {
    // 句柄不继承也不提前关闭，宿主退出时由系统关闭并终止整组进程。
    private static IntPtr job;

    // 以下结构严格对应 Win32 Job API 的内存布局，不设置业务无关的资源限制。
    [StructLayout(LayoutKind.Sequential)]
    private struct BasicLimits {
        public long PerProcessUserTimeLimit, PerJobUserTimeLimit;
        public uint LimitFlags;
        public UIntPtr MinimumWorkingSetSize, MaximumWorkingSetSize;
        public uint ActiveProcessLimit;
        public UIntPtr Affinity;
        public uint PriorityClass, SchedulingClass;
    }
    [StructLayout(LayoutKind.Sequential)]
    private struct IoCounters {
        public ulong ReadOperationCount, WriteOperationCount, OtherOperationCount;
        public ulong ReadTransferCount, WriteTransferCount, OtherTransferCount;
    }
    [StructLayout(LayoutKind.Sequential)]
    private struct ExtendedLimits {
        public BasicLimits BasicLimitInformation;
        public IoCounters IoInfo;
        public UIntPtr ProcessMemoryLimit, JobMemoryLimit, PeakProcessMemoryUsed, PeakJobMemoryUsed;
    }
    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct StartupInfo {
        public uint cb;
        public string reserved, desktop, title;
        public uint x, y, xSize, ySize, xCountChars, yCountChars, fillAttribute, flags;
        public ushort showWindow, reservedSize;
        public IntPtr reservedPointer, standardInput, standardOutput, standardError;
    }
    [StructLayout(LayoutKind.Sequential)]
    private struct ProcessInfo {
        public IntPtr process, thread;
        public uint processId, threadId;
    }

    // 创建无名称、不可被子进程继承的任务组句柄。
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern IntPtr CreateJobObject(IntPtr attributes, string name);
    // 仅启用最后句柄关闭时终止组成员，不允许后代脱离任务组。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetInformationJobObject(IntPtr job, int informationClass, ref ExtendedLimits information, uint size);
    // 将当前宿主加入任务组，随后派生的命令和后代自动归属同组。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool AssignProcessToJobObject(IntPtr job, IntPtr process);
    // 取得当前宿主的伪句柄，不按 PID 查找或结束其他进程。
    [DllImport("kernel32.dll")]
    private static extern IntPtr GetCurrentProcess();
    // 标准句柄直接接到 Node 管道，避免 PowerShell 宿主吞掉命令输出。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern IntPtr GetStdHandle(int kind);
    // 只为本次命令传递三个标准句柄，Job 句柄保持不可继承。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetHandleInformation(IntPtr handle, uint mask, uint flags);
    // 当前宿主已入组，CreateProcess 创建的命令在开始执行前即继承任务组。
    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CreateProcess(string executable, StringBuilder commandLine, IntPtr processAttributes, IntPtr threadAttributes, bool inheritHandles, uint flags, IntPtr environment, string cwd, ref StartupInfo startup, out ProcessInfo process);
    // 等待主命令真实退出，保留原命令的退出结果。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern uint WaitForSingleObject(IntPtr handle, uint milliseconds);
    // 获取原命令退出码，不把宿主成功启动当作任务成功。
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetExitCodeProcess(IntPtr process, out uint code);
    // 及时释放命令进程和初始线程句柄；Job 仍由宿主生命周期持有。
    [DllImport("kernel32.dll")]
    private static extern bool CloseHandle(IntPtr handle);

    // 任一系统调用失败便中止启动，不降级到有枚举竞态的 taskkill。
    public static void initialize() {
        job = CreateJobObject(IntPtr.Zero, null);
        if (job == IntPtr.Zero) throw new Win32Exception(Marshal.GetLastWin32Error(), "无法创建 Windows 任务组");
        var limits = new ExtendedLimits();
        limits.BasicLimitInformation.LimitFlags = 0x2000; // JOB_OBJECT_LIMIT_KILL_ON_JOB_CLOSE
        if (!SetInformationJobObject(job, 9, ref limits, (uint)Marshal.SizeOf(limits)))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "无法设置 Windows 任务组");
        if (!AssignProcessToJobObject(job, GetCurrentProcess()))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "无法登记 Windows 任务组");
    }

    // 使用原始标准句柄启动并等待命令，不经过 PowerShell 文本流，保留日志字节和参数。
    public static int run(string executable, string arguments, string cwd) {
        var startup = new StartupInfo();
        startup.cb = (uint)Marshal.SizeOf(startup);
        startup.flags = 0x100; // STARTF_USESTDHANDLES
        startup.standardInput = GetStdHandle(-10);
        startup.standardOutput = GetStdHandle(-11);
        startup.standardError = GetStdHandle(-12);
        foreach (var handle in new[] { startup.standardInput, startup.standardOutput, startup.standardError }) {
            if (handle != IntPtr.Zero && handle != new IntPtr(-1) && !SetHandleInformation(handle, 1, 1))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "无法传递任务标准句柄");
        }
        ProcessInfo process;
        var commandLine = new StringBuilder("\"" + executable + "\" " + arguments);
        // 可执行文件作为首个完整参数交给系统解析，保留 node/docker 等 PATH 命令的行为。
        if (!CreateProcess(null, commandLine, IntPtr.Zero, IntPtr.Zero, true, 0x08000000, IntPtr.Zero, cwd, ref startup, out process))
            throw new Win32Exception(Marshal.GetLastWin32Error(), "无法启动任务命令");
        CloseHandle(process.thread);
        try {
            if (WaitForSingleObject(process.process, 0xffffffff) != 0)
                throw new Win32Exception(Marshal.GetLastWin32Error(), "等待任务退出失败");
            uint code;
            if (!GetExitCodeProcess(process.process, out code))
                throw new Win32Exception(Marshal.GetLastWin32Error(), "无法读取任务退出码");
            return unchecked((int)code);
        } finally { CloseHandle(process.process); }
    }
}
'@

try {
    $taskRequest = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($Request)) | ConvertFrom-Json
    # 安装版专用执行策略只用于加载包装脚本，项目命令继承调用方的策略。
    $originalPolicy = $taskRequest.PSObject.Properties['originalExecutionPolicy']
    if ($null -ne $originalPolicy) { $env:PSExecutionPolicyPreference = $originalPolicy.Value }
    [ManagerTaskJob]::initialize()
    $taskExitCode = [ManagerTaskJob]::run($taskRequest.executable, $taskRequest.arguments, $taskRequest.cwd)
    exit $taskExitCode
} catch {
    [Console]::Error.WriteLine("Windows 任务启动失败：" + $_.Exception.Message)
    exit 1
}
