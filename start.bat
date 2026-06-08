@echo off
echo ========================================
echo  启动 AI资产知识库平台
echo ========================================
echo.

echo 1. 检查Node.js版本...
node --version
if errorlevel 1 (
    echo 错误：请安装Node.js 18+
    pause
    exit /b 1
)

echo.
echo 2. 安装依赖（如果尚未安装）...
call npm install
if errorlevel 1 (
    echo 错误：安装根依赖失败
    pause
    exit /b 1
)

echo.
echo 3. 安装后端依赖...
cd backend
call npm install
if errorlevel 1 (
    echo 错误：安装后端依赖失败
    pause
    exit /b 1
)
cd ..

echo.
echo 4. 安装前端依赖...
cd frontend
call npm install
if errorlevel 1 (
    echo 错误：安装前端依赖失败
    pause
    exit /b 1
)
cd ..

echo.
echo 5. 启动后端服务...
start "AI资产后端" cmd /k "cd backend && npm run dev"

echo.
echo 6. 启动前端服务...
start "AI资产前端" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo  启动完成！
echo  后端：http://localhost:3001
echo  前端：http://localhost:3000
echo ========================================
echo.
echo 按任意键打开前端应用...
pause
start http://localhost:3000