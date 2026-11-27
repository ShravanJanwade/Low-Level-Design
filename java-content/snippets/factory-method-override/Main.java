/** Three checkouts share finish(); only one of them overrides the factory method. */
public class Main {
    interface Receipt {
        String deliver();
    }

    static class Checkout {
        String finish(long subtotalCents) {
            long totalCents = subtotalCents + subtotalCents / 10;
            return createReceipt(totalCents).deliver();
        }

        Receipt createReceipt(long totalCents) {
            return () -> "printed " + totalCents;
        }
    }

    static final class AppCheckout extends Checkout {
        @Override
        Receipt createReceipt(long totalCents) {
            return () -> "emailed " + totalCents;
        }
    }

    static final class KioskCheckout extends Checkout {}

    public static void main(String[] args) {
        Checkout[] checkouts = {new Checkout(), new AppCheckout(), new KioskCheckout()};
        for (Checkout checkout : checkouts) {
            System.out.println(checkout.finish(400));
        }
    }
}
