import torch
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
