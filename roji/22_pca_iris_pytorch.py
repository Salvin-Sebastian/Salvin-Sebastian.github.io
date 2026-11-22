from sklearn.datasets import load_iris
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
