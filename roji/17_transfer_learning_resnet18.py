import torch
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
