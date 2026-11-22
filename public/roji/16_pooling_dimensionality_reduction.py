import torch
import torch.nn as nn

feature_map = torch.tensor([[[[1, 2, 3, 4],
                              [5, 6, 7, 8],
                              [9, 10, 11, 12],
                              [13, 14, 15, 16]]]], dtype=torch.float32)

print("Input Shape:", feature_map.shape)

max_pool = nn.MaxPool2d(2)
output = max_pool(feature_map)

print("Output Shape:", output.shape)
print("\nOutput Feature Map:\n", output.squeeze())
