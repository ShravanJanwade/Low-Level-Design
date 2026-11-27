package dailygrind.checkout;

/** Ana orders five lattes; the fifth one is free. */
public class Main {
    public static void main(String[] args) {
        OrderService service = new OrderService();

        StringBuilder prices = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            prices.append(' ').append(service.placeOrder("Ana", "latte", 450).priceCents());
        }
        System.out.println("Ana's five lattes:" + prices);
        System.out.println("Ana spent " + service.totalSpentBy("Ana") + " cents");
    }
}
