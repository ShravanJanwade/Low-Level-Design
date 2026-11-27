import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> order = new ArrayList<>();
        order.add("latte");
        List<String> copy = order;
        copy.add("scone");
        System.out.println(order.size());
        System.out.println(order == copy);
    }
}
