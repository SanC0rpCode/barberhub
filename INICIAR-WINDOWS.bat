@echo off
setlocal
cd /d "%~dp0"
if not exist ".venv\Scripts\python.exe" (
  echo [1/2] Creando entorno virtual de Python...
  py -3 -m venv .venv
  if errorlevel 1 goto error
  echo [2/2] Instalando dependencias...
  call .venv\Scripts\activate.bat
  python -m pip install --upgrade pip
  python -m pip install -r requirements.txt
  if errorlevel 1 goto error
) else (
  call .venv\Scripts\activate.bat
  python -m pip install -r requirements.txt
  if errorlevel 1 goto error
)
echo.
echo BarberHub iniciara en http://127.0.0.1:8000
echo Documentacion API: http://127.0.0.1:8000/docs
echo Para detener el servidor, presiona Ctrl+C.
echo.
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
pause
exit /b 0
:error
echo.
echo No se pudo preparar BarberHub. Verifica que Python 3.11+ este instalado y en PATH.
pause
exit /b 1
