Set WshShell = CreateObject("WScript.Shell")
' Determine current directory of the script to execute run.bat correctly
currentDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(Wscript.ScriptFullName)
WshShell.CurrentDirectory = currentDir
WshShell.Run "cmd.exe /c run.bat", 0, False
