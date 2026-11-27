package dailygrind.notify;

/** Ana hears about her latte by email. Ben would rather get a text message. */
public class Main {
    public static void main(String[] args) {
        Customer ana = new Customer("Ana", "ana@example.com", null);
        EmailNotifier email = new EmailNotifier();
        new OrderService(email).orderReady(ana, "latte");
        email.sent().forEach(System.out::println);
    }
}
