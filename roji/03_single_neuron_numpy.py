import numpy as np

inputs = np.array([2, 3])
weights = np.array([0.5, 0.8])
bias = 1

output = np.dot(inputs, weights) + bias

print("Inputs:", inputs)
print("Weights:", weights)
print("Bias:", bias)
print("Output:", output)
