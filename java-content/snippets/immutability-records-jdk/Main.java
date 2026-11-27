import java.math.BigDecimal;

public class Main {
    public static void main(String[] args) {
        BigDecimal total = new BigDecimal("4.50");
        total.add(new BigDecimal("0.75"));
        System.out.println(total);

        String name = "latte";
        name.toUpperCase();
        System.out.println(name);

        StringBuilder order = new StringBuilder("latte");
        order.append(" + shot");
        System.out.println(order);
    }
}
