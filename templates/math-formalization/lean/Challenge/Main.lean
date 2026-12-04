/-!
# Challenge Statements (Paper / Audit Specification)

Human-auditable statements matching the paper numbering.
`comparator/main.json` checks that `Solution/Main.lean` proves these exact types
using only standard Lean axioms (`propext`, `Classical.choice`, `Quot.sound`).
-/

namespace MathDemo

/-- Definition 1.1: Common divisor predicate for two natural numbers. -/
def IsCommonDivisor (d a b : Nat) : Prop :=
  d ∣ a ∧ d ∣ b

/-- Lemma 1.3: Every Euclidean division step preserves the greatest common divisor. -/
theorem gcd_step_invariant (a b : Nat) :
    Nat.gcd a b = Nat.gcd b (a % b) := by
  exact Nat.gcd_rec a b

/-- Theorem 1.4 (Main Theorem): Bézout's identity for natural numbers —
for all `a, b`, `gcd(a, b)` divides both `a` and `b` and any common divisor divides `gcd(a, b)`. -/
theorem gcd_universal_property (a b : Nat) :
    IsCommonDivisor (Nat.gcd a b) a b ∧
    ∀ d : Nat, IsCommonDivisor d a b → d ∣ Nat.gcd a b := by
  refine ⟨⟨Nat.gcd_dvd_left a b, Nat.gcd_dvd_right a b⟩, ?_⟩
  intro d ⟨ha, hb⟩
  exact Nat.dvd_gcd ha hb

/-- Conjecture 2.1 (Stated-only demo): Example pending extension statement;
contains `sorry` so the extractor strictly forbids marking it `proved` or `certified`. -/
theorem sample_pending_extension (a b c : Nat) (h : Nat.gcd a b = 1) :
    a ∣ b * c → a ∣ c := by
  sorry

end MathDemo
