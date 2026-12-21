class node:
    def __init__(self,name='',value=1):
        self.input = []
        self.op = None
        self.value = value
        self.const = None
        self.name = name

    def __add__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'add'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = self.value + other.value
            newnode.name = '(%s+%s)' % (self.name, other.name)
        else:
            newnode.value = self.value + other
            newnode.const = other
            newnode.name = '(%s+%s)' % (self.name, str(other))
        return newnode
    
    __radd__ = __add__

    def __neg__(self):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'neg'
        newnode.name = '(-%s)' % (self.name)
        return newnode
    
    def __sub__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'sub'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = self.value - other.value
            newnode.name = '(%s-%s)' % (self.name, other.name)
        else:
            newnode.value = self.value - other
            newnode.const = other
            newnode.name = '(%s-%s)' % (self.name, str(other))
        return newnode
    
    def __rsub__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'rsub'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = other.value - self.value
            newnode.name = '(%s-%s)' % (other.name, self.name)
        else:
            newnode.value = other - self.value
            newnode.const = other
            newnode.name = '(%s-%s)' % (str(other), self.name)
        return newnode

    def __mul__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'mul'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = self.value * other.value
            newnode.name = '(%s*%s)' % (self.name, other.name)
        else:
            newnode.value = self.value * other
            newnode.const = other
            newnode.name = '(%s*%s)' % (self.name, str(other))
        return newnode
    
    __rmul__ = __mul__

    def __truediv__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'div'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = self.value / other.value
            newnode.name = '(%s/%s)' % (self.name, other.name)
        else:
            newnode.value = self.value / other
            newnode.const = other
            newnode.name = '(%s/%s)' % (self.name, str(other))
        return newnode
    
    def __rtruediv__(self, other):
        newnode = node()
        newnode.input.append(self)
        newnode.op = 'rdiv'
        if(isinstance(other, node)):
            newnode.input.append(other)
            newnode.value = other.value / self.value
            newnode.name = '(%s/%s)' % (other.name, self.name)
        else:
            newnode.value = other / self.value
            newnode.const = other
            newnode.name = '(%s/%s)' % (str(other), self.name)
        return newnode

    def __str__(self):
        return self.name + '=' + str(self.value)

def exp(x):
    import math
    newnode = node()
    newnode.input.append(x)
    newnode.op = 'exp'
    newnode.value = math.exp(x.value)
    newnode.name = 'exp(%s)' % (x.name)
    return newnode

def log(x):
    import math
    newnode = node()
    newnode.input.append(x)
    newnode.op = 'log'
    newnode.value = math.log(x.value)
    newnode.name = 'log(%s)' % (x.name)
    return newnode

def collect_nodes(start_node):
    nodes = set()        # 存储已访问的节点，用集合避免重复
    stack = [start_node] # 使用栈实现深度优先搜索
    
    while stack:         # 当栈不为空时继续
        n = stack.pop()  # 弹出栈顶节点
        
        if n not in nodes:  # 如果节点尚未访问
            nodes.add(n)     # 标记为已访问
            
            # 遍历当前节点的所有输入
            for inp in n.input:
                # 只将真正的节点对象加入栈
                if isinstance(inp, node):
                    stack.append(inp)
    
    return list(nodes)   # 返回节点列表


#拓扑排序
def topology(nodeList):
    # 计算入度
    in_degree = {node: len(node.input) for node in nodeList}
    
    # 初始化队列（入度为0的节点）
    queue = [node for node in nodeList if in_degree[node] == 0]
    topo = []
    
    while queue:
        current = queue.pop(0)
        topo.append(current)
        
        # 减少后继节点的入度
        for node in nodeList:
            if current in node.input:
                in_degree[node] -= 1
                if in_degree[node] == 0:
                    queue.append(node)
    
    if len(topo) != len(nodeList):
        raise ValueError("图中存在环，无法拓扑排序")
    
    return topo


def grad(ynode,nodeList):

    topo = topology(collect_nodes(ynode))
    gradTable = {}
    for node in reversed(topo):
        gradTable[node] = 0
    gradTable[ynode] = 1
    for node in reversed(topo):
        if node.op == 'add':
            gradTable[node.input[0]] += gradTable[node]
            if len(node.input) > 1:
                gradTable[node.input[1]] += gradTable[node]
        if node.op == 'neg':
            gradTable[node.input[0]] -= gradTable[node]
        if node.op == 'sub':
            gradTable[node.input[0]] += gradTable[node]
            if len(node.input) > 1:
                gradTable[node.input[1]] -= gradTable[node]
        if node.op == 'rsub':
            gradTable[node.input[0]] -= gradTable[node]
            if len(node.input) > 1:
                gradTable[node.input[1]] += gradTable[node]
        if node.op == 'mul':
            if len(node.input) > 1:
                gradTable[node.input[0]] += gradTable[node] * node.input[1].value
                gradTable[node.input[1]] += gradTable[node] * node.input[0].value
            else:
                gradTable[node.input[0]] += gradTable[node] * node.const
        if node.op == 'div':
            if len(node.input) > 1:
                gradTable[node.input[0]] += gradTable[node] / node.input[1].value
                gradTable[node.input[1]] -= gradTable[node] * node.input[0].value / (node.input[1].value ** 2)
            else:
                gradTable[node.input[0]] += gradTable[node] / node.const
        if node.op == 'rdiv':
            if len(node.input) > 1:
                gradTable[node.input[0]] -= gradTable[node] * node.input[1].value / (node.input[0].value ** 2)
                gradTable[node.input[1]] += gradTable[node] / node.input[0].value
            else:
                gradTable[node.input[0]] -= gradTable[node] * node.const / (node.input[0].value ** 2)
        if node.op == 'exp':
            gradTable[node.input[0]] += gradTable[node] * node.value
        if node.op == 'log':
            gradTable[node.input[0]] += gradTable[node] / node.input[0].value
    return [{node.name: gradTable[node] for node in reversed(topo) if node.name in [n.name for n in nodeList]}]

x = node(name='x',value=2)
y = node(name='y',value=3)
z = (x+1) + (x+1)
w = exp(log(x))
#dz/dx = -1/y + 3 + exp(x) = -1/3 + 3 + exp(0) = 8/3 + 1
#dz/dy = x/y^2 - 5 - 1/y = 0 - 5 - 1/3 = -16/3
#print(z.name)
#print(z.op)
#print(topology(collect_nodes(z)))


print(grad(z, collect_nodes(z)))
print(topology(collect_nodes(z)))
#print(grad(w, [x,log(x),exp(log(x))]))

