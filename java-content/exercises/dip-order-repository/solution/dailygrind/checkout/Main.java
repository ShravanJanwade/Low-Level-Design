package dailygrind.checkout;

/** Ana orders five lattes; the fifth one is free. Main picks the storage and hands it in. */
public class Main {
    public static void main(String[] args) {
        OrderRepository database = new MySqlOrderDatabase("jdbc:mysql://grind-db/cafe");
        OrderService service = new OrderService(database);

        StringBuilder prices = new StringBuilder();
        for (int i = 1; i <= 5; i++) {
            prices.append(' ').append(service.placeOrder("Ana", "latte", 450).priceCents());
        }
        System.out.println("Ana's five lattes:" + prices);
        System.out.println("Ana spent " + service.totalSpentBy("Ana") + " cents");
    }
}
