# Problem Formulation & Core Invariants

Before comparing algorithms, fix the input size metric: for an integer $N$, input size is its bit length $n = \lfloor \log_2 N \rfloor + 1$, not its numeric magnitude. Hence $O(\log N)$ steps are polynomial in $n$, while $O(\sqrt{N}) = O(2^{n/2})$ is exponential.

## Two Core Invariants

1. **Remainder invariance ([Chapter 3](#/algorithm/euclid-gcd))**: $\gcd(a, b) = \gcd(b, a \bmod b)$, geometrically equivalent to repeatedly cutting largest squares from an $a \times b$ rectangle.
2. **Binary squaring invariance ([Chapter 4](#/algorithm/modexp))**: Expanding $e$ in base 2 halves the remaining exponent on every round.
