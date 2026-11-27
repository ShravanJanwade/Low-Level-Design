package dailygrind.bakery;

/** Sells croissants, then replays on one thread what happens when two sellers want the last one. */
public class Main {
    public static void main(String[] args) {
        CroissantStock stock = new CroissantStock(3);
        Till till = new Till(stock);
        OrderApp app = new OrderApp(stock);

        System.out.println("The till sells one: " + till.sellCroissant());
        System.out.println("The app sells one: " + app.preOrderCroissant());
        System.out.println("Left: " + stock.left());

        // Both now sell the last one at the same moment, replayed here step by step:
        boolean tillSeesOne = stock.left() > 0; // the till checks
        boolean appSeesOne = stock.left() > 0; // the app checks before the till has taken it
        if (tillSeesOne) {
            stock.takeOne();
        }
        if (appSeesOne) {
            stock.takeOne();
        }
        System.out.println("Both saw one left and both took it. Left: " + stock.left());
    }
}
