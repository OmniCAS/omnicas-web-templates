# 位复杂度边界与选法对照

表格比强行画连线图更适合展示方法对比：

| 算法 | 核心操作次数 | 适用场景 | 典型工程注意事项 |
|---|---|---|---|
| [扩展欧几里得算法](#/algorithm/euclid-gcd) | $O(\log \min(a,b))$ 次带余除法 | 最大公约数、模逆 $a^{-1} \bmod m$ | 大整数可换二进制 GCD（Lehmer/Half-GCD）避免昂贵除法 |
| [反复平方模幂](#/algorithm/modexp) | $\lfloor \log_2 e \rfloor$ 次平方 + $\text{hw}(e)$ 次乘法 | RSA/DH 模幂、Miller–Rabin 底数检验 | 私钥指数必须改用常时间 Montgomery ladder 防侧信道 |
