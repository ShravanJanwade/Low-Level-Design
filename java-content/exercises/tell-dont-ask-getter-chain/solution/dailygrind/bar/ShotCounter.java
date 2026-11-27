package dailygrind.bar;

/** Counts the shots a machine has pulled, so the team knows when to service it. */
public final class ShotCounter {
    private int shots;

    public void count() {
        shots++;
    }

    public int shots() {
        return shots;
    }
}
