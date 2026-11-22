const fs = require('fs');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');
const rojiDir = path.join(rootDir, 'roji');

// Clean out existing files in roji/
if (fs.existsSync(rojiDir)) {
  const existingFiles = fs.readdirSync(rojiDir);
  for (const f of existingFiles) {
    const p = path.join(rojiDir, f);
    if (fs.statSync(p).isFile()) {
      fs.unlinkSync(p);
    }
  }
} else {
  fs.mkdirSync(rojiDir, { recursive: true });
}

const programs = [
  {
    filename: '01_basic_nn_tensorflow.py',
    code: `import numpy as np
import tensorflow as tf
tf.random.set_seed(42)
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense

x = np.array([[1.0], [2.0], [3.0]])
y = np.array([[2.0], [4.0], [6.0]])

model = Sequential([Dense(1, input_shape=(1,))])
model.compile(optimizer='sgd', loss='mean_squared_error')
model.fit(x, y, epochs=100, verbose=0)

prediction = model.predict(np.array([[4.0]]))
print("Predicted Output:", prediction)
`
  },
  {
    filename: '02_basic_nn_pytorch.py',
    code: `import torch
import torch.nn as nn
torch.manual_seed(42)

X = torch.tensor([[1.0], [2.0], [3.0]])
y = torch.tensor([[2.0], [4.0], [6.0]])

model = nn.Linear(1, 1)
loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.01)

for epoch in range(100):
    output = model(X)
    loss = loss_fn(output, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

prediction = model(torch.tensor([[4.0]]))
print("Predicted Output:", prediction.item())
`
  },
  {
    filename: '03_single_neuron_numpy.py',
    code: `import numpy as np

inputs = np.array([2, 3])
weights = np.array([0.5, 0.8])
bias = 1

output = np.dot(inputs, weights) + bias

print("Inputs:", inputs)
print("Weights:", weights)
print("Bias:", bias)
print("Output:", output)
`
  },
  {
    filename: '04_visualize_activation_functions.py',
    code: `import numpy as np
import matplotlib.pyplot as plt

x = np.linspace(-5, 5, 100)
sigmoid = 1 / (1 + np.exp(-x))
relu = np.maximum(0, x)

plt.plot(x, sigmoid, label="Sigmoid")
plt.plot(x, relu, label="ReLU")
plt.legend()
plt.show()
`
  },
  {
    filename: '05_feedforward_nn_forward_propagation.py',
    code: `import torch
import torch.nn as nn
torch.manual_seed(42)

X = torch.tensor([[1.0], [2.0], [3.0], [4.0]])

model = nn.Sequential(
    nn.Linear(1, 2),
    nn.ReLU(),
    nn.Linear(2, 1)
)

output = model(X)
print("Output:", output.detach().numpy())
`
  },
  {
    filename: '06_xor_neural_network_original.py',
    code: `import torch
import torch.nn as nn
torch.manual_seed(42)

X = torch.tensor([[0.0, 0.0],
                  [0.0, 1.0],
                  [1.0, 0.0],
                  [1.0, 1.0]])

y = torch.tensor([[0.0],
                  [1.0],
                  [1.0],
                  [0.0]])

model = nn.Sequential(
    nn.Linear(2, 2),
    nn.Sigmoid(),
    nn.Linear(2, 1),
    nn.Sigmoid()
)

loss_fn = nn.MSELoss()
optimizer = torch.optim.SGD(model.parameters(), lr=0.5)

for epoch in range(5000):
    output = model(X)
    loss = loss_fn(output, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

prediction = model(X)
print(prediction.detach().numpy())
`
  },
  {
    filename: '06b_xor_neural_network_improved.py',
    code: `import torch
import torch.nn as nn
torch.manual_seed(42)

X = torch.tensor([[0.0, 0.0],
                  [0.0, 1.0],
                  [1.0, 0.0],
                  [1.0, 1.0]])

y = torch.tensor([[0.0],
                  [1.0],
                  [1.0],
                  [0.0]])

model = nn.Sequential(
    nn.Linear(2, 4),
    nn.Sigmoid(),
    nn.Linear(4, 1),
    nn.Sigmoid()
)

loss_fn = nn.BCELoss()
optimizer = torch.optim.Adam(model.parameters(), lr=0.1)

for epoch in range(5000):
    output = model(X)
    loss = loss_fn(output, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

prediction = model(X)
print("Predicted Probabilities:\\n", prediction.detach().numpy())
print("Predicted Classes:\\n", (prediction > 0.5).float().detach().numpy())
`
  },
  {
    filename: '07_backpropagation_simple_expression.py',
    code: `import torch

x = torch.tensor(2.0, requires_grad=True)
y = x**2 + 3*x + 1
y.backward()
print("Gradient:", x.grad)
`
  },
  {
    filename: '08_gradient_descent_learning_rates.py',
    code: `import torch
import matplotlib.pyplot as plt

x = torch.tensor(2.0)
y = torch.tensor(4.0)
learning_rates = [0.1, 0.01]

for lr in learning_rates:
    w = torch.tensor(0.0, requires_grad=True)
    losses = []
    for epoch in range(20):
        y_pred = w * x
        loss = (y_pred - y) ** 2
        losses.append(loss.item())
        loss.backward()
        with torch.no_grad():
            w -= lr * w.grad
        w.grad.zero_()
    plt.plot(losses, label=f"LR = {lr}")

plt.xlabel("Epochs")
plt.ylabel("Loss")
plt.title("Loss vs Epochs")
plt.legend()
plt.show()
`
  },
  {
    filename: '09_basic_classifier_pytorch.py',
    code: `import torch
import torch.nn as nn
import torch.optim as optim
torch.manual_seed(42)

X = torch.tensor([[1.0], [2.0], [3.0], [4.0]])
y = torch.tensor([[0.0], [0.0], [1.0], [1.0]])

model = nn.Sequential(
    nn.Linear(1, 1),
    nn.Sigmoid()
)

criterion = nn.BCELoss()
optimizer = optim.SGD(model.parameters(), lr=0.1)

for epoch in range(100):
    outputs = model(X)
    loss = criterion(outputs, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

predictions = model(X)
print("Predicted Probabilities:", predictions.detach())
print("\\nPredicted Classes:", (predictions > 0.5).float())
`
  },
  {
    filename: '10_conv2d_image_pytorch.py',
    code: `import torch

image = torch.tensor([
    [1, 2, 3, 0, 1],
    [4, 5, 6, 1, 2],
    [7, 8, 9, 2, 3],
    [1, 2, 3, 4, 5],
    [6, 7, 8, 9, 0]
], dtype=torch.float32)

image = image.unsqueeze(0).unsqueeze(0)

kernel = torch.tensor([
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1]
], dtype=torch.float32)

kernel = kernel.unsqueeze(0).unsqueeze(0)

output = torch.nn.functional.conv2d(image, kernel)

print("Input Image:\\n", image.squeeze())
print("\\nKernel:\\n", kernel.squeeze())
print("\\nConvolution Output:\\n", output.squeeze())
`
  },
  {
    filename: '11_edge_blur_sharpen_filters.py',
    code: `import torch

image = torch.tensor([
    [1, 2, 3, 0, 1],
    [4, 5, 6, 1, 2],
    [7, 8, 9, 2, 3],
    [1, 2, 3, 4, 5],
    [6, 7, 8, 9, 0]
], dtype=torch.float32)

image = image.unsqueeze(0).unsqueeze(0)

edge_filter = torch.tensor([
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1]
], dtype=torch.float32)
edge_filter = edge_filter.unsqueeze(0).unsqueeze(0)

blur_filter = torch.tensor([
    [1/9, 1/9, 1/9],
    [1/9, 1/9, 1/9],
    [1/9, 1/9, 1/9]
], dtype=torch.float32)
blur_filter = blur_filter.unsqueeze(0).unsqueeze(0)

sharpen_filter = torch.tensor([
    [0, -1, 0],
    [-1, 5, -1],
    [0, -1, 0]
], dtype=torch.float32)
sharpen_filter = sharpen_filter.unsqueeze(0).unsqueeze(0)

edge_output = torch.nn.functional.conv2d(image, edge_filter)
blur_output = torch.nn.functional.conv2d(image, blur_filter)
sharpen_output = torch.nn.functional.conv2d(image, sharpen_filter)

print("Input Image:\\n", image.squeeze())
print("\\nEdge Detection Output:\\n", edge_output.squeeze())
print("\\nBlur Output:\\n", blur_output.squeeze())
print("\\nSharpen Output:\\n", sharpen_output.squeeze())
`
  },
  {
    filename: '12_visualize_feature_map.py',
    code: `import torch
import matplotlib.pyplot as plt

image = torch.tensor([
    [1, 2, 3, 0, 1],
    [4, 5, 6, 1, 2],
    [7, 8, 9, 2, 3],
    [1, 2, 3, 4, 5],
    [6, 7, 8, 9, 0]
], dtype=torch.float32)

image = image.unsqueeze(0).unsqueeze(0)

kernel = torch.tensor([
    [1, 0, -1],
    [1, 0, -1],
    [1, 0, -1]
], dtype=torch.float32)

kernel = kernel.unsqueeze(0).unsqueeze(0)

feature_map = torch.nn.functional.conv2d(image, kernel)
feature_map = feature_map.squeeze()

print("Feature Map:\\n", feature_map)

feature_map = feature_map.detach().numpy()
plt.imshow(feature_map, cmap="gray")
plt.title("Feature Map")
plt.colorbar()
plt.show()
`
  },
  {
    filename: '13_conv_dimensions_stride_padding.py',
    code: `import torch
import torch.nn as nn

image = torch.randn(1, 1, 32, 32)

conv1 = nn.Conv2d(1, 1, kernel_size=3, stride=1, padding=0)
output1 = conv1(image)
print("Stride = 1, Padding = 0")
print("Output Shape:", output1.shape)

conv2 = nn.Conv2d(1, 1, kernel_size=3, stride=2, padding=0)
output2 = conv2(image)
print("\\nStride = 2, Padding = 0")
print("Output Shape:", output2.shape)

conv3 = nn.Conv2d(1, 1, kernel_size=3, stride=1, padding=1)
output3 = conv3(image)
print("\\nStride = 1, Padding = 1")
print("Output Shape:", output3.shape)

conv4 = nn.Conv2d(1, 1, kernel_size=3, stride=2, padding=1)
output4 = conv4(image)
print("\\nStride = 2, Padding = 1")
print("Output Shape:", output4.shape)
`
  },
  {
    filename: '14_simple_cnn_image_classification.py',
    code: `import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Conv2d(1, 8, 3),
    nn.ReLU(),
    nn.MaxPool2d(2),
    nn.Flatten(),
    nn.Linear(8 * 13 * 13, 10)
)

print(model)

image = torch.randn(1, 1, 28, 28)
output = model(image)

print("Input shape:", image.shape)
print("Output Shape:", output.shape)
print("Output (Class Scores):", output.detach())
`
  },
  {
    filename: '15_max_pooling_vs_avg_pooling.py',
    code: `import torch
import torch.nn as nn

data = torch.tensor([[[[1, 2, 3, 4],
                       [5, 6, 7, 8],
                       [9, 10, 11, 12],
                       [13, 14, 15, 16]]]], dtype=torch.float32)

max_pool = nn.MaxPool2d(2)
max_output = max_pool(data)

avg_pool = nn.AvgPool2d(kernel_size=2)
avg_output = avg_pool(data)

print("Input Feature Map:\\n", data.squeeze())
print("Max Pooling Output:\\n", max_output.squeeze())
print("Average Pooling Output:\\n", avg_output.squeeze())
`
  },
  {
    filename: '16_pooling_dimensionality_reduction.py',
    code: `import torch
import torch.nn as nn

feature_map = torch.tensor([[[[1, 2, 3, 4],
                              [5, 6, 7, 8],
                              [9, 10, 11, 12],
                              [13, 14, 15, 16]]]], dtype=torch.float32)

print("Input Shape:", feature_map.shape)

max_pool = nn.MaxPool2d(2)
output = max_pool(feature_map)

print("Output Shape:", output.shape)
print("\\nOutput Feature Map:\\n", output.squeeze())
`
  },
  {
    filename: '17_transfer_learning_resnet18.py',
    code: `import torch
import torch.nn as nn
from torchvision import models

model = models.resnet18(weights='DEFAULT')

for param in model.parameters():
    param.requires_grad = False

model.fc = nn.Linear(model.fc.in_features, 5)

criterion = nn.CrossEntropyLoss()
optimizer = torch.optim.Adam(model.fc.parameters(), lr=0.001)

images = torch.rand(4, 3, 224, 224)
labels = torch.tensor([0, 1, 2, 3])

for epoch in range(3):
    output = model(images)
    loss = criterion(output, labels)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

test_image = torch.rand(1, 3, 224, 224)
with torch.no_grad():
    result = model(test_image)

print("Output Shape :", result.shape)
print("Predicted Class :", result.argmax().item())
`
  },
  {
    filename: '18_basic_rnn_sequence_prediction.py',
    code: `import torch
import torch.nn as nn

X = torch.tensor([
    [[1.0], [2.0], [3.0]],
    [[2.0], [3.0], [4.0]],
    [[3.0], [4.0], [5.0]]
])

y = torch.tensor([
    [4.0],
    [5.0],
    [6.0]
])

rnn = nn.RNN(input_size=1, hidden_size=5, batch_first=True)
fc = nn.Linear(5, 1)

criterion = nn.MSELoss()
optimizer = torch.optim.Adam(list(rnn.parameters()) + list(fc.parameters()), lr=0.01)

for epoch in range(1000):
    output, _ = rnn(X)
    prediction = fc(output[:, -1, :])
    loss = criterion(prediction, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

test = torch.tensor([
    [[4.0], [5.0], [6.0]]
])

with torch.no_grad():
    output, _ = rnn(test)
    prediction = fc(output[:, -1, :])

print("Predicted Value:", prediction.item())
`
  },
  {
    filename: '19_cnn_image_classification_model.py',
    code: `import torch
import torch.nn as nn
import matplotlib.pyplot as plt

model = nn.Sequential(
    nn.Conv2d(1, 8, 3),
    nn.ReLU(),
    nn.MaxPool2d(2),
    nn.Flatten(),
    nn.Linear(8 * 13 * 13, 10)
)

image = torch.rand(1, 1, 28, 28)
plt.imshow(image.squeeze().numpy(), cmap="gray")
plt.title("Input Image")
plt.show()

output = model(image)
print("Output Shape:", output.shape)
print("Output Scores:", output.detach())
print("Predicted Class:", output.argmax().item())
`
  },
  {
    filename: '20_basic_gan_synthetic_images.py',
    code: `import torch
import torch.nn as nn
import matplotlib.pyplot as plt

generator = nn.Sequential(
    nn.Linear(100, 128),
    nn.ReLU(),
    nn.Linear(128, 784),
    nn.Sigmoid()
)

discriminator = nn.Sequential(
    nn.Linear(784, 128),
    nn.ReLU(),
    nn.Linear(128, 1),
    nn.Sigmoid()
)

noise = torch.rand(1, 100)
fake_image = generator(noise)
score = discriminator(fake_image)

fake_image = fake_image.view(28, 28)
plt.imshow(fake_image.detach().numpy(), cmap="gray")
plt.title("Generated Image")
plt.show()

print("Generated Image Shape:", fake_image.shape)
print("Real/Fake Score:", score.item())
`
  },
  {
    filename: '21_kmeans_clustering_pytorch.py',
    code: `import torch
import matplotlib.pyplot as plt

X = torch.tensor([
    [25, 79], [34, 51], [22, 53], [27, 78], [33, 59],
    [33, 74], [31, 73], [22, 57], [35, 69], [34, 75],
    [67, 51], [54, 32], [57, 40], [43, 47], [50, 53],
    [57, 36], [59, 35], [52, 58], [65, 59], [47, 50],
    [49, 25], [48, 20], [35, 14], [33, 12], [44, 20],
    [45, 5], [38, 29], [43, 27], [51, 81], [46, 7]
], dtype=torch.float32)

k = 3
centroids = X[torch.randperm(X.size(0))[:k]]

for i in range(10):
    distances = torch.cdist(X, centroids)
    labels = distances.argmin(dim=1)
    new_centroids = torch.stack([
        X[labels == j].mean(dim=0) for j in range(k)
    ])
    centroids = new_centroids

print("Centroids:")
print(centroids)

X_np = X.numpy()
labels_np = labels.numpy()
centroids_np = centroids.numpy()

plt.scatter(X_np[:, 0], X_np[:, 1], c=labels_np, s=50, alpha=0.5)
plt.scatter(centroids_np[:, 0], centroids_np[:, 1], c="red", s=200, marker="X")
plt.xlabel("x")
plt.ylabel("y")
plt.title("K-Means Clustering using PyTorch")
plt.show()
`
  },
  {
    filename: '22_pca_iris_pytorch.py',
    code: `from sklearn.datasets import load_iris
import torch

iris = load_iris()
X = torch.tensor(iris.data, dtype=torch.float32)

X_centered = X - X.mean(dim=0)
cov_matrix = torch.cov(X_centered.T)

eigenvalues, eigenvectors = torch.linalg.eigh(cov_matrix)
idx = torch.argsort(eigenvalues, descending=True)
eigenvalues = eigenvalues[idx]
eigenvectors = eigenvectors[:, idx]

k = 2
principal_components = eigenvectors[:, :k]
X_pca = X_centered @ principal_components

print("Eigenvalues:")
print(eigenvalues)
print("Principal Components:")
print(principal_components)
print("First Principal Component (PC1):")
print(principal_components[:, 0])
print("Second Principal Component (PC2):")
print(principal_components[:, 1])
print("Transformed Data (first 5 samples):")
print(X_pca[:5])
print("Original Shape:", X.shape)
print("Reduced Shape:", X_pca.shape)
`
  }
];

// Write python program files
for (const p of programs) {
  fs.writeFileSync(path.join(rojiDir, p.filename), p.code, 'utf8');
  console.log(`Created roji/${p.filename}`);
}

// Write requirements.txt
const requirementsContent = `torch
torchvision
tensorflow
numpy
matplotlib
scikit-learn
`;
fs.writeFileSync(path.join(rojiDir, 'requirements.txt'), requirementsContent, 'utf8');
console.log('Created roji/requirements.txt');

// Write setup.bat
const setupBatContent = `@echo off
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
`;
fs.writeFileSync(path.join(rojiDir, 'setup.bat'), setupBatContent, 'utf8');
console.log('Created roji/setup.bat');

// Write README.md
const readmeContent = `# Neural Networks Practical Programs

BCA / MCA Semester Practical Examination - Neural Networks Lab Programs (PyTorch & TensorFlow).

## Requirements & Installation

### Option 1: 1-Click Setup (Windows)
Double-click \`setup.bat\` or run:
\`\`\`cmd
setup.bat
\`\`\`

### Option 2: Using pip
Install dependencies using pip:
\`\`\`bash
pip install -r requirements.txt
\`\`\`

Verify your installation:
\`\`\`bash
python -c "import torch, torchvision, tensorflow as tf, numpy, matplotlib, sklearn; print('Neural Networks Environment Ready!')"
\`\`\`

## List of Practical Programs

| Q# | Program Title | Filename | Description |
|---|---|---|---|
| 01 | Basic neural network using TensorFlow | \`01_basic_nn_tensorflow.py\` | Single Dense neuron learns y = 2x |
| 02 | Basic neural network using PyTorch | \`02_basic_nn_pytorch.py\` | nn.Linear(1,1) trained with SGD to learn y = 2x |
| 03 | Single artificial neuron using NumPy | \`03_single_neuron_numpy.py\` | Output = inputs . weights + bias |
| 04 | Visualize activation functions (Sigmoid vs ReLU) | \`04_visualize_activation_functions.py\` | Plots both activation functions over -5 to 5 |
| 05 | Feedforward neural network - forward propagation | \`05_feedforward_nn_forward_propagation.py\` | Linear -> ReLU -> Linear on a small dataset |
| 06 | Train a neural network on a small dataset (XOR) - original lab code | \`06_xor_neural_network_original.py\` | 2 hidden sigmoid units, SGD lr=0.5 |
| 06B | XOR - improved version (recommended for exam) | \`06b_xor_neural_network_improved.py\` | 4 hidden units, Adam, BCE loss; converges reliably |
| 07 | Backpropagation for a simple expression | \`07_backpropagation_simple_expression.py\` | y = x^2 + 3x + 1; dy/dx at x = 2 is 7 |
| 08 | Gradient descent - loss vs epochs for different learning rates | \`08_gradient_descent_learning_rates.py\` | Plots loss curves for lr = 0.1 and lr = 0.01 |
| 09 | Basic classifier using PyTorch | \`09_basic_classifier_pytorch.py\` | Logistic unit (Linear + Sigmoid) with BCE loss |
| 10 | 2D convolution on an image using PyTorch | \`10_conv2d_image_pytorch.py\` | Vertical edge kernel applied to a 5x5 image (output 3x3) |
| 11 | Edge detection, blurring and sharpening filters | \`11_edge_blur_sharpen_filters.py\` | Applies three different kernels to the same image |
| 12 | Visualize the feature map after convolution | \`12_visualize_feature_map.py\` | Prints the feature map and displays it as a grayscale image |
| 13 | Output dimensions of a convolution layer for different stride and padding | \`13_conv_dimensions_stride_padding.py\` | Input 32x32, kernel 3. Shows 4 stride/padding combinations |
| 14 | Simple CNN architecture for image classification | \`14_simple_cnn_image_classification.py\` | Conv -> ReLU -> MaxPool -> Flatten -> Linear |
| 15 | Max Pooling vs Average Pooling | \`15_max_pooling_vs_avg_pooling.py\` | Same 4x4 input pooled with 2x2 windows using both methods |
| 16 | Dimensionality reduction effect of pooling | \`16_pooling_dimensionality_reduction.py\` | Shows the shape before and after 2x2 max pooling |
| 17 | Transfer learning using pre-trained ResNet18 | \`17_transfer_learning_resnet18.py\` | Freezes backbone, replaces final layer for 5 classes, trains 3 epochs |
| 18 | Basic RNN to predict the next value in a sequence | \`18_basic_rnn_sequence_prediction.py\` | Trains on sequences [1,2,3]->4, [2,3,4]->5, [3,4,5]->6 |
| 19 | Simple CNN-based image classification model | \`19_cnn_image_classification_model.py\` | Displays random input image, runs CNN, prints shape & class |
| 20 | Basic GAN to generate synthetic images | \`20_basic_gan_synthetic_images.py\` | Generator maps noise (100) to 28x28; discriminator outputs score |
| 21 | K-Means clustering using PyTorch | \`21_kmeans_clustering_pytorch.py\` | Manual K-Means (k=3) on 2D dataset; plots clusters and centroids |
| 22 | PCA on the Iris dataset using PyTorch | \`22_pca_iris_pytorch.py\` | Covariance matrix, eigen-decomposition, top 2 principal components |

## How to Run

Run any program directly from the project directory:

\`\`\`bash
python 01_basic_nn_tensorflow.py
python 02_basic_nn_pytorch.py
\`\`\`
`;
fs.writeFileSync(path.join(rojiDir, 'README.md'), readmeContent, 'utf8');
console.log('Created roji/README.md');

console.log('\\nAll roji files created successfully.');
