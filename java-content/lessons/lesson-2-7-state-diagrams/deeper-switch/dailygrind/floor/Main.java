package dailygrind.floor;

/** The switch-expression table rejects the same events as the if-check version. */
public class Main {
    public static void main(String[] args) {
        Table table = new Table(3);
        table.seat();
        table.leave();
        try {
            table.seat();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        table.clean();
        System.out.println(table.status());
    }
}
