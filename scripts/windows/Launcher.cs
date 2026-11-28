using System;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Windows.Forms;

class Launcher
{
    const string WorkspaceUrl = "http://127.0.0.1:31876/";

    [STAThread]
    static int Main(string[] args)
    {
        bool check = Array.IndexOf(args, "--check") >= 0;
        var files = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "resources");
        var launch = new ProcessStartInfo(Path.Combine(files, "runtime", "node.exe"),
            check ? "launcher.mjs --check" : "launcher.mjs --tray");
        launch.WorkingDirectory = files;
        launch.UseShellExecute = false;
        launch.CreateNoWindow = true;
        launch.RedirectStandardInput = !check;
        try
        {
            using (var process = Process.Start(launch))
            {
                if (check)
                {
                    process.WaitForExit();
                    return process.ExitCode;
                }
                Application.EnableVisualStyles();
                using (var menu = new ContextMenuStrip())
                using (var tray = new NotifyIcon())
                using (var watcher = new Timer())
                {
                    menu.Items.Add("打开 Rolefolio", null, (sender, e) => Process.Start(WorkspaceUrl));
                    menu.Items.Add("退出 Rolefolio", null, (sender, e) => Application.ExitThread());
                    tray.Icon = SystemIcons.Application;
                    tray.Text = "Rolefolio 简历工作台";
                    tray.ContextMenuStrip = menu;
                    tray.DoubleClick += (sender, e) => Process.Start(WorkspaceUrl);
                    tray.Visible = true;
                    watcher.Interval = 300;
                    watcher.Tick += (sender, e) => { if (process.HasExited) Application.ExitThread(); };
                    watcher.Start();
                    Application.Run();
                    tray.Visible = false;
                    if (!process.HasExited)
                    {
                        process.StandardInput.Close();
                        process.WaitForExit(4000);
                    }
                    if (process.HasExited && process.ExitCode != 0)
                        throw new InvalidOperationException("无法启动工作台。请确认本机端口 31876 可用。");
                }
                return 0;
            }
        }
        catch (Exception error)
        {
            if (!check) MessageBox.Show(error.Message, "Rolefolio", MessageBoxButtons.OK, MessageBoxIcon.Error);
            return 1;
        }
    }
}
