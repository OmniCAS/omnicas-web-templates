# Bit Complexity & Method Trade-Offs

A comparison table conveys method trade-offs directly without clutter:

| Method | Operation Count | Best Used For | Engineering Notes |
|---|---|---|---|
| [Extended Euclidean GCD](#/algorithm/euclid-gcd) | $O(\log \min(a,b))$ divisions | GCD & modular inverse $a^{-1} \bmod m$ | Use binary / Lehmer / Half-GCD for multi-thousand-bit integers |
| [Square-and-Multiply](#/algorithm/modexp) | $\lfloor \log_2 e \rfloor$ squarings + $\text{hw}(e)$ multiplies | RSA/DH exponentiation & primality tests | Use constant-time Montgomery ladder whenever $e$ is secret |
