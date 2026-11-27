public class Main {
    static int stamps = 7;

    static void redeem() {
        try {
            if (stamps < 10) {
                throw new IllegalStateException("short by " + (10 - stamps));
            }
            System.out.println("redeemed");
        } finally {
            System.out.println("logged");
        }
    }

    public static void main(String[] args) {
        try {
            redeem();
            System.out.println("served");
        } catch (IllegalStateException e) {
            System.out.println("caught: " + e.getMessage());
        }
    }
}
