import torch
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
