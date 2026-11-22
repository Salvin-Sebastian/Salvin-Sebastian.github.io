import torch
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
