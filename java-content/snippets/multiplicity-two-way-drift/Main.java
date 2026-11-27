import java.util.ArrayList;
import java.util.List;

public class Main {
    static final class Customer {
        final String name;
        final List<Order> orders = new ArrayList<>();

        Customer(String name) {
            this.name = name;
        }
    }

    static final class Order {
        Customer customer;

        Order(Customer customer) {
            this.customer = customer;
            customer.orders.add(this);
        }
    }

    public static void main(String[] args) {
        Customer ana = new Customer("Ana");
        Customer ben = new Customer("Ben");
        Order latte = new Order(ana);
        latte.customer = ben;
        System.out.println(latte.customer.name);
        System.out.println(ana.orders.size() + " " + ben.orders.size());
    }
}
