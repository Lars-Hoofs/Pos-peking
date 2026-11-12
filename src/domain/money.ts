export class Money {
  static readonly zero = new Money(0);

  private constructor(readonly cents: number) {
    if (!Number.isSafeInteger(cents)) {
      throw new RangeError(`An amount must be a whole number of cents, got ${cents}.`);
    }
  }

  static fromCents(cents: number): Money {
    return new Money(cents);
  }

  static fromEuros(euros: number): Money {
    return new Money(Math.round(euros * 100));
  }

  toEuros(): number {
    return this.cents / 100;
  }

  plus(other: Money): Money {
    return new Money(this.cents + other.cents);
  }

  times(factor: number): Money {
    if (!Number.isInteger(factor)) {
      throw new RangeError(`An amount can only be multiplied by a whole number, got ${factor}.`);
    }
    return new Money(this.cents * factor);
  }
}
