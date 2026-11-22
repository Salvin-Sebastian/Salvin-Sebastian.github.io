import torch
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
