package dailygrind.stock;

/** Runs a morning of oat milk through a stock room that updates each screen itself. */
public class Main {
    public static void main(String[] args) {
        MenuBoard board = new MenuBoard();
        ReorderList reorders = new ReorderList();
        StockRoom room = new StockRoom(board, reorders);

        room.restock("Oat milk", 5);
        room.use("Oat milk", 3);
        System.out.println("2 left: reorder " + reorders.items() + ", sold out " + board.soldOut());
        room.use("Oat milk", 2);
        System.out.println("0 left: reorder " + reorders.items() + ", sold out " + board.soldOut());
    }
}
