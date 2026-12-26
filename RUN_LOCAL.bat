@echo off
cd /d "%~dp0"
where pyw >nul 2>nul && (start "" pyw launch.pyw) || (start "" pythonw launch.pyw)
