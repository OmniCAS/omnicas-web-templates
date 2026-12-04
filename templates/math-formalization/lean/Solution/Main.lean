import Challenge.Main

/-!
# Solution Proofs
-/

namespace MathDemo.Solution

/-- Lemma 1.2: Strict remainder decrease guaranteeing termination of Euclidean induction. -/
theorem mod_strict_lt (a b : Nat) (hb : 0 < b) :
    a % b < b :=
  Nat.mod_lt a hb

/-- Certified proof target for Lemma 1.3. -/
theorem gcd_step_invariant_proof (a b : Nat) :
    Nat.gcd a b = Nat.gcd b (a % b) :=
  MathDemo.gcd_step_invariant a b

/-- Certified proof target for Theorem 1.4. -/
theorem gcd_universal_property_proof (a b : Nat) :
    MathDemo.IsCommonDivisor (Nat.gcd a b) a b ∧
    ∀ d : Nat, MathDemo.IsCommonDivisor d a b → d ∣ Nat.gcd a b :=
  MathDemo.gcd_universal_property a b

end MathDemo.Solution
