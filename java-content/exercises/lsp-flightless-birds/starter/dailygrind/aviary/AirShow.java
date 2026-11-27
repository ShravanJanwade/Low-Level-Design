package dailygrind.aviary;

import java.util.ArrayList;
import java.util.List;

/** The Sunday air show over the garden café: only birds that fly should take part. */
public class AirShow {
    public List<String> perform(List<Bird> birds) {
        List<String> acts = new ArrayList<>();
        for (Bird bird : birds) {
            acts.add(bird.fly());
        }
        return acts;
    }
}
