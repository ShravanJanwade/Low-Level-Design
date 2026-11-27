public class Main {
    enum Status { FREE, OCCUPIED }

    static final class Table {
        private static final int SEATS = 4;
        private Status status = Status.FREE;

        void seat(int party) {
            if (status != Status.FREE) {
                throw new IllegalStateException("table is " + status);
            }
            if (party > SEATS) {
                throw new IllegalArgumentException("party of " + party + " is too big");
            }
            System.out.println("seated " + party);
            status = Status.OCCUPIED;
        }
    }

    public static void main(String[] args) {
        Table table = new Table();
        try {
            table.seat(6);
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
        table.seat(2);
        try {
            table.seat(3);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
        System.out.println(table.status);
    }
}
