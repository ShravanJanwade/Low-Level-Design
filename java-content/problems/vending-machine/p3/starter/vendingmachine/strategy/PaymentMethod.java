package vendingmachine.strategy;

/** A way to pay for one product without coins, such as a prepaid card. The customer picks it at the machine. */
public interface PaymentMethod {
    /** Takes exactly this many cents, or throws PaymentDeclinedException and takes nothing. */
    void charge(long cents);
}
