package dailygrind.pricing;

/** Ten percent off and ten cents off read differently at the call site, as they should. */
public class Main {
    public static void main(String[] args) {
        System.out.println(Discount.percentOff(10).applyTo(450));
        System.out.println(Discount.centsOff(10).applyTo(450));
    }
}
