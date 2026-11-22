import torch
import torch.nn as nn

data = torch.tensor([[[[1, 2, 3, 4],
                       [5, 6, 7, 8],
                       [9, 10, 11, 12],
                       [13, 14, 15, 16]]]], dtype=torch.float32)

max_pool = nn.MaxPool2d(2)
max_output = max_pool(data)

avg_pool = nn.AvgPool2d(kernel_size=2)
avg_output = avg_pool(data)

print("Input Feature Map:\n", data.squeeze())
print("Max Pooling Output:\n", max_output.squeeze())
print("Average Pooling Output:\n", avg_output.squeeze())
