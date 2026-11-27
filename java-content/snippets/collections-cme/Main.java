import java.util.ArrayList;
import java.util.ConcurrentModificationException;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> orders = new ArrayList<>(List.of("latte", "tea", "mocha", "tea"));
        try {
            for (String order : orders) {
                if (order.equals("latte")) {
                    orders.remove(order);
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("Caught " + e.getClass().getSimpleName());
        }
        orders.removeIf(order -> order.equals("tea"));
        System.out.println(orders);
    }
}
