package dailygrind.checkout;

/** Sells two lattes at the kiosk; the second card is declined and its latte goes back on the shelf. */
public class Main {
    public static void main(String[] args) {
        Inventory inventory = new Inventory();
        inventory.restock("latte", 2);
        PaymentGateway payments = new PaymentGateway();
        payments.addCard("card-ana", 1_000);
        payments.addCard("card-ben", 100);
        Notifier notifier = new Notifier();

        Kiosk kiosk = new Kiosk(new CheckoutFacade(inventory, payments, notifier));
        System.out.println(kiosk.order("ana", "latte", 450, "card-ana"));
        System.out.println(kiosk.order("ben", "latte", 450, "card-ben"));
        System.out.println("lattes left: " + inventory.count("latte"));
        System.out.println(notifier.sent());
    }
}
