+++
title = "Mathematical Reasoning, Proofs, and a First Approach to Logic"
weight = 2

[extra]
chapter = 2
+++

## 2.1 Mathematical Statements

### Definition 2.1 (Mathematical statement) · p. 7 {#def-2-1}

A *mathematical statement* (also *proposition*) is a statement that is true or false in an absolute, indisputable sense, according to the laws of mathematics.

Terminology: a statement known to be true is a *theorem* (important result), *lemma* (intermediate, often technical result) or *corollary* (simple consequence of a theorem or lemma). A statement believed but not known to be true is a *conjecture*; an *assumption* is assumed true within a line of reasoning; before it is proved, a true statement may be called an *assertion* or *claim* (German: Behauptung).

#### Composition of statements (2.1.2)

From statements $S, T$ one builds the negation ("$S$ is false"), "$S$ and $T$", "$S$ or $T$" (at least one is true), the implication $S \Longrightarrow T$ (false exactly when $S$ is true and $T$ false) and $S \Longleftrightarrow T$. The implication expresses no causality.

### Example 2.1 (An imprecise statement) · p. 8 {#ex-2-1}

"There is no algorithm that factors any $n$-bit integer in $n^3$ steps" is *not* a precise mathematical statement: its truth depends on the computational model. Making such claims precise is a goal of theoretical computer science.

## 2.2 The Concept of a Proof

### Example 2.2 ($2^{143} - 1$ is not prime) · p. 10 {#ex-2-2}

Claim: $n = 2^{143} - 1$ is not prime; it is divisible by $2047$. This follows from the more general claim

$$ n \text{ not prime} \Longrightarrow 2^n - 1 \text{ not prime.} $$

Proof idea: if $n = ab$ with $1 \lt a \lt n$, then $2^{ab} - 1 = (2^a - 1)\sum_{i=0}^{b-1} 2^{ia}$, and $1 \lt 2^a - 1 \lt 2^{ab} - 1$ is a non-trivial divisor.

Warning: the converse direction, "$n$ prime $\Longrightarrow 2^n - 1$ prime", is false ($2^{11} - 1 = 2047 = 23 \cdot 89$). From $S \Longrightarrow T$ one cannot conclude "$S$ false $\Longrightarrow T$ false".

### Example 2.3 (Product of squares is a square) · p. 11 {#ex-2-3}

$n$ is a *square* if $n = m \cdot m$ for some integer $m$. If $a$ and $b$ are squares, so is $a \cdot b$:

$$ a = u \cdot u,\ b = v \cdot v \pimp a \cdot b = (u \cdot u)(v \cdot v) \pimp a \cdot b = (u \cdot v)(u \cdot v). $$

A proof as a chain of steps $\pimp$, each justified by a definition or a law (here commutativity and associativity).

### Example 2.4 (A false proof: all lines meet in one point) · p. 12 {#ex-2-4}

"Claim": any $n$ pairwise non-parallel lines $\ell_1, \ldots, \ell_n$ in the plane have a common point, "proved" by induction from $n = 2$: lines $\ell_1, \ldots, \ell_n$ meet in $P$, lines $\ell_1, \ldots, \ell_{n-1}, \ell_{n+1}$ meet in $Q$, and $\ell_1, \ell_{n-1}$ both contain $P$ and $Q$, so $P = Q$.

Something must be wrong. What? Intuition can mislead; proofs need care.

### Example 2.5 (A "proof" that 2 = 1) · p. 12 {#ex-2-5}

Presented in the lecture.

### Example 2.6 (Example 2.2 with all steps explicit) · p. 13 {#ex-2-6}

In the lecture, the proof of Example 2.2 is written as a configuration of explicit implications, where each step may use several already proved statements (e.g. $S_1 \pimp S_3$, then "$S_3$ and $S_5$" $\pimp S_6$, …, until $T$).

#### Two meanings of ⟹ (2.2.3)

$S \Longrightarrow T$ is a statement; $S \pimp T$ means $T$ follows from $S$ by a proof step (and then $S \Longrightarrow T$ is true, but not conversely).

### Definition 2.2 (Proof, informal) · p. 13 {#def-2-2}

*(Informal.)* A *proof* of a statement $S$ is a sequence of simple, easily verifiable, consecutive steps. It starts from axioms (postulated to be true) and known, previously proved facts. Each step applies a derivation rule to a few already proven statements and yields a newly proved statement; the final step yields $S$.

#### Proofs in this course (2.2.8)

Levels of detail: *proof sketch* (non-obvious ideas only), *complete proof* (every definition and rule used is stated), *formal proof* (entirely in a proof calculus, Chapter 6).

## 2.3 A First Introduction to Propositional Logic

### Definition 2.3 (Logical values) · p. 16 {#def-2-3}

The logical values (constants) "true" and "false" are denoted $1$ and $0$. They are not the numbers $1$ and $0$.

### Definition 2.4 (Negation, conjunction, disjunction) · p. 16 {#def-2-4}

For propositional symbols $A, B$:

1. the *negation* (NOT) $\lnot A$ is true iff $A$ is false;
2. the *conjunction* (AND) $A \land B$ is true iff both $A$ and $B$ are true;
3. the *disjunction* (OR) $A \lor B$ is true iff $A$ or $B$ (or both) are true.

So $\lnot$ is a function $\set{0, 1} \to \set{0, 1}$ and $\land, \lor$ are functions $\set{0, 1} \times \set{0, 1} \to \set{0, 1}$, given by function tables. Further operators, defined by their tables right after:

| $A$ | $B$ | $A \land B$ | $A \lor B$ | $A \to B$ | $A \leftrightarrow B$ |
|:-:|:-:|:-:|:-:|:-:|:-:|
| 0 | 0 | 0 | 0 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 0 |
| 1 | 0 | 0 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 1 | 1 |

$A \to B$ is false only if $A$ is true and $B$ false; it has the same table as $\lnot A \lor B$. Convention: $\lnot$ binds stronger than everything else; otherwise parentheses are written out.

### Definition 2.5 (Formula) · p. 17 {#def-2-5}

A correctly formed expression built from propositional symbols $A, B, C, \ldots$ and logical operators is a *formula* (of propositional logic). A formula with $k$ symbols can be read as a function $\set{0, 1}^k \to \set{0, 1}$, fully described by its function table.

### Example 2.7 (Implication in everyday language) · p. 17 {#ex-2-7}

"If student $X$ reads the notes and solves the exercises ($A$), then $X$ gets a good grade ($B$)." Saying $A \to B$ is true does not claim $A$ is true, and does not exclude $B$ being true when $A$ is false. It only excludes $B$ false while $A$ is true.

### Definition 2.6 (Equivalence) · p. 19 {#def-2-6}

Two formulas $F$ and $G$ are *equivalent*, $F \equiv G$, if they correspond to the same function, i.e. their truth values agree for every truth assignment to the symbols occurring in $F$ or $G$.

Examples: $\land$ and $\lor$ are commutative and associative (so $A \land B \land C$ is written without parentheses), $\lnot(\lnot A) \equiv A$, and de Morgan: $\lnot(A \lor B) \equiv \lnot A \land \lnot B$, $\lnot(A \land B) \equiv \lnot A \lor \lnot B$. In particular $\lnot$ and $\land$ suffice to express every function.

### Example 2.8 (Two forms of the biconditional) · p. 19 {#ex-2-8}

$$ A \leftrightarrow B \equiv (A \to B) \land (B \to A) \equiv (A \land B) \lor (\lnot A \land \lnot B). $$

### Example 2.9 (A more complicated equivalence) · p. 19 {#ex-2-9}

$$ (A \land \lnot B) \lor (B \land \lnot C) \equiv (A \lor B) \land \lnot(B \land C). $$

Exercise: verify with truth tables.

### Example 2.10 (A distributive law) · p. 20 {#ex-2-10}

$$ (A \land B) \lor C \equiv (A \lor C) \land (B \lor C). $$

### Lemma 2.1 (Basic equivalences) · p. 20 {#lem-2-1}

1. $A \land A \equiv A$ and $A \lor A \equiv A$ (idempotence);
2. $A \land B \equiv B \land A$ and $A \lor B \equiv B \lor A$ (commutativity);
3. $(A \land B) \land C \equiv A \land (B \land C)$ and $(A \lor B) \lor C \equiv A \lor (B \lor C)$ (associativity);
4. $A \land (A \lor B) \equiv A$ and $A \lor (A \land B) \equiv A$ (absorption);
5. $A \land (B \lor C) \equiv (A \land B) \lor (A \land C)$ (first distributive law);
6. $A \lor (B \land C) \equiv (A \lor B) \land (A \lor C)$ (second distributive law);
7. $\lnot\lnot A \equiv A$ (double negation);
8. $\lnot(A \land B) \equiv \lnot A \lor \lnot B$ and $\lnot(A \lor B) \equiv \lnot A \land \lnot B$ (de Morgan's rules).

### Definition 2.7 (Logical consequence) · p. 20 {#def-2-7}

$G$ is a *logical consequence* of $F$ (German: logische Folgerung), written $F \models G$, if for every truth assignment to the symbols occurring in $F$ or $G$: whenever $F$ has truth value $1$, so does $G$.

Intuition: as functions, "$F \le G$". Two formulas are equivalent iff each is a logical consequence of the other: $F \equiv G \Longleftrightarrow F \models G$ and $G \models F$.

### Example 2.11 (AND implies OR) · p. 20 {#ex-2-11}

$$ A \land B \models A \lor B. $$

### Example 2.12 (Consequence without equivalence) · p. 20 {#ex-2-12}

Comparing truth tables:

$$ (A \land B) \lor (A \land C) \models \lnot B \to (A \lor C), $$

but the two formulas are not equivalent.

### Example 2.13 (Implication is transitive) · p. 21 {#ex-2-13}

$$ (A \to B) \land (B \to C) \models A \to C. $$

### Example 2.14 (Lifting to formulas) · p. 21 {#ex-2-14}

Equivalences and consequences remain valid when the symbols $A, B, C, \ldots$ are replaced by arbitrary formulas $F, G, H, \ldots$ (stated without proof, analogous to arithmetic identities). From Example 2.13, for all formulas $F, G, H$:

$$ (F \to G) \land (G \to H) \models F \to H. $$

### Definition 2.8 (Tautology) · p. 22 {#def-2-8}

A formula $F$ is a *tautology* or *valid* (German: Tautologie, allgemeingültig) if it is true for every truth assignment of its symbols. Notation: $\models F$, also $F \equiv \top$.

### Example 2.15 (Two tautologies) · p. 22 {#ex-2-15}

$A \lor \lnot A$ and $(A \land (A \to B)) \to B$ are tautologies.

### Definition 2.9 (Satisfiable) · p. 22 {#def-2-9}

A formula $F$ is *satisfiable* (German: erfüllbar) if it is true for at least one truth assignment of its symbols, and *unsatisfiable* otherwise. Notation for unsatisfiable: $F \equiv \bot$. For every $F$: $F \lor \lnot F \equiv \top$ and $F \land \lnot F \equiv \bot$.

### Example 2.16 (Satisfiable vs. unsatisfiable) · p. 22 {#ex-2-16}

$(A \land \lnot A) \land (B \lor C)$ is unsatisfiable; $A \land B$ is satisfiable.

### Lemma 2.2 (Tautology vs. unsatisfiable) · p. 22 {#lem-2-2}

A formula $F$ is a tautology if and only if $\lnot F$ is unsatisfiable.

### Lemma 2.3 (Tautology vs. logical consequence) · p. 22 {#lem-2-3}

For any formulas $F$ and $G$: $F \to G$ is a tautology if and only if $F \models G$.

Proof idea: both say that no truth assignment gives $F$ the value $1$ and $G$ the value $0$.

## 2.4 A First Introduction to Predicate Logic

### Definition 2.10 (Predicate) · p. 23 {#def-2-10}

Let $U$ be a non-empty set, the *universe*. A *$k$-ary predicate* $P$ on $U$ (German: Prädikat) is a function $U^k \to \set{0, 1}$: it assigns to every list $(x_1, \ldots, x_k)$ of elements of $U$ the value true ($1$) or false ($0$).

Examples on $U = \N$: unary $\mathrm{prime}(x)$, $\mathrm{even}(x)$, $\mathrm{odd}(x)$; binary $\mathrm{less}(x, y)$, usually written infix as $x \lt y$. Predicate logic also uses functions on $U$ (e.g. $\mathrm{add}$, $\mathrm{mult}$) and constants (fixed elements of $U$), so $\mathrm{less}(\mathrm{add}(x, 3), \mathrm{add}(x, 5))$ is $x + 3 \lt x + 5$.

### Definition 2.11 (Quantifiers) · p. 24 {#def-2-11}

For a universe $U$ and a predicate $P(x)$:

- $\forall x\thinspace P(x)$ means: $P(x)$ is true for all $x$ in $U$;
- $\exists x\thinspace P(x)$ means: $P(x)$ is true for some $x$ in $U$, i.e. there exists an $x \in U$ for which $P(x)$ is true.

More generally, for a formula $F$ in a variable $x$, $\forall x\thinspace F$ is true iff $F$ is true for all $x \in U$, and $\exists x\thinspace F$ is true iff $F$ is true for some $x \in U$. A condition on $x$ can be written after the quantifier: $\forall x \ge 5 : (x^2 \ge 25)$ abbreviates $\forall x\thinspace ((x \ge 5) \to (x^2 \ge 25))$.

### Example 2.17 (Truth depends on the universe) · p. 25 {#ex-2-17}

For $U = \N$: $\forall x\thinspace (x \ge 0)$ is true, $\forall x\thinspace (x \ge 2)$ is false, and $\exists x\thinspace (x + 5 = 3)$ is false (it would be true over $\Z$). The variable name is irrelevant: $\exists x\thinspace (x + 5 = 3) \equiv \exists y\thinspace (y + 5 = 3)$. For $U = \R$, $\forall x\thinspace (x \ge 0)$ is false.

### Example 2.18 (No smallest element) · p. 25 {#ex-2-18}

$\forall x\thinspace \exists y\thinspace (y \lt x)$ says there is no smallest element. True for $\Z$ and $\R$, false for $\N$.

### Example 2.19 (Defining prime) · p. 25 {#ex-2-19}

On $U = \N$:

$$ \mathrm{prime}(x) \defiff x \gt 1 \land \forall y\thinspace \forall z\thinspace \big((yz = x) \to ((y = 1) \lor (z = 1))\big). $$

The symbol $\defiff$ means "is defined as equivalent to".

### Example 2.20 (Fermat's last theorem) · p. 26 {#ex-2-20}

Over the universe $\N \setminus \set{0}$:

$$ \lnot \big(\exists x\thinspace \exists y\thinspace \exists z\thinspace \exists n\thinspace (n \ge 3 \land x^n + y^n = z^n)\big). $$

### Example 2.21 (Infinitely many primes, as a formula) · p. 26 {#ex-2-21}

"For every natural number there is a larger prime":

$$ \forall x\thinspace \exists y\thinspace \big(y \gt x \land \mathrm{prime}(y)\big), $$

i.e. there is no largest prime. Over $\N$ one often writes $m, n, k$: $\forall m\thinspace \exists n\thinspace (n \gt m \land \mathrm{prime}(n))$.

### Example 2.22 (Multiplicative inverses in R) · p. 26 {#ex-2-22}

For $U = \R$: what does $\forall x\thinspace \big(x = 0 \lor \exists y\thinspace (xy = 1)\big)$ mean, and does it correspond to a true statement?

### Example 2.23 (Density) · p. 26 {#ex-2-23}

What does $\forall x\thinspace \forall y\thinspace \big((x \lt y) \to \exists z\thinspace ((x \lt z) \land (z \lt y))\big)$ mean, and for which universes is it true (or false)?

#### Interpretation, tautologies, satisfiability (2.4.5–2.4.6)

Whether a formula is true depends on its *interpretation* (universe, meaning of predicate and function symbols). E.g. over $\N$ with $P(x)$ = "$4 \mid x$", $\forall x\thinspace (P(x) \to Q(x))$ is false for $Q$ = "odd" and true for $Q$ = "even". Interpretation, satisfiability and tautology for predicate logic are defined precisely in Chapter 6; informally, $F$ is satisfiable if some interpretation makes it true, a tautology if every interpretation does.

### Example 2.24 (Equivalences and consequences in predicate logic) · p. 27 {#ex-2-24}

Example 2.22 rewritten equivalently:

$$ \forall x\thinspace \big(x = 0 \lor \exists y\thinspace (xy = 1)\big) \equiv \forall x\thinspace \big(\lnot(x = 0) \to \exists y\thinspace (xy = 1)\big). $$

Identical quantifiers commute: $\exists x\thinspace \exists y\thinspace P(x, y) \equiv \exists y\thinspace \exists x\thinspace P(x, y)$ and likewise for $\forall$. Since the universe is non-empty, $\forall x\thinspace P(x) \models \exists x\thinspace P(x)$.

#### Some useful rules (2.4.8)

- $\forall x\thinspace P(x) \land \forall x\thinspace Q(x) \equiv \forall x\thinspace (P(x) \land Q(x))$;
- $\exists x\thinspace (P(x) \land Q(x)) \models \exists x\thinspace P(x) \land \exists x\thinspace Q(x)$, but not conversely: $\exists x\thinspace P(x) \land \exists x\thinspace Q(x) \nmodels \exists x\thinspace (P(x) \land Q(x))$;
- $\lnot \forall x\thinspace P(x) \equiv \exists x\thinspace \lnot P(x)$ and $\lnot \exists x\thinspace P(x) \equiv \forall x\thinspace \lnot P(x)$;
- $\exists y\thinspace \forall x\thinspace P(x, y) \models \forall x\thinspace \exists y\thinspace P(x, y)$, but $\forall x\thinspace \exists y\thinspace P(x, y) \nmodels \exists y\thinspace \forall x\thinspace P(x, y)$.

## 2.5 Logical Formulas vs. Mathematical Statements

### Example 2.25 (Formulas as statements under a fixed interpretation) · p. 29 {#ex-2-25}

A formula is a mathematical statement only once its interpretation is fixed. Over $\N$ with the usual $\lt$ and $\gt$: $\exists n\thinspace (n \lt 4 \land n \gt 5)$ is false, and $\forall n\thinspace (n \gt 0 \to \exists m\thinspace (m \lt n))$ is true.

#### Statements about formulas (2.5.2)

Statements *about* formulas ("$F$ is valid", "$F$ is unsatisfiable", "$F \models G$") are mathematical statements, e.g.

$$ F \text{ is valid} \Longrightarrow G \text{ is valid}. \qquad (2.1) $$

### Lemma 2.4 (Logical consequence vs. validity) · p. 29 {#lem-2-4}

For any two formulas $F$ and $G$: if $F \models G$, then statement (2.1) is true.

Note: the converse is generally false.

## 2.6 Some Proof Patterns

### Definition 2.12 (Composition of implications) · p. 30 {#def-2-12}

If $S \Longrightarrow T$ and $T \Longrightarrow U$ are both true, conclude that $S \Longrightarrow U$ is true.

### Lemma 2.5 (Soundness of composition) · p. 30 {#lem-2-5}

$$ (A \to B) \land (B \to C) \models A \to C. $$

Proof: compare truth tables (this is Example 2.13).

### Definition 2.13 (Direct proof) · p. 30 {#def-2-13}

A *direct proof* of $S \Longrightarrow T$ assumes $S$ and proves $T$ under this assumption.

### Definition 2.14 (Indirect proof) · p. 30 {#def-2-14}

An *indirect proof* of $S \Longrightarrow T$ assumes that $T$ is false and proves, under this assumption, that $S$ is false.

### Lemma 2.6 (Soundness of indirect proofs) · p. 30 {#lem-2-6}

$$ \lnot B \to \lnot A \models A \to B. $$

Proof: even $\lnot B \to \lnot A \equiv A \to B$ holds (identical truth tables).

### Example 2.26 (If x is irrational, so is its square root) · p. 30 {#ex-2-26}

Claim: if $x \gt 0$ is irrational, then $\sqrt{x}$ is irrational. Indirectly, prove "$\sqrt{x}$ rational $\Longrightarrow x$ rational": if $\sqrt{x} = m/n$ with $m, n \in \Z$, then $x = m^2/n^2$ is rational.

### Definition 2.15 (Modus ponens) · p. 31 {#def-2-15}

A proof of $S$ by *modus ponens* has three steps:

1. find a suitable mathematical statement $R$;
2. prove $R$;
3. prove $R \Longrightarrow S$.

### Lemma 2.7 (Soundness of modus ponens) · p. 31 {#lem-2-7}

$$ A \land (A \to B) \models B. $$

### Definition 2.16 (Case distinction) · p. 31 {#def-2-16}

A proof of $S$ by *case distinction* has three steps:

1. find a finite list $R_1, \ldots, R_k$ of statements (the cases);
2. prove that at least one $R_i$ is true (at least one case occurs);
3. prove $R_i \Longrightarrow S$ for $i = 1, \ldots, k$.

For $k = 1$ this is modus ponens.

### Lemma 2.8 (Soundness of case distinction) · p. 31 {#lem-2-8}

For every $k$:

$$ (A_1 \lor \cdots \lor A_k) \land (A_1 \to B) \land \cdots \land (A_k \to B) \models B. $$

Proof: truth table for fixed $k$; for general $k$ by induction.

### Example 2.27 (Fourth powers modulo 5) · p. 32 {#ex-2-27}

Claim: for every $n \in \N$ not divisible by $5$, $n^4$ is one more than a multiple of $5$. Write $n = 5k + c$ with $1 \le c \le 4$; expanding $(5k + c)^4$ binomially, every term except $c^4$ is divisible by $5$. So it suffices to check the four cases $c^4 = 1, 16, 81, 256$, each $\equiv_5 1$. (Later: holds for every odd prime in place of $5$.)

### Definition 2.17 (Proof by contradiction) · p. 32 {#def-2-17}

A *proof by contradiction* of $S$ has three steps:

1. find a suitable mathematical statement $T$;
2. prove that $T$ is false;
3. assume that $S$ is false and prove from this that $T$ is true (a contradiction).

Often one simply derives consequences of "$S$ is false" until an obviously false statement $T$ appears; then step 2 needs no proof.

### Lemma 2.9 (Soundness of proof by contradiction) · p. 32 {#lem-2-9}

$$ (\lnot A \to B) \land \lnot B \models A. $$

Note: since $\lnot A \to B \equiv A \lor B$, equivalently $(A \lor B) \land \lnot B \models A$: prove that $S$ or $T$ holds, and that $T$ is false.

### Example 2.28 (Square root of 2 is irrational) · p. 33 {#ex-2-28}

Assume $\sqrt{2}$ is rational, i.e. $\exists m\thinspace \exists n\thinspace (m^2 = 2n^2 \land \gcd(m, n) = 1)$. For arbitrary $m, n$:

$$ m^2 = 2n^2 \pimp m \text{ even} \pimp 4 \mid m^2 = 2n^2 \pimp 2 \mid n^2 \pimp n \text{ even} \pimp \gcd(m, n) \ge 2. $$

So the assumption implies $\exists m\thinspace \exists n\thinspace (\gcd(m, n) \ge 2 \land \gcd(m, n) = 1)$, a false statement $T$.

### Definition 2.18 (Existence proof) · p. 34 {#def-2-18}

Let $X$ be a universe of parameters and $S_x$ a statement for each $x \in X$. An *existence proof* proves that $S_x$ is true for at least one $x \in X$. It is *constructive* if it exhibits an $a$ with $S_a$ true, otherwise *non-constructive*.

### Example 2.29 (Prime triple n − 10, n, n + 10) · p. 34 {#ex-2-29}

$\exists n\thinspace \big(\mathrm{prime}(n) \land \mathrm{prime}(n - 10) \land \mathrm{prime}(n + 10)\big)$, proved constructively with $n = 13$ ($3, 13, 23$).

### Example 2.30 (Infinitely many primes, non-constructively) · p. 34 {#ex-2-30}

Show $\forall m\thinspace \exists p\thinspace (\mathrm{prime}(p) \land p \gt m)$. Fix $m$. No $k$ with $2 \le k \le m$ divides $m! + 1$, but $m! + 1 \ge 2$ has some prime divisor $p$, so $p \gt m$. Non-constructive: $p$ is only shown to exist (and is generally not $m! + 1$ itself).

### Theorem 2.10 (Pigeonhole principle) · p. 35 {#thm-2-10}

If a set of $n$ objects is partitioned into $k \lt n$ sets, then at least one of these sets contains at least $\lceil n/k \rceil$ objects. (German: Schubfachprinzip.)

Proof by contradiction: if every set had at most $\lceil n/k \rceil - 1$ objects, the total would be at most $k(\lceil n/k \rceil - 1) \lt k \cdot \frac{n}{k} = n$.

### Example 2.31 (Birthdays in the same month) · p. 35 {#ex-2-31}

Among $100$ people, at least $9$ share their birth month: $n = 100$, $k = 12$, $\lceil 100/12 \rceil = 9$.

### Example 2.32 (A divides B within a subset) · p. 35 {#ex-2-32}

Every $A \subseteq \set{1, 2, \ldots, 2n}$ with $|A| = n + 1$ contains distinct $a, b$ with $a \mid b$. Write each $a_i = 2^{e_i} u_i$ with $u_i$ odd; there are only $n$ odd values $1, 3, \ldots, 2n - 1$, so two elements share the odd part, and the one with fewer factors $2$ divides the other. Tight: $\set{n, n + 1, \ldots, 2n - 1}$ has no such pair.

### Example 2.33 (Monotone subsequences) · p. 35 {#ex-2-33}

Every sequence of $m^2 + 1$ distinct numbers contains an increasing or a decreasing subsequence of length $m + 1$. (A subsequence is $a_{i_1}, \ldots, a_{i_k}$ with $i_1 \lt \cdots \lt i_k$.)

Proof by contradiction: label position $\ell$ with $(i_\ell, d_\ell)$, the lengths of the longest increasing/decreasing subsequence starting there. If all $i_\ell, d_\ell \le m$, there are only $m^2$ labels, so two positions $s \lt t$ have the same label. If $a_s \lt a_t$, prepending $a_s$ to the increasing subsequence at $t$ gives $i_s \ge i_t + 1$; symmetric if $a_s \gt a_t$.

### Definition 2.19 (Proof by counterexample) · p. 36 {#def-2-19}

Let $X$ be a universe of parameters and $S_x$ a statement for each $x \in X$. A *proof by counterexample* proves that $S_x$ is not true for all $x \in X$ by exhibiting an $a$ (the *counterexample*) such that $S_a$ is false. It is a special constructive existence proof.

### Example 2.34 (n² − n + 41) · p. 36 {#ex-2-34}

$\forall n\thinspace \mathrm{prime}(n^2 - n + 41)$ holds for $n = 1, 2, 3, \ldots$ for a long time, but is false: $a = 41$ gives $41^2 - 41 + 41 = 41^2$.

### Example 2.35 (Sums of three squares) · p. 36 {#ex-2-35}

"Every integer $n \ge 10$ is a sum of at most three squares", i.e. $\forall n\thinspace \big(n \ge 10 \to \exists x\thinspace \exists y\thinspace \exists z\thinspace (n = x^2 + y^2 + z^2)\big)$, is false: $n = 15$ is a counterexample.

### Theorem 2.11 (Induction) · p. 37 {#thm-2-11}

For the universe $\N$ and any unary predicate $P$:

$$ P(0) \land \forall n\thinspace (P(n) \to P(n + 1)) \Longrightarrow \forall n\thinspace P(n). $$

Note: a *proof by induction* of $\forall n\thinspace P(n)$: (1) *basis step* (German: Verankerung) prove $P(0)$; (2) *induction step* prove $P(n) \Longrightarrow P(n + 1)$ for arbitrary $n$. Over $\set{k, k + 1, \ldots}$ the basis is $P(k)$. (One of the Peano axioms; here stated as a theorem.)

### Example 2.36 (Geometric sum) · p. 37 {#ex-2-36}

$\sum_{i=0}^{n} 2^i = 2^{n+1} - 1$ for all $n$. Basis: $2^0 = 1 = 2^1 - 1$. Step:

$$ \sum_{i=0}^{n+1} 2^i = (2^{n+1} - 1) + 2^{n+1} = 2^{(n+1)+1} - 1. $$

### Example 2.37 (Postage with 4- and 5-cent stamps) · p. 37 {#ex-2-37}

$1, 2, 3, 6, 7, 11$ cents are impossible; every amount $\ge 15$ is possible. Let $P(n)$: "$n + 15$ is a sum of 4s and 5s". $P(0)$: $15 = 5 + 5 + 5$. Step, by case distinction: if the decomposition of $n + 15$ uses a $4$, replace it by a $5$; otherwise it has at least three $5$s, replace them by four $4$s. Then apply Theorem 2.11.
