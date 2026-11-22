import torch
import torch.nn as nn

image = torch.randn(1, 1, 32, 32)

conv1 = nn.Conv2d(1, 1, kernel_size=3, stride=1, padding=0)
output1 = conv1(image)
print("Stride = 1, Padding = 0")
print("Output Shape:", output1.shape)

conv2 = nn.Conv2d(1, 1, kernel_size=3, stride=2, padding=0)
output2 = conv2(image)
print("\nStride = 2, Padding = 0")
print("Output Shape:", output2.shape)

conv3 = nn.Conv2d(1, 1, kernel_size=3, stride=1, padding=1)
output3 = conv3(image)
print("\nStride = 1, Padding = 1")
print("Output Shape:", output3.shape)

conv4 = nn.Conv2d(1, 1, kernel_size=3, stride=2, padding=1)
output4 = conv4(image)
print("\nStride = 2, Padding = 1")
print("Output Shape:", output4.shape)
