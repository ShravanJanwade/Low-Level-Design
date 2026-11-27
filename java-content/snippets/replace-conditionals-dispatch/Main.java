import java.util.List;

public class Main {
    abstract static class Fulfillment {
        abstract long feeCents(long subtotalCents);

        int prepMinutes() {
            return 5;
        }

        String summary(long subtotalCents) {
            return feeCents(subtotalCents) + " cents, " + prepMinutes() + " min";
        }
    }

    static final class Pickup extends Fulfillment {
        @Override
        long feeCents(long subtotalCents) {
            return 0;
        }
    }

    static final class Delivery extends Fulfillment {
        @Override
        long feeCents(long subtotalCents) {
            return subtotalCents >= 2000 ? 0 : 300;
        }

        @Override
        int prepMinutes() {
            return 25;
        }
    }

    public static void main(String[] args) {
        List<Fulfillment> ways = List.of(new Pickup(), new Delivery());
        for (Fulfillment way : ways) {
            System.out.println(way.summary(1500));
        }
        Fulfillment big = new Delivery();
        System.out.println(big.summary(2500));
    }
}
