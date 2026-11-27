import java.util.ArrayList;
import java.util.List;

public class Main {
    static void replace(List<String> order) {
        order = new ArrayList<>();
        order.add("tea");
    }

    static void append(List<String> order) {
        order.add("muffin");
    }

    public static void main(String[] args) {
        List<String> order = new ArrayList<>();
        order.add("latte");
        replace(order);
        append(order);
        System.out.println(order);
    }
}
