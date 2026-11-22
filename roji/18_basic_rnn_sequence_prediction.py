import torch
import torch.nn as nn

X = torch.tensor([
    [[1.0], [2.0], [3.0]],
    [[2.0], [3.0], [4.0]],
    [[3.0], [4.0], [5.0]]
])

y = torch.tensor([
    [4.0],
    [5.0],
    [6.0]
])

rnn = nn.RNN(input_size=1, hidden_size=5, batch_first=True)
fc = nn.Linear(5, 1)

criterion = nn.MSELoss()
optimizer = torch.optim.Adam(list(rnn.parameters()) + list(fc.parameters()), lr=0.01)

for epoch in range(1000):
    output, _ = rnn(X)
    prediction = fc(output[:, -1, :])
    loss = criterion(prediction, y)
    optimizer.zero_grad()
    loss.backward()
    optimizer.step()

test = torch.tensor([
    [[4.0], [5.0], [6.0]]
])

with torch.no_grad():
    output, _ = rnn(test)
    prediction = fc(output[:, -1, :])

print("Predicted Value:", prediction.item())
