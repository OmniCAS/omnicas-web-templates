namespace AlgoDemo

/-- Core Euclidean step invariant certified for the algorithm page. -/
theorem euclid_gcd_step (a b : Nat) :
    Nat.gcd a b = Nat.gcd b (a % b) :=
  Nat.gcd_rec a b

end AlgoDemo
