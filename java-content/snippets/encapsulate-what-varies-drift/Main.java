public class Main {
    static long checkoutFee(String channel, int drinks) {
        return switch (channel) {
            case "TO_GO" -> 30L * drinks;
            case "DELIVERY" -> 299;
            default -> 0;
        };
    }

    static long receiptFee(String channel, int drinks) {
        return switch (channel) {
            case "TO_GO" -> 25L * drinks;
            case "DELIVERY" -> 299;
            default -> 0;
        };
    }

    public static void main(String[] args) {
        System.out.println("charged " + checkoutFee("TO_GO", 2));
        System.out.println("receipt " + receiptFee("TO_GO", 2));
        System.out.println("charged " + checkoutFee("TO-GO", 2));
    }
}
