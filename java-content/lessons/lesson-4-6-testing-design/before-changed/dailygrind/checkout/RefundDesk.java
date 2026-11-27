package dailygrind.checkout;

/** Gives money back for a returned order, through a PayFast client it creates for itself. */
public class RefundDesk {
    private final PayFastClient payFast = new PayFastClient();

    public String refund(String reference, long cents) {
        payFast.giveBack(reference, cents);
        return "REFUNDED " + cents + " (" + reference + ")";
    }
}
