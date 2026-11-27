package dailygrind.checkout;

import java.util.ArrayList;
import java.util.List;

/** The old payment provider's client library. It predates the checkout, and we cannot change it. */
public final class LegacyPaymentGateway {
    public static final int APPROVED = 0;
    public static final int DECLINED = 1;
    public static final int CARD_EXPIRED = 2;
    public static final int PROVIDER_ERROR = 3;

    private final List<String> journal = new ArrayList<>();
    private int approvals;

    /**
     * Submits a payment. The amount is text in dollars with exactly two decimals, such as "4.50".
     * Returns one of the result codes above.
     */
    public int submit(String currency, String dollars, String cardToken) {
        if (!dollars.matches("\\d+\\.\\d{2}")) {
            throw new IllegalArgumentException("the amount must look like 4.50, not " + dollars);
        }
        journal.add(currency + " " + dollars + " " + cardToken);
        if (cardToken.startsWith("tok_declined")) {
            return DECLINED;
        }
        if (cardToken.startsWith("tok_expired")) {
            return CARD_EXPIRED;
        }
        if (cardToken.startsWith("tok_outage")) {
            return PROVIDER_ERROR;
        }
        approvals++;
        return APPROVED;
    }

    /** The provider's reference for the most recent approved payment, such as "LGW-1". */
    public String lastReference() {
        return "LGW-" + approvals;
    }

    /** Every submission so far, oldest first. The provider's test mode keeps this list. */
    public List<String> journal() {
        return List.copyOf(journal);
    }
}
