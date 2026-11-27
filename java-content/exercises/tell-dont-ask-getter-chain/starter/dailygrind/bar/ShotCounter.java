package dailygrind.bar;

/** Counts the shots a machine has pulled, so the team knows when to service it. */
public class ShotCounter {
    private int shots;

    public int getShots() {
        return shots;
    }

    public void setShots(int shots) {
        this.shots = shots;
    }
}
