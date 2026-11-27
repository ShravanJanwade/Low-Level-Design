package dailygrind.bar;

/** The café's espresso machine. It counts shots, so staff know when to descale it. */
public final class EspressoMachine {
    private int shotsPulled;

    public String pullShot() {
        shotsPulled++;
        return "shot " + shotsPulled;
    }

    public int shotsPulled() {
        return shotsPulled;
    }
}
