package dailygrind.screens;

import java.util.function.Consumer;

/** A welcome screen shows the day's first order, then unsubscribes itself mid-announcement. */
public class Main {
    public static void main(String[] args) {
        OrderScreens screens = new OrderScreens();
        screens.subscribe(order -> System.out.println("Kitchen: " + order));
        screens.subscribe(
                new Consumer<>() {
                    @Override
                    public void accept(String order) {
                        System.out.println("Welcome screen, first order only: " + order);
                        screens.unsubscribe(this); // safe: the loop walks the old array
                    }
                });

        screens.announce("latte for Maya");
        screens.announce("mocha for Sam");
    }
}
