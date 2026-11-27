package dailygrind.orders;

import java.util.List;

/** Walks three orders through their statuses, then shows the board above the counter. */
public class Main {
    public static void main(String[] args) {
        Order latte = new Order("A-17");
        latte.moveTo(OrderStatus.PAID);
        latte.moveTo(OrderStatus.READY);
        System.out.println(latte.id() + ": " + latte.status().label());

        try {
            latte.moveTo(OrderStatus.PAID);
        } catch (IllegalStateException e) {
            System.out.println("Rejected: " + e.getMessage());
        }

        Order mocha = new Order("A-18");
        mocha.moveTo(OrderStatus.CANCELLED);
        Order tea = new Order("A-19");

        System.out.println("After PLACED: " + OrderStatus.PLACED.allowedNext());
        System.out.println(new StatusBoard().countByStatus(List.of(latte, mocha, tea)));
    }
}
