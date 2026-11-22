# Neural Networks Practical Programs

BCA / MCA Semester Practical Examination - Neural Networks Lab Programs (PyTorch & TensorFlow).

## Requirements & Installation

### Option 1: 1-Click Setup (Windows)
Double-click `setup.bat` or run:
```cmd
setup.bat
```

### Option 2: Using pip
Install dependencies using pip:
```bash
pip install -r requirements.txt
```

Verify your installation:
```bash
python -c "import torch, torchvision, tensorflow as tf, numpy, matplotlib, sklearn; print('Neural Networks Environment Ready!')"
```

## List of Practical Programs

| Q# | Program Title | Filename | Description |
|---|---|---|---|
| 01 | Basic neural network using TensorFlow | `01_basic_nn_tensorflow.py` | Single Dense neuron learns y = 2x |
| 02 | Basic neural network using PyTorch | `02_basic_nn_pytorch.py` | nn.Linear(1,1) trained with SGD to learn y = 2x |
| 03 | Single artificial neuron using NumPy | `03_single_neuron_numpy.py` | Output = inputs . weights + bias |
| 04 | Visualize activation functions (Sigmoid vs ReLU) | `04_visualize_activation_functions.py` | Plots both activation functions over -5 to 5 |
| 05 | Feedforward neural network - forward propagation | `05_feedforward_nn_forward_propagation.py` | Linear -> ReLU -> Linear on a small dataset |
| 06 | Train a neural network on a small dataset (XOR) - original lab code | `06_xor_neural_network_original.py` | 2 hidden sigmoid units, SGD lr=0.5 |
| 06B | XOR - improved version (recommended for exam) | `06b_xor_neural_network_improved.py` | 4 hidden units, Adam, BCE loss; converges reliably |
| 07 | Backpropagation for a simple expression | `07_backpropagation_simple_expression.py` | y = x^2 + 3x + 1; dy/dx at x = 2 is 7 |
| 08 | Gradient descent - loss vs epochs for different learning rates | `08_gradient_descent_learning_rates.py` | Plots loss curves for lr = 0.1 and lr = 0.01 |
| 09 | Basic classifier using PyTorch | `09_basic_classifier_pytorch.py` | Logistic unit (Linear + Sigmoid) with BCE loss |
| 10 | 2D convolution on an image using PyTorch | `10_conv2d_image_pytorch.py` | Vertical edge kernel applied to a 5x5 image (output 3x3) |
| 11 | Edge detection, blurring and sharpening filters | `11_edge_blur_sharpen_filters.py` | Applies three different kernels to the same image |
| 12 | Visualize the feature map after convolution | `12_visualize_feature_map.py` | Prints the feature map and displays it as a grayscale image |
| 13 | Output dimensions of a convolution layer for different stride and padding | `13_conv_dimensions_stride_padding.py` | Input 32x32, kernel 3. Shows 4 stride/padding combinations |
| 14 | Simple CNN architecture for image classification | `14_simple_cnn_image_classification.py` | Conv -> ReLU -> MaxPool -> Flatten -> Linear |
| 15 | Max Pooling vs Average Pooling | `15_max_pooling_vs_avg_pooling.py` | Same 4x4 input pooled with 2x2 windows using both methods |
| 16 | Dimensionality reduction effect of pooling | `16_pooling_dimensionality_reduction.py` | Shows the shape before and after 2x2 max pooling |
| 17 | Transfer learning using pre-trained ResNet18 | `17_transfer_learning_resnet18.py` | Freezes backbone, replaces final layer for 5 classes, trains 3 epochs |
| 18 | Basic RNN to predict the next value in a sequence | `18_basic_rnn_sequence_prediction.py` | Trains on sequences [1,2,3]->4, [2,3,4]->5, [3,4,5]->6 |
| 19 | Simple CNN-based image classification model | `19_cnn_image_classification_model.py` | Displays random input image, runs CNN, prints shape & class |
| 20 | Basic GAN to generate synthetic images | `20_basic_gan_synthetic_images.py` | Generator maps noise (100) to 28x28; discriminator outputs score |
| 21 | K-Means clustering using PyTorch | `21_kmeans_clustering_pytorch.py` | Manual K-Means (k=3) on 2D dataset; plots clusters and centroids |
| 22 | PCA on the Iris dataset using PyTorch | `22_pca_iris_pytorch.py` | Covariance matrix, eigen-decomposition, top 2 principal components |

## How to Run

Run any program directly from the project directory:

```bash
python 01_basic_nn_tensorflow.py
python 02_basic_nn_pytorch.py
```
