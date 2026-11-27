package dailygrind.stock;

/** Runs a morning of oat milk through the stock room and shows what each listener did. */
public class Main {
    public static void main(String[] args) {
        StockRoom room = new StockRoom();
        MenuBoard board = new MenuBoard();
        ReorderList reorders = new ReorderList();
        room.subscribe(board);
        room.subscribe(reorders);

        room.restock("Oat milk", 5);
        room.use("Oat milk", 3);
        System.out.println("2 left: reorder " + reorders.items() + ", sold out " + board.soldOut());
        room.use("Oat milk", 2);
        System.out.println("0 left: reorder " + reorders.items() + ", sold out " + board.soldOut());

        room.unsubscribe(reorders);
        room.restock("Oat milk", 6);
        System.out.println("6 left: reorder " + reorders.items() + ", sold out " + board.soldOut());
    }
}
