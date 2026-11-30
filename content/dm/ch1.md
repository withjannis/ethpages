+++
title = "Introduction and Motivation"
weight = 1

[extra]
chapter = 1
+++

## 1.2 Discrete Mathematics: A Selection of Teasers

### Example 1.1 (Covering a chess board with L-shapes) · p. 2 {#ex-1-1}

Mark one square of a $k \times k$ board. Can the remaining $k^2 - 1$ squares always be covered by non-overlapping L-shaped pieces of three squares? Write $P(k) = 1$ if yes, $P(k) = 0$ if no (a *predicate* on $\N$).

- $P(2) = 1$ trivially; $P(3) = 0$ by counting, since $8$ is not divisible by $3$.
- In general a cover needs $3 \mid k^2 - 1$, i.e. $k^2 \equiv_3 1$, i.e. $k \equiv_3 1$ or $k \equiv_3 2$. Hence $P(k) = 0$ whenever $k \equiv_3 0$.
- $P(4) = 1$ by *case distinction* (corner, edge, interior square); $P(5) = 0$ by *counterexample* (mark a square next to the centre).
- One can show $P(k) = 1 \Longrightarrow P(2k) = 1$, and more generally $P(k) = 1$ and $P(\ell) = 1$ imply $P(k\ell) = 1$.

The point: already this reasoning is a proof, using patterns that Section 2.6 names.

### Example 1.2 (A primality test?) · p. 3 {#ex-1-2}

Is it true that an odd $n$ is prime if and only if $2^{n-1} \equiv_n 1$? The congruence holds for the primes $3, 5, 7, 11, 13, \ldots$ and fails for the first odd composites $9, 15, 21, 25, \ldots$ Whether it is a general test is answered in Chapter 4.

### Example 1.3 (How general is the cancellation law?) · p. 3 {#ex-1-3}

For reals, $ab = ac$ and $a \neq 0$ imply $b = c$. Does the same hold for polynomials over $\R$, for integers modulo $m$ (does $ab \equiv_m ac$ with $a \not\equiv_m 0$ imply $b \equiv_m c$?), or for permutations under composition? What abstraction is behind the law? An algebraic question, treated in Chapter 5.

### Example 1.4 (Polynomial interpolation over a finite domain) · p. 4 {#ex-1-4}

Over $\R$, a polynomial of degree $d$ is determined by its values at any $d + 1$ distinct points. Does this survive over a finite domain? Modulo $5$ there are $5^3 = 125$ polynomials $a_2x^2 + a_1x + a_0$ of degree $\le 2$, and fixing three evaluation points (e.g. $0, 2, 3$) already determines the polynomial: different polynomials give different value lists. The general principle is explained in Chapter 5.

## 1.3 Abstraction: Simplicity and Generality

### Example 1.5 (Breaking a chocolate bar) · p. 5 {#ex-1-5}

A chocolate bar of $6 \times 4 = 24$ pieces is broken along its lines, one piece at a time, without stacking. What is the minimum number of breaks to get all $24$ pieces, and does the strategy (halves first, rows first, short or long lines) matter? Find the abstraction that explains the answer, and another problem with the same abstraction.

### Example 1.6 (Cutting a shape into 9 identical pieces) · p. 5 {#ex-1-6}

Can the shape of Figure 1.1 be cut into $9$ identical pieces? Either way, which abstraction explains the answer, and why do more general instances make it easier to see?

### Example 1.7 (Extending a sequence) · p. 5 {#ex-1-7}

Continue $0, 1, 1, 3, 5, 11, 21, 43, 85, \ldots$ What is the simplest rule that produces it? Finding the simplest explanation of an observation is itself abstraction, and there may be several sensible answers.

### Example 1.8 (Euclid's algorithm, for integers and polynomials) · p. 5 {#ex-1-8}

Euclid's algorithm for $\gcd(a, b)$ repeatedly replaces the pair by (smaller number, remainder of larger divided by smaller) until the remainder is $0$; the last non-zero remainder is the gcd. Essentially the same algorithm works for polynomials, with degree as the size. The common abstraction (Chapter 5): both are *Euclidean domains*, a special kind of integral domain, which is a special kind of ring.
