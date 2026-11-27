package dailygrind.payments;

/** Tells the barista what to do once the card terminal answers. */
public class Till {
    public String nextStep(PaymentResult result) {
        if (result.status().equals("APPROVED")) {
            return "Start the drink";
        } else if (result.status().equals("DECLINED")) {
            return "Ask for another card";
        }
        return "Wait for the bank";
    }
}
