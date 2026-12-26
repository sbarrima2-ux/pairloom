"""Train a two-head causal decoder on synthetic observatory logs. CPU only."""
import base64
from collections import Counter
import json
from pathlib import Path
import random
import torch
from torch import nn
from torch.nn.functional import cross_entropy

random.seed(7)
torch.manual_seed(7)
torch.set_num_threads(2)
context, width = 24, 16
objects = ['mars', 'venus', 'saturn', 'jupiter', 'the moon', 'orion']
sky = ['clear', 'cloudy', 'hazy', 'dark']
actions = ['track', 'observe', 'image', 'locate']
logs = [f"{random.choice(actions)} {random.choice(objects)} at {random.randrange(24):02d}h. sky {random.choice(sky)}.\n"
        for _ in range(720)]
# Learn byte pairs on the training partition only.
pairs = []
def merge(ids, a, b, index):
    result = []
    i = 0
    while i < len(ids):
        if ids[i] == a and i+1 < len(ids) and ids[i+1] == b:
            result.append(index)
            i += 2
        else:
            result.append(ids[i])
            i += 1
    return result

train = list(''.join(logs[:640]).encode())
valid = list(''.join(logs[640:]).encode())
for k in range(48):
    (a,b), _ = Counter(zip(train,train[1:])).most_common(1)[0]
    pairs.append([a,b])
    train = merge(train,a,b,256+k)
    valid = merge(valid,a,b,256+k)
train, valid = map(torch.tensor,(train,valid))

class Decoder(nn.Module):
    def __init__(self):
        super().__init__()
        self.token = nn.Embedding(304,width)
        self.pos = nn.Embedding(context,width)
        self.qkv = nn.Linear(width,3*width,bias=False)
        self.proj = nn.Linear(width,width,bias=False)
        self.up = nn.Linear(width,32,bias=False)
        self.down = nn.Linear(32,width,bias=False)
        self.out = nn.Linear(width,304,bias=False)

    def forward(self, ids):
        B,T = ids.shape
        x = self.token(ids) + self.pos(torch.arange(T))
        q,k,v = self.qkv(x).view(B,T,3,2,8).permute(2,0,3,1,4)
        scores = (q @ k.transpose(-1,-2)) / 8**0.5
        mask = torch.ones(T,T,dtype=torch.bool).triu(1)
        attn = scores.masked_fill(mask,-torch.inf).softmax(-1)
        y = (attn @ v).transpose(1,2).reshape(B,T,width)
        x = x + self.proj(y)
        x = x + self.down(self.up(x).relu())
        return self.out(x), attn

net = Decoder()
opt = torch.optim.AdamW(net.parameters(),lr=0.006)
def loss(data,starts):
    ids = data[starts[:,None]+torch.arange(context+1)]
    logits,_ = net(ids[:,:-1])
    return cross_entropy(logits.flatten(0,1),ids[:,1:].flatten())

fixed = torch.arange(0,len(valid)-context,context)
curve = []
for step in range(801):
    if step % 100 == 0:
        with torch.no_grad():
            curve.append(round(loss(valid,fixed).item(),4))
    if step == 800:
        break
    opt.zero_grad()
    loss(train,torch.randint(len(train)-context,(24,))).backward()
    opt.step()

# Compact signed int8 weights with a separate scale per matrix.
weights = {}
with torch.no_grad():
    for name, p in net.named_parameters():
        scale = p.abs().max().item()/127
        q = (p/scale).round().to(torch.int8)
        p.copy_(q.float()*scale)
        weights[name.split('.')[0]] = [p.shape[1],scale,base64.b64encode(q.numpy().tobytes()).decode()]
    probe = [256,257,258,259]
    logits,attn = net(torch.tensor([probe]))
    data = dict(pairs=pairs,weights=weights,loss=curve,probe=probe,
                params=sum(p.numel() for p in net.parameters()),
                prediction=logits[0,-1].argmax().item(),attention=attn[0,0,-1].tolist())
Path(__file__).with_name('weights.json').write_text(json.dumps(data,separators=(',',':'))+'\n')
print(data['params'], curve)
