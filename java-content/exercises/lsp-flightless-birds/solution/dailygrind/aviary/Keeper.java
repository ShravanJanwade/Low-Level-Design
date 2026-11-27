package dailygrind.aviary;

import java.util.ArrayList;
import java.util.List;

/** The keeper's morning round: every bird in the aviary gets its exercise. */
public class Keeper {
    public List<String> morningExercise(List<Bird> birds) {
        List<String> laps = new ArrayList<>();
        for (Bird bird : birds) {
            laps.add(bird.exercise());
        }
        return laps;
    }
}
