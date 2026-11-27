public class Main {
    private int depth;

    synchronized void pay() {
        depth++;
        record();
        depth--;
    }

    synchronized void record() {
        System.out.println("record runs at depth " + depth + ", holding the lock: " + Thread.holdsLock(this));
    }

    public static void main(String[] args) {
        Main card = new Main();
        card.pay();
        System.out.println("after pay, holding the lock: " + Thread.holdsLock(card));
    }
}
