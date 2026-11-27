public class Main {
    interface PricingStrategy {
        long apply(long subtotalCents);
    }

    public static void main(String[] args) {
        PricingStrategy half = subtotal -> subtotal / 2;
        PricingStrategy fiftyOff = subtotal -> Math.max(subtotal - 50, 0);
        System.out.println(half.apply(999));
        System.out.println(fiftyOff.apply(half.apply(80)));
    }
}
