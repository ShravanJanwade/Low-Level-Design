package dailygrind.counter;

import java.util.ArrayList;
import java.util.List;

/** A barista makes five drinks for a shelf that holds two; a server takes them off. */
public class Main {
    public static void main(String[] args) throws InterruptedException {
        PickupShelf shelf = new PickupShelf(2);
        List<String> drinks = List.of("latte", "mocha", "flat white", "tea", "cocoa");
        List<String> served = new ArrayList<>(); // only the server thread adds, before join

        Thread server =
                new Thread(
                        () -> {
                            try {
                                for (int i = 0; i < drinks.size(); i++) {
                                    served.add(shelf.take());
                                }
                            } catch (InterruptedException e) {
                                Thread.currentThread().interrupt();
                            }
                        });
        server.start();
        for (String drink : drinks) {
            shelf.put(drink); // waits whenever two cups are already on the shelf
        }
        server.join();

        System.out.println("Served in order: " + served);
    }
}
