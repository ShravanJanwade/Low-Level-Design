package dailygrind.edits;

/** Edits one order at the till, then undoes and redoes some of the edits. */
public class Main {
    public static void main(String[] args) {
        Order order = new Order();
        EditHistory history = new EditHistory();
        history.run(new AddItem(order, new OrderLine("Latte", Size.MEDIUM)));
        history.run(new AddItem(order, new OrderLine("Mocha", Size.SMALL)));
        history.run(new ChangeSize(order, 0, Size.LARGE));
        System.out.println("Edited: " + order.lines());
        history.undo();
        System.out.println("Undo: " + order.lines());
        history.run(new RemoveItem(order, 1));
        System.out.println("Removed: " + order.lines());
        history.undo();
        history.undo();
        System.out.println("Undo twice: " + order.lines());
        history.redo();
        System.out.println("Redo: " + order.lines());
    }
}
