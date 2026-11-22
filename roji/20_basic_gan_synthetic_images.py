import torch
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
