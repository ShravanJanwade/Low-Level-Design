public class Main {
    enum PaymentType {
        CASH,
        CARD,
        MOBILE_WALLET
    }

    /** Written when there were only cash and card. MOBILE_WALLET was added to the enum later. */
    static long feeCents(long amountCents, PaymentType type) {
        switch (type) {
            case CARD:
                return amountCents * 2 / 100;
            default:
                return 0;
        }
    }

    public static void main(String[] args) {
        long takings = 0;
        for (PaymentType type : PaymentType.values()) {
            takings += 1000 - feeCents(1000, type);
        }
        System.out.println(takings);
    }
}
