package dailygrind.cafe;

/** A closed set of payment methods: only the classes listed after permits may implement it. */
public sealed interface PaymentMethod permits CardPayment, CashPayment {
    String charge(long cents);
}
