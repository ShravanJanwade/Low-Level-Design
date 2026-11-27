import java.util.Arrays;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

/** Records, enums and sealed interfaces, as the types behind one café order. */
public class Main {
    /** Cup sizes: the simplest enum, a closed set of names. */
    enum Size { SMALL, MEDIUM, LARGE }

    /** Where an order is. Each constant has a label and its own body for next(). */
    enum Status {
        PLACED("Order received") {
            @Override
            Status next() {
                return READY;
            }
        },
        READY("Ready at the counter") {
            @Override
            Status next() {
                return COLLECTED;
            }
        },
        COLLECTED("Collected") {
            @Override
            Status next() {
                throw new IllegalStateException("A collected order has no next status");
            }
        };

        private final String label;

        Status(String label) {
            this.label = label;
        }

        String label() {
            return label;
        }

        abstract Status next();
    }

    /** One drink on an order. A record: accessors, equals, hashCode and toString come free. */
    record Line(String drink, Size size, long cents) {
        Line {
            Objects.requireNonNull(drink, "drink");
            Objects.requireNonNull(size, "size");
            if (cents < 0) {
                throw new IllegalArgumentException("cents must not be negative: " + cents);
            }
        }
    }

    /** How an order was paid. Sealed: only the types after permits may implement it. */
    sealed interface Payment permits Card, Cash, Voucher {
        long cents();
    }

    /** Paid by card. */
    record Card(String lastFour, long cents) implements Payment {}

    /** Paid in cash. */
    record Cash(long cents) implements Payment {}

    /** Vouchers reopen the hierarchy: any class may implement this interface. */
    non-sealed interface Voucher extends Payment {}

    /** A gift card, one of many possible vouchers. */
    record GiftCard(String code, long cents) implements Voucher {}

    public static void main(String[] args) {
        Line latte = new Line("latte", Size.LARGE, 540);
        List<Line> order = List.of(
                latte,
                new Line("mocha", Size.SMALL, 480),
                new Line("tea", Size.LARGE, 380));
        System.out.println(latte);
        System.out.println("equal records: " + latte.equals(new Line("latte", Size.LARGE, 540)));
        try {
            new Line("latte", Size.SMALL, -1);
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }

        Map<Size, Integer> cupsBySize = new EnumMap<>(Size.class);
        for (Line line : order) {
            cupsBySize.merge(line.size(), 1, Integer::sum);
        }
        System.out.println("cups by size: " + cupsBySize);

        Status status = Status.PLACED.next();
        Set<Status> open = EnumSet.of(Status.PLACED, Status.READY);
        System.out.println(status + ": " + status.label() + ", still open: " + open.contains(status));
        System.out.println("every status: " + Arrays.toString(Status.values()));

        List<Payment> payments =
                List.of(new Card("4242", 540), new Cash(480), new GiftCard("G-7", 380));
        long paid = 0;
        for (Payment payment : payments) {
            paid += payment.cents();
        }
        System.out.println("paid: " + paid + " cents; Payment is sealed: " + Payment.class.isSealed());
    }
}
