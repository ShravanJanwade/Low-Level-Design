package dailygrind.receipt;

/** Prints two lines of a receipt. */
public class Main {
    public static void main(String[] args) {
        Receipt receipt = new Receipt();
        System.out.println(receipt.line("Latte", 450));
        System.out.println(receipt.line("Croissant", 325));
    }
}
