using System;
using System.Diagnostics;
using System.IO;

class Launcher
{
    static int Main(string[] args)
    {
        var files = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "resources");
        try
        {
            var launch = new ProcessStartInfo(
                Path.Combine(files, "runtime", "node.exe"),
                "launcher.mjs" + (Array.IndexOf(args, "--check") >= 0 ? " --check" : ""));
            launch.WorkingDirectory = files;
            launch.UseShellExecute = false;
            using (var process = Process.Start(launch))
            {
                process.WaitForExit();
                if (process.ExitCode == 0) return 0;
            }
        }
        catch (Exception error) { Console.Error.WriteLine(error.Message); }
        if (Array.IndexOf(args, "--check") < 0 && !Console.IsInputRedirected)
        {
            Console.Error.WriteLine("Rolefolio could not start. Press Enter to close.");
            Console.ReadLine();
        }
        return 1;
    }
}
