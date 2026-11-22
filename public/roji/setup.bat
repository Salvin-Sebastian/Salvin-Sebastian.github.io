@echo off
echo ===================================================
echo Setting up Neural Networks Practical Environment...
echo ===================================================

python --version
if errorlevel 1 (
    echo [ERROR] Python is not installed or not in PATH. Please install Python.
    pause
    exit /b 1
)

echo.
echo Installing required packages from requirements.txt...
python -m pip install -r requirements.txt

echo.
echo Verifying installation...
python -c "import torch, torchvision, tensorflow as tf, numpy, matplotlib, sklearn; print('[SUCCESS] Neural Networks Environment Ready! PyTorch:', torch.__version__, '| TensorFlow:', tf.__version__, '| NumPy:', numpy.__version__)"

echo.
echo ===================================================
echo Setup complete! You can now run any of the practical programs:
echo Example: python 01_basic_nn_tensorflow.py
echo ===================================================
pause
